import { Router } from "express";
import { inventoryService } from "../../services/inventory.service";
import { stockService } from "../../services/stock.service";
import { prisma } from "../../config/database";
import { AppError } from "../../middlewares/error.middleware";

const router = Router();

// GET /api/admin/inventory/counts - cho dashboard widget + sidebar badge
router.get("/counts", async (_req, res, next) => {
  try {
    const data = await inventoryService.getCounts();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/inventory/low-stock
router.get("/low-stock", async (req, res, next) => {
  try {
    // F26: threshold phải là số hữu hạn >= 0.
    const raw = req.query.threshold !== undefined ? Number(req.query.threshold) : undefined;
    if (raw !== undefined && (!Number.isFinite(raw) || raw < 0)) {
      throw new AppError("Ngưỡng tồn kho không hợp lệ", 400);
    }
    const data = await inventoryService.getLowStockVariants(raw);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/inventory/out-of-stock
router.get("/out-of-stock", async (_req, res, next) => {
  try {
    const data = await inventoryService.getOutOfStockVariants();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/inventory/variant/:id
router.patch("/variant/:id", async (req, res, next) => {
  try {
    // F26: stock phải int >= 0 (trước đây stock="abc"/-5 lọt vào service).
    // F12: đi qua inventoryService.updateVariantStock → manualAdjust (FOR UPDATE + ledger).
    const stock = Number(req.body?.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new AppError("Stock không hợp lệ", 400);
    }
    const variant = await inventoryService.updateVariantStock(
      req.params.id,
      stock
    );
    res.json({ success: true, data: variant });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/inventory/bulk-update
router.post("/bulk-update", async (req, res, next) => {
  try {
    // F26: validate từng entry (variantId string, stock int >= 0), cap 100/batch.
    const updates = req.body as { variantId: string; stock: number }[];
    if (!Array.isArray(updates) || updates.length === 0) {
      throw new AppError("Cần ít nhất 1 update", 400);
    }
    if (updates.length > 100) {
      throw new AppError("Tối đa 100 update mỗi lần", 400);
    }
    for (const u of updates) {
      if (!u || typeof u.variantId !== "string" || u.variantId.length === 0) {
        throw new AppError("variantId không hợp lệ", 400);
      }
      if (!Number.isInteger(u.stock) || u.stock < 0) {
        throw new AppError("Stock không hợp lệ", 400);
      }
    }
    const results = await inventoryService.bulkUpdateStock(updates);
    res.json({ success: true, data: { updated: results.length } });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/inventory/defective-stock
router.get("/defective-stock", async (req, res, next) => {
  try {
    const data = await inventoryService.getDefectiveVariants();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/inventory/disposal-history
router.get("/disposal-history", async (req, res, next) => {
  try {
    // F26: clamp page/limit (NaN/âm/limit khủng → 400/400 thay vì Prisma 500/full scan).
    const rawPage = Number(req.query.page ?? 1);
    const rawLimit = Number(req.query.limit ?? 50);
    const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
    const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.floor(rawLimit))) : 50;
    const result = await inventoryService.getDisposalHistory(page, limit);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/inventory/variant/:id/dispose
router.patch("/variant/:id/dispose", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity, note } = req.body;
    // F26: quantity phải int > 0.
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new AppError("Số lượng tiêu hủy không hợp lệ", 400);
    }
    
    // using Prisma transaction since stockService expects one
    await prisma.$transaction(async (tx) => {
      await stockService.disposeDefectiveStock(tx, id, quantity, note);
    });

    res.json({ success: true, message: "Đã tiêu hủy hàng lỗi thành công" });
  } catch (err) {
    next(err);
  }
});

export { router as adminInventoryRoutes };