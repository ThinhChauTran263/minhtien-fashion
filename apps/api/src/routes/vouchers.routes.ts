import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/database";
import { optionalAuth, AuthRequest } from "../middlewares/auth.middleware";
import { AppError } from "../middlewares/error.middleware";
import { percentOf, toVND } from "../utils/money";

const router = Router();

function getMemberTier(points: number): string {
  if (points >= 50000) return "GOLD";
  if (points >= 20000) return "SILVER";
  return "BRONZE";
}

function assertReferralOwner(code: string, userId?: string) {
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

function buildFormulaLabels(v: {
  type: string;
  value: any;
  minOrder: any;
  maxDiscount: any;
}) {
  const val = toVND(v.value);
  const minOrd = v.minOrder ? toVND(v.minOrder) : 0;
  const maxD = v.maxDiscount ? toVND(v.maxDiscount) : 0;
  const fmt = (n: number) => `${n.toLocaleString("vi-VN")}₫`;

  if (v.type === "PERCENT") {
    const capVi = maxD > 0 ? ` (tối đa ${fmt(maxD)})` : "";
    const capEn = maxD > 0 ? ` (up to ${fmt(maxD)})` : "";
    const minVi = minOrd > 0 ? ` · Đơn từ ${fmt(minOrd)}` : "";
    const minEn = minOrd > 0 ? ` · Min order ${fmt(minOrd)}` : "";
    return {
      vi: `Giảm ${val}%${capVi}${minVi}`,
      en: `${val}% Off${capEn}${minEn}`,
    };
  }
  if (v.type === "FIXED") {
    const minVi = minOrd > 0 ? ` · Đơn từ ${fmt(minOrd)}` : "";
    const minEn = minOrd > 0 ? ` · Min order ${fmt(minOrd)}` : "";
    return {
      vi: `Giảm trực tiếp ${fmt(val)}${minVi}`,
      en: `${fmt(val)} Off${minEn}`,
    };
  }
  const minVi = minOrd > 0 ? ` · Đơn từ ${fmt(minOrd)}` : "";
  const minEn = minOrd > 0 ? ` · Min order ${fmt(minOrd)}` : "";
  return {
    vi: `Miễn phí vận chuyển${minVi}`,
    en: `Complimentary Shipping${minEn}`,
  };
}

// GET /api/vouchers/public - Active public vouchers for Boutique Privilege Wallet
router.get("/public", async (_req, res, next) => {
  try {
    const now = new Date();
    const raw = await prisma.voucher.findMany({
      where: {
        isActive: true,
        isPublic: true,
        startsAt: { lte: now },
        expiresAt: { gte: now },
        NOT: [{ code: { startsWith: "REF-" } }, { code: { startsWith: "REFR-" } }],
      },
      orderBy: [{ type: "asc" }, { value: "desc" }, { createdAt: "desc" }],
      take: 12,
    });

    const items = raw
      .filter((v) => !v.usageLimit || v.usageCount < v.usageLimit)
      .map((v) => {
        const formulas = buildFormulaLabels(v);
        const remainingUses = v.usageLimit ? Math.max(0, v.usageLimit - v.usageCount) : null;
        return {
          id: v.id,
          code: v.code,
          title: v.title || formulas.vi,
          description: v.description || formulas.vi,
          type: v.type,
          value: toVND(v.value),
          minOrder: v.minOrder ? toVND(v.minOrder) : 0,
          maxDiscount: v.maxDiscount ? toVND(v.maxDiscount) : null,
          usageLimit: v.usageLimit,
          usageCount: v.usageCount,
          remainingUses,
          perUserLimit: v.perUserLimit,
          requiredMemberTier: v.requiredMemberTier,
          startsAt: v.startsAt,
          expiresAt: v.expiresAt,
          formulaVi: formulas.vi,
          formulaEn: formulas.en,
        };
      });

    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

const validateBodySchema = z.object({
  code: z.string().min(1).max(40),
  subtotal: z.coerce.number().min(0),
  shippingFee: z.coerce.number().min(0).default(30000),
  productIds: z.array(z.string()).optional(),
  categoryIds: z.array(z.string()).optional(),
});

// POST /api/vouchers/validate - Live exact server-side voucher calculation matching orderService
router.post("/validate", optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const parsed = validateBodySchema.parse(req.body);
    const code = parsed.code.trim().toUpperCase();
    const now = new Date();

    const v = await prisma.voucher.findUnique({ where: { code } });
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

    const minOrder = v.minOrder ? toVND(v.minOrder) : 0;
    if (minOrder > 0 && parsed.subtotal < minOrder) {
      const shortfall = minOrder - parsed.subtotal;
      throw new AppError(
        `Đơn hàng chưa đạt giá trị tối thiểu ${minOrder.toLocaleString("vi-VN")}₫ (còn thiếu ${shortfall.toLocaleString("vi-VN")}₫)`,
        400
      );
    }

    if (
      v.applicableCategoryIds.length > 0 &&
      parsed.categoryIds &&
      parsed.categoryIds.length > 0 &&
      !parsed.categoryIds.some((cid) => v.applicableCategoryIds.includes(cid))
    ) {
      throw new AppError("Mã giảm giá không áp dụng cho danh mục sản phẩm này", 400);
    }

    if (
      v.applicableProductIds.length > 0 &&
      parsed.productIds &&
      parsed.productIds.length > 0 &&
      !parsed.productIds.some((pid) => v.applicableProductIds.includes(pid))
    ) {
      throw new AppError("Mã giảm giá không áp dụng cho sản phẩm trong giỏ hàng", 400);
    }

    assertReferralOwner(v.code, req.user?.id);

    if (v.requiredMemberTier) {
      if (!req.user?.id) {
        throw new AppError("Vui lòng đăng nhập để sử dụng mã giảm giá này", 401);
      }
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { points: true },
      });
      const userTier = getMemberTier(user?.points ?? 0);
      const requiredTiers = v.requiredMemberTier.split(",");
      if (!requiredTiers.includes(userTier)) {
        throw new AppError(
          `Mã giảm giá chỉ dành cho thành viên hạng ${v.requiredMemberTier}`,
          400
        );
      }
    }

    if (req.user?.id && v.perUserLimit > 0) {
      const usedByUser = await prisma.order.count({
        where: {
          userId: req.user.id,
          voucherId: v.id,
          status: { not: "CANCELLED" },
        },
      });
      if (usedByUser >= v.perUserLimit) {
        throw new AppError(
          `Bạn đã sử dụng hết lượt áp dụng cho mã ${v.code} (tối đa ${v.perUserLimit} lần)`,
          400
        );
      }
    }

    let discountAmount = 0;
    let shippingDiscount = 0;
    let isFreeShip = false;

    if (v.type === "PERCENT") {
      let d = percentOf(parsed.subtotal, toVND(v.value));
      if (v.maxDiscount) d = Math.min(d, toVND(v.maxDiscount));
      discountAmount = Math.min(d, parsed.subtotal);
    } else if (v.type === "FIXED") {
      discountAmount = Math.min(toVND(v.value), parsed.subtotal);
    } else if (v.type === "FREE_SHIPPING") {
      isFreeShip = true;
      shippingDiscount = parsed.shippingFee;
    }

    const formulas = buildFormulaLabels(v);

    res.json({
      success: true,
      data: {
        valid: true,
        code: v.code,
        title: v.title || formulas.vi,
        description: v.description || formulas.vi,
        type: v.type,
        value: toVND(v.value),
        minOrder,
        maxDiscount: v.maxDiscount ? toVND(v.maxDiscount) : null,
        discountAmount,
        shippingDiscount,
        totalSavings: discountAmount + shippingDiscount,
        isFreeShip,
        formulaVi: formulas.vi,
        formulaEn: formulas.en,
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return next(new AppError(err.errors[0].message, 400));
    }
    next(err);
  }
});

export { router as voucherRoutes };
