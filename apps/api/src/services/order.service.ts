import crypto from "crypto";
import { prisma } from "../config/database";
import type { Voucher } from "@prisma/client";
import { AppError } from "../middlewares/error.middleware";
import { generateOrderCode, isUniqueViolationOn } from "../utils/slug";
import { toVND, percentOf, prorate } from "../utils/money";
import { logger } from "../config/logger";
import { env } from "../config/env";
import { loyaltyService } from "./loyalty.service";
import { shippingService } from "./shipping.service";
import { stockService } from "./stock.service";
import { bundleService } from "./bundle.service";
import { giftCardService } from "./giftcard.service";
import { cacheService } from "./cache.service";
import { emailQueueService } from "./email-queue.service";
import { cacheQueue, emailQueue } from "../config/queue";
import { eventBus } from "../events/event-bus";

interface CheckoutInput {
  userId?: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  paymentMethod: "COD" | "VNPAY" | "MOMO" | "BANK_TRANSFER";
  note?: string;
  voucherCode?: string;
  giftCardCode?: string;
  pointsToUse?: number;
  addressId?: string;
  addressType?: "HOME" | "OFFICE";
  toDistrictId?: number;
  toWardCode?: string;
  items: { variantId: string; quantity: number }[];
}

const SHIPPING_FEE = 30000;
const FREE_SHIP_THRESHOLD = 500000;

function getMemberTier(points: number): string {
  if (points >= 50000) return "GOLD";
  if (points >= 20000) return "SILVER";
  return "BRONZE";
}

function assertReferralVoucherOwner(code: string, userId?: string) {
  if (!code.startsWith("REF-") && !code.startsWith("REFR-")) return;
  if (!userId) {
    throw new AppError("Vui lòng đăng nhập để sử dụng mã giới thiệu", 401);
  }
  const ownerToken = code.split("-")[1]?.toUpperCase();
  const uid = userId.toUpperCase();
  const matches =
    Boolean(ownerToken) &&
    (ownerToken === uid ||
      ownerToken === uid.slice(-8) ||
      ownerToken === uid.slice(-6));
  if (!matches) {
    throw new AppError("Mã giới thiệu không thuộc tài khoản của bạn", 403);
  }
}

// F34: guest-token — claim orderId, TTL 7 ngày, HMAC-SHA256 ký bằng JWT secret.
// Guest checkout không còn bị khóa xem/hủy đơn (403 chết như trước).
// Token trả về lúc tạo đơn; FE lưu localStorage, gửi kèm khi xem/hủy.
// FORMAT: `${orderId}.${expiresAtMs}.${hmacHex}` — stateless, không cần DB.
const GUEST_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function guestTokenSecret(): string {
  // env.jwt.secret luôn có (dev random/boot, prod bắt buộc set — xem C6).
  return (env as any).jwt?.secret ?? "dev-only-guest-fallback";
}

export function issueGuestToken(orderId: string): string {
  const expiresAt = Date.now() + GUEST_TOKEN_TTL_MS;
  const payload = `${orderId}.${expiresAt}`;
  const sig = crypto.createHmac("sha256", guestTokenSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifyGuestToken(token: string | undefined, orderId: string): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [id, expStr, sig] = parts;
  if (id !== orderId) return false;
  const exp = Number(expStr);
  if (!Number.isInteger(exp) || exp < Date.now()) return false;
  const payload = `${id}.${expStr}`;
  const expected = crypto.createHmac("sha256", guestTokenSecret()).update(payload).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(sig, "utf8"), Buffer.from(expected, "utf8"));
  } catch {
    return false;
  }
}

// F6: lỗi phân loại riêng cho IPN đến trên đơn đã CANCELLED — KHÔNG để 500
// chung (VNPay retry IPN cũng 500 mãi). Route/payment worker bắt lỗi này để
// ack gateway + đẩy alert/CS queue, kích hoạt quy trình hoàn tiền tay.
export class CancelledOrderPaymentError extends AppError {
  orderCode: string;
  constructor(orderCode: string) {
    super(
      `Đơn ${orderCode} đã bị hủy nhưng gateway báo thanh toán thành công — cần đối soát/hoàn tiền thủ công`,
      409
    );
    this.orderCode = orderCode;
  }
}

// F2: hoàn tiền khi hủy/expire đơn — chạy TRONG cùng tx với caller.
// Hoàn 3 thứ đã trừ lúc checkout: points (REDEEM → BONUS), gift card
// (USE → REFUND qua giftCardService.refundForOrder), voucher usageCount.
// Idempotent: mỗi loại đều check đã hoàn trước khi ghi.
export async function refundOrderValue(
  tx: any,
  order: { id: string; userId: string | null; pointsUsed: number; voucherId: string | null }
) {
  if (order.pointsUsed > 0 && order.userId) {
    const existing = await tx.pointHistory.findFirst({
      where: { orderId: order.id, type: "REDEEM" },
      select: { id: true, points: true },
    });
    if (existing) {
      const alreadyRefunded = await tx.pointHistory.findFirst({
        where: { orderId: order.id, type: "BONUS" },
        select: { id: true },
      });
      if (!alreadyRefunded) {
        const refundPoints = Math.abs(existing.points);
        await tx.pointHistory.create({
          data: {
            userId: order.userId,
            points: refundPoints,
            type: "BONUS",
            description: "Hoàn điểm do hủy đơn hàng",
            orderId: order.id,
          },
        });
        await tx.user.update({
          where: { id: order.userId },
          data: { points: { increment: refundPoints } },
        });
      }
    }
  }

  await giftCardService.refundForOrder(tx, { orderId: order.id });

  if (order.voucherId) {
    const voucher = await tx.voucher.findUnique({
      where: { id: order.voucherId },
      select: { id: true, usageCount: true },
    });
    if (voucher && voucher.usageCount > 0) {
      await tx.voucher.update({
        where: { id: order.voucherId },
        data: { usageCount: { decrement: 1 } },
      });
    }
  }
}

export const orderService = {
  /**
   * createOrder — split into 2 phases:
   *
   * PHASE 1 (NO LOCK): pre-load all read-only data in parallel
   *   - variants + products
   *   - voucher (validation only, lock happens later)
   *   - gift card
   *   - user points
   *   - bundle detection
   *   - flash sale items
   *   - shipping fee calculation (calls external GHN API!)
   *
   * PHASE 2 (TRANSACTION + ROW LOCKS): only atomic writes
   *   - SELECT FOR UPDATE on variants, voucher, gift card, flash sale items
   *   - re-validate stock (in case it changed between phase 1 and 2)
   *   - deduct stock / reserve / increment counters
   *   - create order + items
   *   - clear cart
   *
   * Why: GHN API call inside a transaction holds row locks for 500-2000ms.
   * Under concurrent checkout this guarantees lock timeouts. Moving it out
   * cuts transaction duration to 50-100ms (DB writes only).
   */
  async createOrder(input: CheckoutInput) {
    if (!input.items.length) {
      throw new AppError("Giỏ hàng trống", 400);
    }

    const variantIds = input.items.map((i) => i.variantId);

    // === PHASE 1: Pre-load all data in parallel (no locks) ===
    const now = new Date();
    const [variants, voucherCandidate, giftCardCandidate, userPoints, flashSaleItems] =
      await Promise.all([
        prisma.productVariant.findMany({
          where: { id: { in: variantIds } },
          include: { product: true },
        }),
        input.voucherCode
          ? prisma.voucher.findUnique({ where: { code: input.voucherCode } })
          : Promise.resolve(null),
        input.giftCardCode
          ? prisma.giftCard.findUnique({ where: { code: input.giftCardCode } })
          : Promise.resolve(null),
        input.userId && input.pointsToUse
          ? prisma.user.findUnique({
              where: { id: input.userId },
              select: { points: true },
            })
          : Promise.resolve(null),
        // Pre-load flash sale items for all products in cart in ONE query
        prisma.flashSaleItem.findMany({
          where: {
            productId: { in: [] }, // filled below after variants resolved
            flashSale: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } },
          },
          select: { id: true, productId: true, salePrice: true, sold: true, quantity: true },
        }),
      ]);

    if (variants.length !== variantIds.length) {
      throw new AppError("Một số sản phẩm không tồn tại", 400);
    }

    // Re-fetch flash sale items now that we know productIds
    const productIds = Array.from(new Set(variants.map((v) => v.productId)));
    const flashItems = await prisma.flashSaleItem.findMany({
      where: {
        productId: { in: productIds },
        flashSale: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } },
      },
      select: { id: true, productId: true, salePrice: true, sold: true, quantity: true },
    });
    const flashByProduct = new Map(flashItems.map((f) => [f.productId, f]));

    // === PHASE 1.5: Compute pricing (no DB writes) ===
    let subtotal = 0;
    const orderItemsData: Array<{
      variantId: string;
      productId: string;
      productName: string;
      productSlug: string;
      variantName: string;
      image: string;
      price: number;
      quantity: number;
      subtotal: number;
      flashItemId: string | null;
    }> = [];

    for (const item of input.items) {
      const variant = variants.find((v) => v.id === item.variantId)!;

      // Block discontinued / soft-deleted products from being purchased.
      if (!variant.product.isActive || variant.product.deletedAt !== null) {
        throw new AppError("Sản phẩm đã ngừng kinh doanh", 400);
      }

      // Fast pre-check (final check happens inside transaction with FOR UPDATE)
      const available = variant.stock - variant.reserved - variant.safetyStock;
      if (available < item.quantity) {
        throw new AppError(
          `Sản phẩm ${variant.product.name} (${variant.color}/${variant.size}) vừa hết hàng`,
          400
        );
      }

      const flashItem = flashByProduct.get(variant.productId);
      let price: number;
      let flashItemId: string | null = null;
      if (flashItem && flashItem.sold + item.quantity <= flashItem.quantity) {
        price = toVND(flashItem.salePrice);
        flashItemId = flashItem.id;
      } else {
        price = toVND(variant.price ?? variant.product.salePrice ?? variant.product.basePrice);
      }

      const itemSubtotal = price * item.quantity;
      subtotal += itemSubtotal;

      orderItemsData.push({
        variantId: variant.id,
        productId: variant.productId,
        productName: variant.product.name,
        productSlug: variant.product.slug,
        variantName: `${variant.color} / ${variant.size}`,
        image: variant.images[0] ?? variant.product.thumbnail,
        price,
        quantity: item.quantity,
        subtotal: itemSubtotal,
        flashItemId,
      });
    }

    // Bundle detection (read-only)
    const cartProductItems = orderItemsData.map((i) => ({
      productId: i.productId,
      quantity: i.quantity,
    }));
    const matchedBundles = await bundleService.detectInCart(cartProductItems);
    const completeBundles = matchedBundles.filter((b) => b.complete);
    const bundleDiscount =
      completeBundles.length > 0
        ? Math.min(
            Math.max(...completeBundles.map((b) => b.savings)),
            subtotal
          )
        : 0;

    // === Voucher validation (NO write yet — usage increment happens in tx) ===
    // F9: voucherCode có mà validate fail → throw 400 nêu lý do cụ thể
    // (không lặng lẽ bỏ qua). perUserLimit enforce trong tx (phase 2).
    let voucherDiscount = bundleDiscount;
    let voucherId: string | undefined;
    let isFreeShipVoucher = false;
    if (input.voucherCode) {
      const v = voucherCandidate;
      if (!v) {
        throw new AppError("Mã giảm giá không tồn tại", 400);
      }
      if (!v.isActive) {
        throw new AppError("Mã giảm giá đã bị vô hiệu hóa", 400);
      }
      if (v.startsAt > now) {
        throw new AppError("Mã giảm giá chưa đến thời gian áp dụng", 400);
      }
      if (v.expiresAt < now) {
        throw new AppError("Mã giảm giá đã hết hạn", 400);
      }
      if (v.usageLimit && v.usageCount >= v.usageLimit) {
        throw new AppError("Mã giảm giá đã hết lượt sử dụng", 400);
      }
      if (v.minOrder && subtotal < toVND(v.minOrder)) {
        throw new AppError(
          `Đơn hàng chưa đạt giá trị tối thiểu ${toVND(v.minOrder)}đ để dùng mã này`,
          400
        );
      }
      const categoryIds = variants.map((vv) => vv.product.categoryId);
      if (
        v.applicableCategoryIds.length > 0 &&
        !categoryIds.some((cid) => v.applicableCategoryIds.includes(cid))
      ) {
        throw new AppError("Mã giảm giá không áp dụng cho danh mục sản phẩm này", 400);
      }
      const productIdList = variants.map((vv) => vv.productId);
      if (
        v.applicableProductIds.length > 0 &&
        !productIdList.some((pid) => v.applicableProductIds.includes(pid))
      ) {
        throw new AppError("Mã giảm giá không áp dụng cho sản phẩm này", 400);
      }
      // Referral vouchers (REF-... / REFR-...) are bound to the recipient user.
      assertReferralVoucherOwner(v.code, input.userId);
      // F9/H3: tier-voucher bắt login — guest (không userId) dùng mã có
      // requiredMemberTier → 401 thay vì bypass lặng lẽ như trước.
      if (v.requiredMemberTier) {
        if (!input.userId) {
          throw new AppError("Vui lòng đăng nhập để sử dụng mã giảm giá này", 401);
        }
        const userTier = getMemberTier(userPoints?.points ?? 0);
        const requiredTiers = v.requiredMemberTier.split(",");
        if (!requiredTiers.includes(userTier)) {
          throw new AppError(
            `Mã giảm giá chỉ dành cho thành viên hạng ${v.requiredMemberTier}`,
            400
          );
        }
      }

      const subtotalAfterBundle = Math.max(0, subtotal - bundleDiscount);
      if (v.type === "PERCENT") {
        let d = percentOf(subtotalAfterBundle, toVND(v.value));
        if (v.maxDiscount) d = Math.min(d, toVND(v.maxDiscount));
        voucherDiscount = bundleDiscount + Math.min(d, subtotalAfterBundle);
      } else if (v.type === "FIXED") {
        voucherDiscount = bundleDiscount + Math.min(toVND(v.value), subtotalAfterBundle);
      } else if (v.type === "FREE_SHIPPING") {
        isFreeShipVoucher = true;
      }
      voucherId = v.id;
    }

    // === Gift card validation ===
    let giftCardDiscount = 0;
    if (input.giftCardCode && !input.userId) {
      throw new AppError("Vui lòng đăng nhập để sử dụng thẻ quà tặng", 401);
    }
    if (input.giftCardCode && !giftCardCandidate) {
      throw new AppError("Mã thẻ quà tặng không tồn tại", 404);
    }
    if (giftCardCandidate && input.giftCardCode) {
      const gc = giftCardCandidate;
      if (gc.beneficiaryUserId && gc.beneficiaryUserId !== input.userId) {
        throw new AppError("Thẻ quà tặng không thuộc tài khoản này", 403);
      }
      if (gc.redeemedById && gc.redeemedById !== input.userId) {
        throw new AppError("Thẻ quà tặng đã được liên kết với tài khoản khác", 403);
      }
      if (gc.isActive && gc.status === "ACTIVE" && gc.expiresAt >= now && (!gc.startsAt || gc.startsAt <= now) && Number(gc.balance) > 0) {
        const remaining = subtotal - voucherDiscount;
        giftCardDiscount = Math.min(toVND(gc.balance), Math.max(0, remaining));
      } else {
        throw new AppError("Thẻ quà tặng không hợp lệ hoặc đã hết hạn", 400);
      }
    }

    // === Loyalty points ===
    let pointsRedeemed = 0;
    let pointsDiscount = 0;
    if (input.userId && input.pointsToUse && input.pointsToUse > 0) {
      const afterVoucher = subtotal - voucherDiscount - giftCardDiscount;
      const maxDiscount = loyaltyService.maxRedeemable(userPoints?.points ?? 0, afterVoucher);
      const requestedDiscount = loyaltyService.pointsToDiscount(input.pointsToUse);
      pointsDiscount = Math.min(requestedDiscount, maxDiscount);
      // F36: 1 nguồn sự thật — pointsRedeemed round(discount/10), discount suy ra
      // từ points đã chốt (points*10). ceil cũ trừ thừa 1 điểm khi lẻ <10đ.
      pointsRedeemed = Math.round(pointsDiscount / 10);
      pointsDiscount = pointsRedeemed * 10;
    }

    // === Shipping fee (EXTERNAL API CALL — must be outside transaction!) ===
    const totalDiscount = voucherDiscount + giftCardDiscount + pointsDiscount;
    const afterDiscount = Math.max(0, subtotal - totalDiscount);
    let shippingFee: number;
    if (input.toDistrictId && input.toWardCode) {
      const ghnResult = await shippingService.calculateFee({
        toDistrictId: input.toDistrictId,
        toWardCode: input.toWardCode,
        weight: input.items.reduce((s, i) => s + i.quantity * 200, 200),
        orderValue: afterDiscount,
      });
      shippingFee = ghnResult.fee;
    } else {
      shippingFee = afterDiscount >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FEE;
    }

    const finalDiscount = totalDiscount;
    let shippingDiscount = 0;
    if (isFreeShipVoucher && shippingFee > 0) {
      shippingDiscount = shippingFee;
      shippingFee = 0;
    }

    const total = Math.max(0, subtotal + shippingFee - finalDiscount);

    // Prorate discount across items (for accurate refunds)
    // F37: chỉ prorate phần giảm giá HÀNG (goodsDiscount). Miễn phí vận chuyển
    // đã trừ trực tiếp bằng shippingFee = 0 (không trừ đúp vào finalDiscount).
    const goodsDiscount = Math.max(0, finalDiscount);
    const itemWeights = orderItemsData.map((i) => i.subtotal);
    const proratedDiscounts = prorate(goodsDiscount, itemWeights);

    // === PHASE 2: Atomic transaction (locks held only briefly) ===
    const isInstantPayment =
      input.paymentMethod === "COD" || input.paymentMethod === "BANK_TRANSFER";
    const RESERVATION_MINUTES = 15;

    // F25: retry khi order code va chạm unique (P2002 trên "code"). Chạy Ở VÒNG
    // NGOÀI tx — tx Postgres đã abort thì retry bên trong vô nghĩa. Mỗi vòng gen
    // code mới trong tx. Hết MAX thì trả 400 đúng nghĩa thay vì 500.
    const ORDER_CREATE_RETRIES = 5;
    type CreatedOrder = {
      id: string;
      code: string;
      userId: string | null;
      shippingName: string;
      shippingPhone: string;
      shippingAddress: string;
      subtotal: unknown;
      shippingFee: unknown;
      discount: unknown;
      total: unknown;
      status: string;
      paymentMethod: string;
      createdAt: Date;
      items: Array<{
        variantId: string;
        productName: string;
        productSlug: string;
        variantName: string;
        image: string;
        price: unknown;
        quantity: number;
        subtotal: unknown;
      }>;
    };
    let order: CreatedOrder | undefined;
    for (let attempt = 1; attempt <= ORDER_CREATE_RETRIES; attempt += 1) {
      try {
        order = await prisma.$transaction(async (tx) => {
      // Lock variants — re-validate stock
      const lockedVariants = await tx.$queryRaw<
        Array<{ id: string; stock: number; reserved: number; safetyStock: number }>
      >`SELECT id, stock, reserved, "safetyStock" FROM "ProductVariant" WHERE id = ANY(${variantIds}::text[]) FOR UPDATE`;
      const stockMap = new Map(lockedVariants.map((v) => [v.id, v]));

      for (const item of input.items) {
        const locked = stockMap.get(item.variantId);
        if (!locked) throw new AppError("Sản phẩm không tồn tại", 400);
        const available = locked.stock - locked.reserved - locked.safetyStock;
        if (available < item.quantity) {
          const variant = variants.find((v) => v.id === item.variantId)!;
          throw new AppError(
            `Sản phẩm ${variant.product.name} (${variant.color}/${variant.size}) vừa hết hàng`,
            400
          );
        }
      }

      // Lock + decrement flash sale items (only those used)
      // F17: gom nhóm theo flashItemId (cộng dồn qty) rồi check/increment 1 lần —
      // nhiều dòng cùng variant trong 1 đơn không còn vượt quota flash sale.
      const qtyByFlash = new Map<string, number>();
      for (const item of orderItemsData) {
        if (!item.flashItemId) continue;
        qtyByFlash.set(item.flashItemId, (qtyByFlash.get(item.flashItemId) ?? 0) + item.quantity);
      }
      const usedFlashIds = Array.from(qtyByFlash.keys());
      if (usedFlashIds.length > 0) {
        const lockedFlash = await tx.$queryRaw<
          Array<{ id: string; sold: number; quantity: number }>
        >`SELECT id, sold, quantity FROM "FlashSaleItem" WHERE id = ANY(${usedFlashIds}::text[]) FOR UPDATE`;
        const flashMap = new Map(lockedFlash.map((f) => [f.id, f]));

        for (const [flashItemId, totalQty] of qtyByFlash) {
          const locked = flashMap.get(flashItemId);
          if (!locked) continue;
          if (locked.sold + totalQty > locked.quantity) {
            // F1: flash hết suất giữa phase 1 và 2 — KHÔNG fallback giá trong tx
            // (giá đổi thì toàn bộ subtotal/total/shippingFee/finalDiscount/prorate
            // tính ở phase 1 đều sai). Throw 409 để client checkout lại với giá mới.
            throw new AppError(
              "Flash sale vừa hết suất, vui lòng kiểm tra lại giỏ hàng và thanh toán lại",
              409
            );
          } else {
            await tx.flashSaleItem.update({
              where: { id: flashItemId },
              data: { sold: { increment: totalQty } },
            });
          }
        }
      }

      // Lock + increment voucher usage (idempotent guard)
      // F9/H3: sau FOR UPDATE re-check isActive/date (admin vừa tắt voucher nhưng
      // đơn trong flight vẫn áp dụng được — bug cũ); enforce perUserLimit bằng cách
      // đếm số đơn không-hủy của user theo voucherId (lock voucher row serialize race).
      if (voucherId) {
        const [lockedVoucher] = await tx.$queryRaw<Voucher[]>`
          SELECT * FROM "Voucher" WHERE id = ${voucherId} FOR UPDATE
        `;
        if (!lockedVoucher) {
          throw new AppError("Mã giảm giá không tồn tại", 400);
        }
        const txNow = new Date();
        if (
          !lockedVoucher.isActive ||
          lockedVoucher.startsAt > txNow ||
          lockedVoucher.expiresAt < txNow ||
          (lockedVoucher.usageLimit && lockedVoucher.usageCount >= lockedVoucher.usageLimit)
        ) {
          throw new AppError("Mã giảm giá vừa hết hiệu lực, vui lòng thử lại", 409);
        }
        if (lockedVoucher.requiredMemberTier && !input.userId) {
          throw new AppError("Vui lòng đăng nhập để sử dụng mã giảm giá này", 401);
        }
        assertReferralVoucherOwner(lockedVoucher.code, input.userId);
        if (input.userId && (lockedVoucher.perUserLimit ?? 1) > 0) {
          const used = await tx.order.count({
            where: {
              voucherId,
              userId: input.userId,
              status: { not: "CANCELLED" },
            },
          });
          if (used >= (lockedVoucher.perUserLimit ?? 1)) {
            throw new AppError("Bạn đã dùng hết lượt của mã giảm giá này", 400);
          }
        }
        await tx.voucher.update({
          where: { id: voucherId },
          data: { usageCount: { increment: 1 } },
        });
      }

      // F35: pre-generate mã đơn TRƯỚC stock ops để StockMovement.refId ghi mã
      // đơn thật thay vì hằng "pending-order" (audit/đối soát kho theo đơn).
      // order.code dưới đây dùng chính biến này.
      const orderCode = generateOrderCode();

      // Stock: reserve (online) or deduct (COD/bank)
      if (isInstantPayment) {
        for (const item of input.items) {
          await stockService.deductDirect(tx, item.variantId, item.quantity, orderCode);
        }
        // Batch increment soldCount per product
        const soldByProduct = new Map<string, number>();
        for (const item of orderItemsData) {
          soldByProduct.set(
            item.productId,
            (soldByProduct.get(item.productId) ?? 0) + item.quantity
          );
        }
        for (const [productId, qty] of soldByProduct) {
          await tx.product.update({
            where: { id: productId },
            data: { soldCount: { increment: qty } },
          });
        }
      } else {
        for (const item of input.items) {
          await stockService.reserve(tx, item.variantId, item.quantity, orderCode);
        }
      }

      const reservedUntil = isInstantPayment
        ? null
        : new Date(Date.now() + RESERVATION_MINUTES * 60 * 1000);

      const created = await tx.order.create({
        data: {
          code: orderCode,
          userId: input.userId,
          addressId: input.addressId,
          shippingName: input.shippingName,
          shippingPhone: input.shippingPhone,
          shippingAddress: input.shippingAddress,
          subtotal,
          shippingFee,
          discount: finalDiscount,
          total,
          pointsUsed: pointsRedeemed,
          voucherId,
          voucherCode: input.voucherCode,
          paymentMethod: input.paymentMethod,
          note: input.addressType === "OFFICE" 
            ? (input.note ? `${input.note} - Chỉ giao trong giờ hành chính` : "Chỉ giao trong giờ hành chính")
            : input.note,
          toDistrictId: input.toDistrictId,
          toWardCode: input.toWardCode,
          stockDeducted: isInstantPayment,
          reservedUntil,
          items: {
            create: orderItemsData.map((it, idx) => ({
              variantId: it.variantId,
              productName: it.productName,
              productSlug: it.productSlug,
              variantName: it.variantName,
              image: it.image,
              price: it.price,
              quantity: it.quantity,
              subtotal: it.subtotal,
              discountAllocated: proratedDiscounts[idx],
            })),
          },
        },
        include: { items: true },
      });

      // F2: redeem SAU khi có order id để PointHistory gắn orderId (phục vụ hoàn điểm khi hủy)
      if (pointsRedeemed > 0 && input.userId) {
        await loyaltyService.redeemPoints(tx, input.userId, pointsRedeemed, created.id);
      }

      if (input.giftCardCode && giftCardDiscount > 0 && input.userId) {
        const usedGiftCardAmount = await giftCardService.useForOrder(tx, {
          code: input.giftCardCode,
          userId: input.userId,
          requestedAmount: giftCardDiscount,
          orderId: created.id,
        });
        if (usedGiftCardAmount !== giftCardDiscount) {
          throw new AppError("Số dư thẻ quà tặng vừa thay đổi, vui lòng thử lại", 409);
        }
      }

      // Clear user cart
      if (input.userId) {
        await tx.cartItem.deleteMany({
          where: { cart: { userId: input.userId } },
        });
      }

      return created;
        }, {
          // Tighter timeouts since transaction is now lean
          maxWait: 5000,
          timeout: 10000,
        });
        break;
      } catch (err) {
        if (isUniqueViolationOn(err, "code") && attempt < ORDER_CREATE_RETRIES) {
          continue;
        }
        if (isUniqueViolationOn(err, "code")) {
          throw new AppError("Không tạo được mã đơn duy nhất, vui lòng thử lại", 400);
        }
        throw err;
      }
    }
    if (!order) throw new AppError("Không tạo được đơn hàng", 500);

    // === PHASE 3: Post-commit side effects (no DB locks held) ===
    // F16: bọc try/catch + log — Redis/BullMQ lag sau commit KHÔNG được làm đơn
    // trả 500 (user bấm lại → idempotency key cũ đã tiêu → kẹt, có thể tạo
    // thanh toán 2 lần). Cache/email là side-effect, fail thì log/alert để
    // reconcile, đơn vẫn trả về thành công.
    try {
      await cacheQueue.add(
        "invalidate_order_products",
        {
          type: "invalidate_order_products",
          productSlugs: order.items.map((item) => item.productSlug),
        },
        { jobId: `cache-order-products-${order.id}` }
      );
    } catch (err) {
      logger.error(`[Order ${order.code}] cacheQueue.invalidate failed`, err);
    }

    if (input.paymentMethod === "COD" || input.paymentMethod === "BANK_TRANSFER") {
      try {
        await emailQueue.add(
          "checkLowStock",
          {
            type: "low_stock_for_variants",
            variantIds: input.items.map((item) => item.variantId),
          },
          { jobId: `email-low-stock-${order.id}` }
        );
      } catch (err) {
        logger.error(`[Order ${order.code}] emailQueue.lowStock failed`, err);
      }
    }
    if (order.userId) {
      try {
        await emailQueue.add(
          "sendOrderConfirm",
          {
            type: "order_confirmation_for_user",
            userId: order.userId,
            payload: {
              id: order.id,
              code: order.code,
              userId: order.userId,
              shippingName: order.shippingName,
              shippingPhone: order.shippingPhone,
              shippingAddress: order.shippingAddress,
              subtotal: Number(order.subtotal),
              shippingFee: Number(order.shippingFee),
              discount: Number(order.discount),
              total: Number(order.total),
              status: order.status,
              paymentMethod: order.paymentMethod,
              createdAt: order.createdAt,
              items: order.items.map((item) => ({
                variantId: item.variantId,
                productName: item.productName,
                productSlug: item.productSlug,
                variantName: item.variantName,
                image: item.image,
                price: Number(item.price),
                quantity: item.quantity,
                subtotal: Number(item.subtotal),
              })),
            },
          },
          { jobId: `email-order-confirmation-${order.id}` }
        );
      } catch (err) {
        logger.error(`[Order ${order.code}] emailQueue.orderConfirm failed`, err);
      }
    }
    // F34: guest 订单附带 guestToken（claim orderId，TTL 7 天），让未登录用户
    // 也能凭 token 调用 getOrderByCode/cancelOrder。Token 挂在返回对象上，
    // 不落库。
    if (!order.userId) {
      return { ...order, guestToken: issueGuestToken(order.id) };
    }
    return order;
  },
  async getOrderByCode(code: string, userId?: string, guestToken?: string) {
    const order = await prisma.order.findUnique({
      where: { code },
      include: { items: true },
    });
    if (!order) {
      throw new AppError("Đơn hàng không tồn tại", 404);
    }
    // F34: owner 凭 userId 放行；guest 凭有效 guestToken 放行（token 即持有证明）。
    const ownerOk = !!userId && order.userId === userId;
    const guestOk = !order.userId && verifyGuestToken(guestToken, order.id);
    if (!ownerOk && !guestOk) {
      if (!userId && !guestToken) {
        throw new AppError("Vui lòng đăng nhập để xem đơn hàng", 401);
      }
      throw new AppError("Không có quyền xem đơn này", 403);
    }
    return order;
  },

  async getUserOrders(
    userId: string,
    opts: { page?: number; limit?: number; status?: string; sort?: string } = {}
  ) {
    // F26: page/limit 已由 orderListQueryValidator coerce + cap，这里兜底再夹一次，
    // 避免任何绕过 validator 的调用方把 NaN/超大值带进 Prisma。
    const page = Math.max(1, Math.floor(opts.page ?? 1) || 1);
    const limit = Math.min(100, Math.max(1, Math.floor(opts.limit ?? 20) || 20));
    const orderBy = opts.sort === "oldest" ? "asc" : "desc";
    const where = {
      userId,
      ...(opts.status ? { status: opts.status as never } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: orderBy },
        include: { items: true },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async cancelOrder(code: string, userId: string | undefined, guestToken?: string) {
    const order = await prisma.order.findUnique({ where: { code } });
    if (!order) throw new AppError("Đơn hàng không tồn tại", 404);
    // F34: owner 凭 userId 放行；guest 凭有效 guestToken 放行。
    const ownerOk = !!userId && order.userId === userId;
    const guestOk = !order.userId && verifyGuestToken(guestToken, order.id);
    if (!ownerOk && !guestOk) throw new AppError("Không có quyền", 403);
    if (order.status !== "PENDING") {
      throw new AppError("Chỉ huỷ được đơn đang chờ xác nhận", 400);
    }

    return prisma.$transaction(async (tx) => {
      const [locked] = await tx.$queryRaw<
        Array<{ id: string; stockDeducted: boolean; stockRestored: boolean; status: string; paymentStatus: string; userId: string | null; pointsUsed: number; voucherId: string | null }>
      >`SELECT id, "stockDeducted", "stockRestored", status, "paymentStatus", "userId", "pointsUsed", "voucherId" FROM "Order" WHERE id = ${order.id} FOR UPDATE`;

      if (locked.status === "CANCELLED") return tx.order.findUnique({ where: { id: order.id } });
      // F7: re-check TRONG tx sau FOR UPDATE — pre-check ngoài tx có TOCTOU:
      // IPN mark PAID chen giữa pre-check và lock thì cancel vẫn chạy → đơn vừa
      // PAID vừa CANCELLED, kho hoàn trong khi tiền đã thu. Đơn đã PAID/CONFIRMED
      // phải đi qua luồng return/refund, không cho user hủy trực tiếp.
      if (locked.status !== "PENDING" || locked.paymentStatus !== "PENDING") {
        throw new AppError("Đơn hàng đã được xử lý, không thể hủy", 409);
      }

      const items = await tx.orderItem.findMany({ where: { orderId: order.id } });

      if (locked.stockDeducted && !locked.stockRestored) {
        for (const item of items) {
          await stockService.restockCancel(tx, item.variantId, item.quantity, order.id);
        }
      } else if (!locked.stockDeducted && !locked.stockRestored) {
        for (const item of items) {
          await stockService.release(tx, item.variantId, item.quantity, order.id);
        }
      }

      // F2: hoàn points + gift card + voucher trong cùng tx với hủy đơn
      await refundOrderValue(tx, {
        id: order.id,
        userId: locked.userId,
        pointsUsed: locked.pointsUsed,
        voucherId: locked.voucherId,
      });

      const cancelled = await tx.order.update({
        where: { id: order.id },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          stockRestored: true,
          reservedUntil: null,
        },
        include: { items: { select: { productSlug: true } } },
      });
      return cancelled;
    }).then(async (cancelled) => {
      if (cancelled && "items" in cancelled && Array.isArray((cancelled as any).items)) {
        const slugs = Array.from(new Set<string>((cancelled as any).items.map((i: any) => i.productSlug).filter(Boolean)));
        if (slugs.length > 0) {
          await cacheService.del(...slugs.map(cacheService.keys.productBySlug));
        }
      }
      return cancelled;
    });
  },

  /**
   * Mark order as paid (called from payment callback).
   * Commit reservation -> deduct real stock + soldCount.
   * Uses SELECT FOR UPDATE + stockDeducted flag for idempotency.
   */
  async markOrderPaid(code: string, paymentRef: string) {
    let result;
    try {
      result = await prisma.$transaction(async (tx) => {
      const [order] = await tx.$queryRaw<
        Array<{ id: string; code: string; status: string; paymentStatus: string; stockDeducted: boolean }>
      >`SELECT id, code, status, "paymentStatus", "stockDeducted" FROM "Order" WHERE code = ${code} FOR UPDATE`;

      if (!order) throw new AppError("Đơn hàng không tồn tại", 404);

      if (order.paymentStatus === "PAID") {
        return tx.order.findUniqueOrThrow({ where: { id: order.id }, include: { items: true } });
      }

      // F6: IPN đến trên đơn đã CANCELLED (quá hạn reservation / user hủy) →
      // KHÔNG để commitSale throw 500 chung (VNPay retry IPN cũng 500 mãi).
      // Throw lỗi phân loại riêng để route/worker ack gateway + đẩy alert/CS.
      if (order.status === "CANCELLED") {
        throw new CancelledOrderPaymentError(order.code);
      }
      // F6: chặn mark paid cho đơn đã qua trạng thái xử lý (RETURNED/đã CONFIRMED
      // qua luồng khác nhưng paymentStatus lệch) — chỉ đơn PENDING hợp lệ.
      if (order.status !== "PENDING") {
        throw new AppError("Đơn hàng không ở trạng thái chờ thanh toán", 409);
      }

      const items = await tx.orderItem.findMany({
        where: { orderId: order.id },
        include: { variant: { select: { productId: true } } },
      });

      if (!order.stockDeducted) {
        for (const item of items) {
          await stockService.commitSale(tx, item.variantId, item.quantity, order.id);
        }
        // F23: chỉ cộng soldCount khi chưa trừ kho — đơn COD/BANK_TRANSFER đã
        // cộng soldCount lúc tạo (stockDeducted=true), nếu markOrderPaid chạy
        // tiếp sẽ cộng 2 lần. Gom nhóm theo product rồi increment 1 lần.
        const productCounts = new Map<string, number>();
        for (const item of items) {
          if (item.variant) {
            productCounts.set(
              item.variant.productId,
              (productCounts.get(item.variant.productId) ?? 0) + item.quantity
            );
          }
        }
        for (const [productId, qty] of productCounts) {
          await tx.product.update({
            where: { id: productId },
            data: { soldCount: { increment: qty } },
          });
        }
      }

      // H12: paymentRef unique ở DB — nếu IPN của đơn A bị replay sang đơn B
      // (cùng transId) thì đơn thứ 2 fail rõ ràng thay vì ghi đè âm thầm.
      let updatedOrder;
      try {
        updatedOrder = await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "PAID",
            paymentRef,
            paidAt: new Date(),
            status: "CONFIRMED",
            stockDeducted: true,
            reservedUntil: null,
          },
          include: { items: true, user: { select: { id: true } } },
        });
      } catch (err) {
        if (isUniqueViolationOn(err, "paymentRef")) {
          throw new AppError("Giao dịch đã được ghi nhận cho đơn khác", 409);
        }
        throw err;
      }
      return updatedOrder;
      });
    } catch (err) {
      if (err instanceof CancelledOrderPaymentError) {
        // F6: alert/CS queue — gateway đã capture tiền nhưng đơn đã CANCELLED.
        // Log + email admin để kích hoạt quy trình đối soát/hoàn tiền thủ công.
        logger.error(`[F6] IPN trên đơn đã CANCELLED: ${err.orderCode}`, {
          paymentRef,
        });
        try {
          await emailQueueService.sendGeneric(
            process.env.ADMIN_EMAIL || "admin@minhtien.vn",
            `[CẦN HOÀN TIỀN] Đơn ${err.orderCode} bị hủy nhưng đã thu tiền`,
            `<p>Gateway báo thanh toán thành công cho đơn <strong>${err.orderCode}</strong> đã bị hủy.</p><p>paymentRef: ${paymentRef}</p><p>Vui lòng đối soát và hoàn tiền thủ công cho khách.</p>`
          );
        } catch (mailErr) {
          logger.error("[F6] Failed to enqueue CS alert email", mailErr);
        }
      }
      throw err;
    }

    if (result?.userId) {
      await eventBus.publish({
        type: "payment.succeeded",
        aggregateId: result.id,
        idempotencyKey: paymentRef ?? result.id,
        occurredAt: new Date().toISOString(),
        payload: {
          orderId: result.id,
          userId: result.userId,
          total: Number(result.total),
          paymentRef,
        },
      });
    }

    return result;
  },

  /**
   * Mark order payment as failed. KHÔNG BAO GIỜ lật PAID → FAILED (C5):
   * IPN fail gửi sau (replay / MoMo retry / user huỷ sau khi đã trả tiền)
   * không được ghi đè trạng thái đã thanh toán. Dùng FOR UPDATE để 2
   * callback đồng thời không race nhau.
   */
  async markOrderPaymentFailed(code: string, paymentRef?: string) {
    return prisma.$transaction(async (tx) => {
      const [locked] = await tx.$queryRaw<
        Array<{ id: string; paymentStatus: string }>
      >`SELECT id, "paymentStatus" FROM "Order" WHERE code = ${code} FOR UPDATE`;

      if (!locked) throw new AppError("Đơn hàng không tồn tại", 404);
      if (locked.paymentStatus === "PAID") {
        return tx.order.findUniqueOrThrow({ where: { id: locked.id } });
      }

      return tx.order.update({
        where: { id: locked.id },
        data: {
          paymentStatus: "FAILED",
          paymentRef,
        },
      });
    });
  },
};




