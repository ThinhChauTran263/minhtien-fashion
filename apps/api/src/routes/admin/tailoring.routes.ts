import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/database";
import { AppError } from "../../middlewares/error.middleware";

const router = Router();

// GET /api/admin/tailoring — danh sách yêu cầu đặt may (phân trang + lọc status)
router.get("/", async (req, res, next) => {
  try {
    // F26: clamp page/limit (trước đây NaN/âm → Prisma 500, limit không cap
    // ở một số route khác gây full scan); validate enum status/requestType.
    const rawPage = Number(req.query.page ?? 1);
    const rawLimit = Number(req.query.limit ?? 20);
    const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
    const limit = Number.isFinite(rawLimit)
      ? Math.min(100, Math.max(1, Math.floor(rawLimit)))
      : 20;
    const status = req.query.status as string | undefined;
    const requestType = req.query.requestType as string | undefined;
    const validStatuses = ["NEW", "CONTACTED", "DONE", "CANCELLED"];
    const validTypes = ["CUSTOM", "BULK"];
    if (status && !validStatuses.includes(status)) {
      throw new AppError("Trạng thái không hợp lệ", 400);
    }
    if (requestType && !validTypes.includes(requestType)) {
      throw new AppError("Loại yêu cầu không hợp lệ", 400);
    }

    const where: { status?: string; requestType?: string } = {};
    if (status) where.status = status;
    if (requestType) where.requestType = requestType;

    const [items, total, newCount] = await Promise.all([
      prisma.tailoringRequest.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.tailoringRequest.count({ where }),
      prisma.tailoringRequest.count({ where: { status: "NEW" } }),
    ]);

    res.json({
      success: true,
      data: { items, total, page, limit, totalPages: Math.ceil(total / limit), newCount },
    });
  } catch (err) {
    next(err);
  }
});

const updateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "DONE", "CANCELLED"]).optional(),
  adminNote: z.string().max(2000).optional(),
});

// PATCH /api/admin/tailoring/:id — cập nhật trạng thái / ghi chú
router.patch("/:id", async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const request = await prisma.tailoringRequest.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ success: true, data: request });
  } catch (err: any) {
    // F25: id không tồn tại → 404 rõ ràng thay vì 500 Prisma P2025.
    if (err?.code === "P2025") return next(new AppError("Yêu cầu đặt may không tồn tại", 404));
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    next(err);
  }
});

// DELETE /api/admin/tailoring/:id
router.delete("/:id", async (req, res, next) => {
  try {
    await prisma.tailoringRequest.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err: any) {
    if (err?.code === "P2025") return next(new AppError("Yêu cầu đặt may không tồn tại", 404));
    next(err);
  }
});

export { router as adminTailoringRoutes };
