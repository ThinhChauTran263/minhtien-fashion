import type { Request, Response } from "express";
import { showcaseService } from "./showcase.service";

type ResolvedCampaignPayload = Awaited<ReturnType<typeof showcaseService.resolveActiveCampaign>>;

class CampaignStreamService {
  private clients = new Set<Response>();

  addClient(req: Request, res: Response, initialPayload: ResolvedCampaignPayload) {
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    this.clients.add(res);

    // Send initial state immediately + reconnect backoff hint
    try {
      res.write(`retry: 3000\nevent: campaign\ndata: ${JSON.stringify(initialPayload)}\n\n`);
    } catch {
      this.clients.delete(res);
      return;
    }

    const heartbeat = setInterval(() => {
      try {
        res.write(": ping\n\n");
      } catch {
        clearInterval(heartbeat);
        this.clients.delete(res);
      }
    }, 25000);

    req.on("close", () => {
      clearInterval(heartbeat);
      this.clients.delete(res);
    });
  }

  broadcast(payload: ResolvedCampaignPayload) {
    if (this.clients.size === 0) return;
    const frame = `event: campaign\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of Array.from(this.clients)) {
      try {
        res.write(frame);
      } catch {
        this.clients.delete(res);
      }
    }
  }

  async broadcastCurrent() {
    if (this.clients.size === 0) return;
    try {
      const resolved = await showcaseService.resolveActiveCampaign();
      this.broadcast(resolved);
    } catch {
      // non-fatal broadcast error
    }
  }

  getClientCount() {
    return this.clients.size;
  }
}

export const campaignStreamService = new CampaignStreamService();
