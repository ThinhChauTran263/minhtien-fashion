import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/database";
import { sizeGuideService } from "../services/size-guide.service";
import { validate } from "../middlewares/validate.middleware";
import { AppError } from "../middlewares/error.middleware";

const router = Router();

const upsertSizeGuideValidator = z.object({
  body: z.object({
    categoryId: z.string().min(1).nullable().optional(),
    data: z.record(
      z.object({
        chest: z.coerce.number().min(0),
        length: z.coerce.number().min(0),
        shoulder: z.coerce.number().min(0),
        weight: z.string().min(1),
        height: z.string().min(1),
      })
    ),
  }),
});

router.get("/", async (req, res, next) => {
  try {
    // F26: categoryId là cuid — chỉ chấp nhận chuỗi ngắn an toàn, còn lại
    // coi như không lọc (tránh Prisma 500 vì input độc).
    const raw = req.query.categoryId;
    const categoryId =
      typeof raw === "string" && raw.length > 0 && raw.length <= 64 ? raw : undefined;
    const guide = await sizeGuideService.getSizeGuide(categoryId);
    res.json({ success: true, data: guide });
  } catch (err) {
    next(err);
  }
});

const adminRouter = Router();

adminRouter.put("/", validate(upsertSizeGuideValidator), async (req, res, next) => {
  try {
    // Gắn size guide vào categoryId ma (typo/không tồn tại) → FK P2003 500.
    // Fail nhanh 404 rõ ràng trước khi chạm service.
    const categoryId = req.body.categoryId ?? null;
    if (categoryId) {
      const exists = await prisma.category.findUnique({
        where: { id: categoryId },
        select: { id: true },
      });
      if (!exists) throw new AppError("Danh mục không tồn tại", 404);
    }
    const guide = await sizeGuideService.upsertSizeGuide(categoryId, req.body.data);
    res.json({ success: true, data: guide });
  } catch (err) {
    // F25: race 2 upsert cùng categoryId mới (check-then-create trong service)
    // → P2002 unique → 400 retry thay vì 500.
    if ((err as any)?.code === "P2002") {
      return next(new AppError("Bảng size đã tồn tại, vui lòng thử lại", 400));
    }
    next(err);
  }
});

export { router as sizeGuideRoutes };
export { adminRouter as adminSizeGuideRoutes };
