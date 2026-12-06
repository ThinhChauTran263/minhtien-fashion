import { Router } from "express";
import { locationService } from "../services/location.service";

const router = Router();

// F26: validate query/params — q quá dài hoặc id NaN/âm trước đây pass thẳng
// xuống Prisma (500 + full scan); giờ clamp và 400 rõ ràng.
router.get("/search", async (req, res, next) => {
  try {
    const q = String(req.query.q ?? "").trim().slice(0, 100);
    const data = await locationService.search(q);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get("/provinces", async (req, res, next) => {
  try {
    const data = await locationService.getProvinces();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get("/provinces/:id/wards", async (req, res, next) => {
  try {
    const provinceId = Number(req.params.id);
    if (!Number.isInteger(provinceId) || provinceId <= 0) {
      return res.status(400).json({ success: false, error: "provinceId không hợp lệ" });
    }
    const data = await locationService.getWardsByProvince(provinceId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export { router as locationRoutes };
