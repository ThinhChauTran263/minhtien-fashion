import { Router } from "express";
import { prisma } from "../../config/database";
import { AppError } from "../../middlewares/error.middleware";
import { emailQueueService } from "../../services/email-queue.service";
import { loyaltyService } from "../../services/loyalty.service";
import { shippingService } from "../../services/shipping.service";
import { referralService } from "../../services/referral.service";
import { stockService } from "../../services/stock.service";
import { cacheService } from "../../services/cache.service";
import { refundOrderValue } from "../../services/order.service";
import { invoiceQueue, notificationQueue } from "../../config/queue";
import { logger } from "../../config/logger";

const router = Router();

// H11: state machine chuyển trạng thái đơn — chặn nhảy cóc (PENDING → DELIVERED),
// lùi trạng thái (DELIVERED → PENDING), hồi sinh đơn đã huỷ (CANCELLED → SHIPPING).
const allowedTransitions: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPING", "CANCELLED"],
  SHIPPING: ["DELIVERED", "RETURNED"],
  DELIVERED: ["RETURNED"],
  CANCELLED: [],
  RETURNED: [],
};

// GET /api/admin/orders
router.get("/", async (req, res, next) => {
  try {
    // F26: clamp page/limit + validate enum (NaN/âm/limit khủng/enum lạ → 400, không 500).
    const validStatuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPING", "DELIVERED", "CANCELLED", "RETURNED"];
    const rawPage = Number(req.query.page ?? 1);
    const rawLimit = Number(req.query.limit ?? 20);
    const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
    const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.floor(rawLimit))) : 20;
    const status = req.query.status as string | undefined;

    if (status && !validStatuses.includes(status)) {
      throw new AppError("Trạng thái không hợp lệ", 400);
    }

    const where = status ? { status: status as any } : {};

    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      success: true,
      data: { items, total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/orders/:id/status
router.patch("/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body;
    // F18: RETURNED chỉ qua return flow (return.routes) — không set tay ở đây.
    const validStatuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPING", "DELIVERED", "CANCELLED"];
    if (!validStatuses.includes(status)) {
      throw new AppError("Tráº¡ng thÃ¡i khÃ´ng há»£p lá»‡", 400);
    }

    const order = await prisma.$transaction(async (tx) => {
      // Lock order row Ä‘á»ƒ idempotent
      const [locked] = await tx.$queryRaw<
        Array<{
          id: string;
          stockDeducted: boolean;
          stockRestored: boolean;
          status: string;
          paymentStatus: string;
          paymentMethod: string;
          userId: string | null;
          pointsUsed: number;
          voucherId: string | null;
        }>
      >`SELECT id, "stockDeducted", "stockRestored", status, "paymentStatus", "paymentMethod", "userId", "pointsUsed", "voucherId" FROM "Order" WHERE id = ${req.params.id} FOR UPDATE`;

      if (!locked) throw new AppError("ÄÆ¡n hÃ ng khÃ´ng tá»“n táº¡i", 404);

      // H11: chỉ cho transition hợp lệ (set lại cùng status thì OK — idempotent)
      if (locked.status !== status && !allowedTransitions[locked.status]?.includes(status)) {
        throw new AppError(`Không thể chuyển trạng thái từ ${locked.status} sang ${status}`, 400);
      }

      // H11: huỷ đơn đã PAID phải đi qua return/refund flow — cấm huỷ im lặng (khách mất tiền, không record)
      if (status === "CANCELLED" && locked.paymentStatus === "PAID") {
        throw new AppError("Đơn đã thanh toán — hãy tạo yêu cầu trả hàng/hoàn tiền thay vì huỷ trực tiếp", 400);
      }

      // F18: DELIVERED yêu cầu paymentStatus PAID. Không còn ép PAID ở dưới:
      // đơn online PENDING bấm DELIVERED → 400 (tránh kho treo reserved + doanh thu ảo).
      // COD/BANK_TRANSFER (stockDeducted ở create, tiền thu khi giao) cho qua.
      const isOfflinePaid =
        locked.paymentMethod === "COD" || locked.paymentMethod === "BANK_TRANSFER";
      if (status === "DELIVERED" && locked.paymentStatus !== "PAID" && !isOfflinePaid) {
        throw new AppError("Đơn chưa thanh toán — không thể giao hàng", 400);
      }

      const updateData: any = { status };
      if (status === "SHIPPING") updateData.shippedAt = new Date();
      if (status === "DELIVERED") {
        updateData.deliveredAt = new Date();
        // COD thu tiền mặt khi giao thành công → ghi nhận PAID để đồng bộ doanh thu & hóa đơn
        if (locked.paymentMethod === "COD" && locked.paymentStatus !== "PAID") {
          updateData.paymentStatus = "PAID";
          updateData.paidAt = new Date();
        }
      }
      if (status === "CANCELLED") updateData.cancelledAt = new Date();

      const updated = await tx.order.update({
        where: { id: locked.id },
        data: updateData,
        include: { items: true },
      });

      // HoÃ n kho idempotent náº¿u huá»·
      if (status === "CANCELLED" && !locked.stockRestored) {
        if (locked.stockDeducted) {
          // ÄÆ¡n Ä‘Ã£ trá»« kho tháº­t â†’ hoÃ n kho
          for (const item of updated.items) {
            await stockService.restockCancel(tx, item.variantId, item.quantity, locked.id);
          }
        } else {
          // ÄÆ¡n online chÆ°a thanh toÃ¡n â†’ release reservation
          for (const item of updated.items) {
            await stockService.release(tx, item.variantId, item.quantity, locked.id);
          }
        }
        await refundOrderValue(tx, {
          id: locked.id,
          userId: locked.userId,
          pointsUsed: locked.pointsUsed,
          voucherId: locked.voucherId,
        });
        await tx.order.update({
          where: { id: locked.id },
          data: { stockRestored: true, reservedUntil: null },
        });
      }

      return updated;
    });

    // Invalidate cached product stock immediately on admin cancellation
    if (status === "CANCELLED" && order.items?.length) {
      const slugs = Array.from(new Set(order.items.map((it) => it.productSlug).filter(Boolean)));
      if (slugs.length > 0) {
        await cacheService.del(...slugs.map(cacheService.keys.productBySlug));
      }
    }

    // Huá»· Ä‘Æ¡n GHN náº¿u cÃ³
    if (status === "CANCELLED" && order.ghnOrderCode) {
      shippingService.cancelOrder(order.ghnOrderCode).catch((err) =>
        logger.error("[GHN cancel]", err)
      );
    }

    // Khi chuyá»ƒn sang SHIPPING: táº¡o Ä‘Æ¡n GHN náº¿u chÆ°a cÃ³
    if (status === "SHIPPING" && !order.ghnOrderCode && order.toDistrictId && order.toWardCode) {
      try {
        const ghnResult = await shippingService.createShippingOrder({
          code: order.code,
          shippingName: order.shippingName,
          shippingPhone: order.shippingPhone,
          shippingAddress: order.shippingAddress,
          toDistrictId: order.toDistrictId,
          toWardCode: order.toWardCode,
          codAmount: order.paymentMethod === "COD" ? Number(order.total) : 0,
          weight: order.items.reduce((s, it) => s + it.quantity * 200, 200),
          items: order.items.map((it) => ({
            name: it.productName,
            quantity: it.quantity,
            price: Number(it.price),
          })),
        });
        if (ghnResult) {
          await prisma.order.update({
            where: { id: order.id },
            data: {
              ghnOrderCode: ghnResult.ghnOrderCode,
              estimatedDelivery: ghnResult.expectedDeliveryTime
                ? new Date(ghnResult.expectedDeliveryTime)
                : null,
            },
          });
        }
      } catch (err) {
        logger.error("[GHN create on ship]", err);
      }
    }

    // F11: KHÔNG .catch nuốt lỗi earn — earnFromOrder đã idempotent
    // (unique [orderId, type] + catch P2002 + FOR UPDATE order row), fail phải
    // 500 + log để oncall thấy thay vì mất điểm lặng lẽ. pointsEarned guard
    // bằng updateMany điều kiện (không đọc object stale).
    if (status === "DELIVERED" && order.userId) {
      const earned = await loyaltyService.earnFromOrder(order.userId, order.id, Number(order.total));
      if (earned && earned.points > 0) {
        await prisma.order.updateMany({
          where: { id: order.id, pointsEarned: 0 },
          data: { pointsEarned: earned.points },
        });
      }

      // F10: caller duy nhất của referral.processReward (đã xóa ở payment.succeeded).
      // processReward tự idempotent trong tx (FOR UPDATE + check DELIVERED).
      referralService
        .processReward(order.id, order.userId, Number(order.total))
        .catch((err) => logger.error("[Referral reward]", err));

      // F28: einvoice qua invoice queue (jobId idempotent) thay vì setImmediate
      // (crash process → mất hóa đơn không dấu vết). Worker đã tồn tại.
      await invoiceQueue
        .add(
          "issue_invoice",
          {
            order: {
              id: order.id,
              shippingName: order.shippingName,
              shippingAddress: order.shippingAddress,
              total: Number(order.total),
              paymentMethod: order.paymentMethod,
              discount: Number(order.discount),
              items: order.items.map((it) => ({
                productName: it.productName,
                price: Number(it.price),
                quantity: it.quantity,
              })),
            },
          },
          {
            jobId: `invoice-issue-${order.id}`,
            attempts: 5,
            backoff: { type: "exponential", delay: 5000 },
          }
        )
        .catch((err) => logger.error("[Invoice enqueue]", err));
    }

    // F28: push notification qua notification queue (jobId idempotent).
    if (order.userId) {
      const statusText: Record<string, string> = {
        CONFIRMED: "Đơn hàng đã được xác nhận",
        PROCESSING: "Đơn hàng đang được xử lý",
        SHIPPING: "Đơn hàng đang được giao",
        DELIVERED: "Đơn hàng giao thành công",
        CANCELLED: "Đơn hàng đã bị huỷ",
      };
      if (statusText[status]) {
        await notificationQueue
          .add(
            "order_status",
            {
              userId: order.userId,
              title: statusText[status],
              body: `Đơn hàng #${order.code}`,
              url: `/don-hang/${order.code}`,
            },
            { jobId: `notify-order-${order.id}-${status}` }
          )
          .catch((err) => logger.error("[Push order]", err));
      }
    }

    // Gá»­i email thÃ´ng bÃ¡o tráº¡ng thÃ¡i má»›i (async, khÃ´ng block response)
    if (order.userId) {
      const user = await prisma.user.findUnique({
        where: { id: order.userId },
        select: { email: true },
      });
      if (user?.email) {
        // F28: email qua email queue (jobId idempotent) thay vì setImmediate.
        await emailQueueService
          .sendOrderStatus(
            {
              code: order.code,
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
              items: order.items.map((it) => ({
                productName: it.productName,
                variantName: it.variantName,
                image: it.image,
                price: Number(it.price),
                quantity: it.quantity,
                subtotal: Number(it.subtotal),
              })),
            },
            user.email,
            `email-order-status-${order.id}-${order.status}`
          )
          .catch((err) => logger.error("[Status Email]", err));
      }
    }

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

export { router as adminOrderRoutes };