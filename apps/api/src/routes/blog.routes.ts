import { Router } from "express";
import { blogService } from "../services/blog.service";
import { AppError } from "../middlewares/error.middleware";

const router = Router();

// F26: coerce page/limit + cap 100 — sai → 400 thay vì NaN → Prisma 500.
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

// GET /api/blog/posts
router.get("/posts", async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query, 12);
    const data = await blogService.getPosts({
      categorySlug: req.query.category as string,
      tag: req.query.tag as string,
      page,
      limit,
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/blog/categories
router.get("/categories", async (_req, res, next) => {
  try {
    const data = await blogService.getCategories();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/blog/popular
router.get("/popular", async (_req, res, next) => {
  try {
    const data = await blogService.getPopularPosts();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/blog/posts/:slug
router.get("/posts/:slug", async (req, res, next) => {
  try {
    const post = await blogService.getPostBySlug(req.params.slug);
    const related = await blogService.getRelatedPosts(post.id, post.categoryId ?? "");
    res.json({ success: true, data: { post, related } });
  } catch (err) {
    next(err);
  }
});

export { router as blogRoutes };
