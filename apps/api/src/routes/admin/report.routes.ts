import { Router } from "express";
import { reportService } from "../../services/report.service";
import {
  buildRevenueExcel,
  buildOrdersExcel,
  buildProductSalesExcel,
} from "../../utils/excel";
import { AppError } from "../../middlewares/error.middleware";

const router = Router();

// F32: cap khoảng tối đa 366 ngày — trước đây findMany không giới hạn
// (1 năm × chục nghìn đơn → OOM/timeout).
const MAX_RANGE_DAYS = 366;

function parseRange(req: any) {
  const fromStr = req.query.from as string | undefined;
  const toStr = req.query.to as string | undefined;
  const to = toStr ? new Date(toStr) : new Date();
  const from = fromStr
    ? new Date(fromStr)
    : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  if (isNaN(from.getTime()) || isNaN(to.getTime())) {
    throw new AppError("Äá»‹nh dáº¡ng ngÃ y khÃ´ng há»£p lá»‡", 400);
  }
  if (from > to) {
    throw new AppError("Ngày bắt đầu phải trước ngày kết thúc", 400);
  }
  if (to.getTime() - from.getTime() > MAX_RANGE_DAYS * 24 * 60 * 60 * 1000) {
    throw new AppError(`Khoảng báo cáo tối đa ${MAX_RANGE_DAYS} ngày`, 400);
  }
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

// F26: groupBy/status là enum — sai → 400 thay vì Prisma/enum 500.
const VALID_GROUP_BY = ["day", "month", "quarter", "year"];
const VALID_ORDER_STATUS = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPING", "DELIVERED", "CANCELLED", "RETURNED"];

function parseGroupBy(req: any) {
  const groupBy = (req.query.groupBy as string | undefined) || "day";
  if (!VALID_GROUP_BY.includes(groupBy)) throw new AppError("Kiểu nhóm không hợp lệ", 400);
  return groupBy as "day" | "month" | "quarter" | "year";
}

// GET /api/admin/reports/summary?from=&to=
router.get("/summary", async (req, res, next) => {
  try {
    const range = parseRange(req);
    const groupBy = parseGroupBy(req);
    const [summary, revenue, products] = await Promise.all([
      reportService.getSummary(range),
      reportService.getRevenueReport(range, groupBy),
      reportService.getProductSalesReport(range),
    ]);
    res.json({
      success: true,
      data: { summary, revenue, topProducts: products.slice(0, 10) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/reports/revenue?from=&to=
router.get("/revenue", async (req, res, next) => {
  try {
    const groupBy = parseGroupBy(req);
    const data = await reportService.getRevenueReport(parseRange(req), groupBy);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/reports/revenue/export
router.get("/revenue/export", async (req, res, next) => {
  try {
    const groupBy = parseGroupBy(req);
    const range = parseRange(req);
    const rows = await reportService.getRevenueReport(range, groupBy);
    const buffer = await buildRevenueExcel(rows);
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="bao-cao-doanh-thu.xlsx"`
    );
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/reports/orders/export?from=&to=&status=
router.get("/orders/export", async (req, res, next) => {
  try {
    const range = parseRange(req);
    const status = req.query.status as string | undefined;
    if (status && !VALID_ORDER_STATUS.includes(status)) {
      throw new AppError("Trạng thái đơn không hợp lệ", 400);
    }
    const orders = await reportService.getOrdersReport({ ...range, status });
    const buffer = await buildOrdersExcel(orders);
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="bao-cao-don-hang.xlsx"`
    );
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/reports/products/export
router.get("/products/export", async (req, res, next) => {
  try {
    const range = parseRange(req);
    const rows = await reportService.getProductSalesReport(range);
    const buffer = await buildProductSalesExcel(rows);
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="bao-cao-san-pham-ban-chay.xlsx"`
    );
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});

export { router as adminReportRoutes };
