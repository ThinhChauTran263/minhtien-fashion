import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/database";
import { AppError } from "../../middlewares/error.middleware";
import { requireRole } from "../../middlewares/auth.middleware";

const router = Router();

// GET /api/admin/vouchers
router.get("/", async (req, res, next) => {
  try {
    // F26: clamp page/limit (NaN/âm/limit khủng → 400/giới hạn, không Prisma 500/full scan).
    const rawPage = Number(req.query.page ?? 1);
    const rawLimit = Number(req.query.limit ?? 20);
    const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
    const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.floor(rawLimit))) : 20;

    const [items, total] = await Promise.all([
      prisma.voucher.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.voucher.count(),
    ]);

    res.json({
      success: true,
      data: { items, total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

const voucherSchema = z.object({
  code: z.string().min(3).max(30).transform((s) => s.trim().toUpperCase()),
  title: z.string().max(120).optional(),
  description: z.string().optional(),
  type: z.enum(["PERCENT", "FIXED", "FREE_SHIPPING"]),
  value: z.number().min(0),
  minOrder: z.number().min(0).optional(),
  maxDiscount: z.number().min(0).optional(),
  usageLimit: z.number().int().min(1).optional(),
  perUserLimit: z.number().int().min(1).default(1),
  isPublic: z.boolean().default(true),
  startsAt: z.string().transform((s) => new Date(s)),
  expiresAt: z.string().transform((s) => new Date(s)),
  isActive: z.boolean().default(true),
});

// POST /api/admin/vouchers - chỉ ADMIN (C8).
router.post("/", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const data = voucherSchema.parse(req.body);

    // Check code unique
    const existing = await prisma.voucher.findUnique({ where: { code: data.code } });
    if (existing) {
      throw new AppError("Mã voucher đã tồn tại", 400);
    }

    const voucher = await prisma.voucher.create({ data });
    res.status(201).json({ success: true, data: voucher });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return next(new AppError(err.errors[0].message, 400));
    }
    // F25: race 2 create cùng code → 400 rõ ràng thay vì 500.
    if ((err as any)?.code === "P2002") {
      return next(new AppError("Mã voucher đã tồn tại", 400));
    }
    next(err);
  }
});

// H8: PATCH cấm đổi code, whitelist field qua schema.
// removeDefault để PATCH thiếu field không reset về giá trị mặc định.
const voucherUpdateSchema = voucherSchema
  .omit({ code: true, perUserLimit: true, isActive: true, isPublic: true })
  .partial()
  .extend({
    perUserLimit: voucherSchema.shape.perUserLimit.removeDefault().optional(),
    isActive: voucherSchema.shape.isActive.removeDefault().optional(),
    isPublic: voucherSchema.shape.isPublic.removeDefault().optional(),
  });

// PATCH /api/admin/vouchers/:id - chỉ ADMIN (C8).
router.patch("/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = voucherUpdateSchema.parse(req.body);

    const voucher = await prisma.voucher.update({
      where: { id },
      data,
    });
    res.json({ success: true, data: voucher });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return next(new AppError(err.errors[0].message, 400));
    }
    // F25: id không tồn tại (P2025) → 404 thay vì 500.
    if ((err as any)?.code === "P2025") {
      return next(new AppError("Voucher không tồn tại", 404));
    }
    next(err);
  }
});

// DELETE /api/admin/vouchers/:id - chỉ ADMIN (C8).
router.delete("/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    await prisma.voucher.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xoá voucher" });
  } catch (err) {
    // F25: id không tồn tại (P2025) → 404 thay vì 500.
    if ((err as any)?.code === "P2025") {
      return next(new AppError("Voucher không tồn tại", 404));
    }
    next(err);
  }
});

export { router as adminVoucherRoutes };