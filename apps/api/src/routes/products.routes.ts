import { Router } from "express";
import { productService } from "../services/product.service";
import { AppError } from "../middlewares/error.middleware";

const router = Router();

// F26: coerce page/limit + cap 100 + validate enum/sort — sai → 400 thay vì
// NaN/âm/limit khủng → Prisma 500 hoặc full scan DoS.
function parsePagination(query: any, defaultLimit: number) {
  const rawPage = Number(query.page ?? 1);
  const rawLimit = Number(query.limit ?? defaultLimit);
  if (!Number.isFinite(rawPage) || !Number.isInteger(rawPage) || rawPage < 1) {
    throw new AppError("Tham số page không hợp lệ", 400);
  }
  if (!Number.isFinite(rawLimit) || !Number.isInteger(rawLimit) || rawLimit < 1) {
    throw new AppError("Tham số limit không hợp lệ", 400);
  }
  return { page: rawPage, limit: Math.min(rawLimit, 100) };
}

const VALID_SORTS = ["price_asc", "price_desc", "newest", "best_seller"];
const VALID_COLLARS = ["CO_CO", "CO_TRON"];

// GET /api/products - Danh sách + filter
router.get("/", async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query, 20);
    const sort = req.query.sort as string | undefined;
    const collarType = req.query.collarType as string | undefined;
    if (sort && !VALID_SORTS.includes(sort)) throw new AppError("Tham số sort không hợp lệ", 400);
    if (collarType && !VALID_COLLARS.includes(collarType)) throw new AppError("Loại cổ áo không hợp lệ", 400);
    const minPrice = req.query.minPrice !== undefined ? Number(req.query.minPrice) : undefined;
    const maxPrice = req.query.maxPrice !== undefined ? Number(req.query.maxPrice) : undefined;
    if ((minPrice !== undefined && (!Number.isFinite(minPrice) || minPrice < 0)) ||
        (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0))) {
      throw new AppError("Khoảng giá không hợp lệ", 400);
    }
    const filter = {
      collarType: collarType as any,
      ids: req.query.ids ? (req.query.ids as string).split(",").filter(Boolean) : undefined,
      category: req.query.category as string,
      sizes: req.query.sizes ? (req.query.sizes as string).split(",") : undefined,
      colors: req.query.colors ? (req.query.colors as string).split(",") : undefined,
      minPrice,
      maxPrice,
      sort: sort as any,
      page,
      limit,
      search: req.query.q as string,
    };
    const result = await productService.getProducts(filter);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id/related
router.get("/:id/related", async (req, res, next) => {
  try {
    const { limit } = parsePagination(req.query, 8);
    const products = await productService.getRelatedProducts(req.params.id, limit);
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id/cross-sell
router.get("/:id/cross-sell", async (req, res, next) => {
  try {
    const { limit } = parsePagination(req.query, 4);
    const products = await productService.getCrossSellProducts(req.params.id, limit);
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/featured
router.get("/featured", async (_req, res, next) => {
  try {
    const products = await productService.getFeatured();
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/new-arrivals
router.get("/new-arrivals", async (_req, res, next) => {
  try {
    const products = await productService.getNewArrivals();
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/search?q=
router.get("/search", async (req, res, next) => {
  try {
    const q = req.query.q as string;
    if (!q) {
      return res.json({ success: true, data: [] });
    }
    const products = await productService.search(q);
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:slug
router.get("/:slug", async (req, res, next) => {
  try {
    const product = await productService.getBySlug(req.params.slug);
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

export { router as productRoutes };
