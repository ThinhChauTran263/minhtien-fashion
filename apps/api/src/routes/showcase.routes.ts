import { Router } from "express";
import { showcaseService } from "../services/showcase.service";
import { campaignStreamService } from "../services/campaign-stream.service";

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

// GET /api/showcase/campaign/stream - Real-time Server-Sent Events (SSE) push when Admin changes active theme
router.get("/campaign/stream", async (req, res, next) => {
  try {
    const state = await showcaseService.resolveActiveCampaign();
    campaignStreamService.addClient(req, res, state);
  } catch (err) {
    next(err);
  }
});

export { router as showcaseRoutes };
