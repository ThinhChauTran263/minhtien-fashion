import { Router } from "express";
import { showcaseService } from "../services/showcase.service";

const router = Router();

// GET /api/showcase - Full dynamic Showroom CMS + Active Campaign payload for Storefront
router.get("/", async (_req, res, next) => {
  try {
    const data = await showcaseService.getPublicShowcase();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/showcase/campaign - Lightweight active seasonal/holiday campaign endpoint for SSR RootLayout
router.get("/campaign", async (_req, res, next) => {
  try {
    const state = await showcaseService.resolveActiveCampaign();
    res.json({ success: true, data: state });
  } catch (err) {
    next(err);
  }
});

export { router as showcaseRoutes };
