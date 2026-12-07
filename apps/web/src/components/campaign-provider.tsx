"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export type CampaignThemeKey =
  | "classic"
  | "tet"
  | "valentine"
  | "womens-day"
  | "reunification"
  | "black-friday"
  | "christmas"
  | "spring"
  | "summer"
  | "autumn"
  | "winter";

export interface CustomAudioTrackDTO {
  id: string;
  title: string;
  url: string;
  filename?: string;
  size?: number;
  uploadedAt?: string;
}

export interface CampaignAudioConfigDTO {
  mode: "append" | "prepend" | "replace";
  tracks: CustomAudioTrackDTO[];
}

export interface ActiveCampaignDTO {
  id?: string;
  slug: string;
  themeKey: CampaignThemeKey;
  nameVi: string;
  nameEn: string;
  ribbonTextVi?: string | null;
  ribbonTextEn?: string | null;
  ribbonLink?: string | null;
  curtainSubVi?: string | null;
  curtainSubEn?: string | null;
  heroOverlineVi?: string | null;
  heroOverlineEn?: string | null;
  heroBadgeVi?: string | null;
  heroBadgeEn?: string | null;
  heroImageDesktop?: string | null;
  heroImageMobile?: string | null;
  voucherCode?: string | null;
  ambientEffect: string;
  customAudio?: CampaignAudioConfigDTO | null;
}

export interface CampaignTransitionState {
  id: number;
  fromTheme: CampaignThemeKey;
  toTheme: CampaignThemeKey;
  toCampaign: ActiveCampaignDTO;
  phase: "enter" | "peak" | "exit";
}

export const DEFAULT_CAMPAIGN: ActiveCampaignDTO = {
  slug: "classic",
  themeKey: "classic",
  nameVi: "Maison Classic",
  nameEn: "Maison Classic",
  ribbonTextVi: "MIỄN PHÍ GIAO HÀNG ĐƠN TỪ 500.000₫ · Đổi trả 7 ngày & Thêu tên miễn phí",
  ribbonTextEn: "COMPLIMENTARY SHIPPING OVER 500,000 VND · 7-Day Returns & Free Monogramming",
  ribbonLink: "/products",
  curtainSubVi: "XƯỞNG MAY · SÀI GÒN — THỜI TRANG NAM",
  curtainSubEn: "ATELIER · SAIGON — MENSWEAR",
  heroOverlineVi: "MINH TIẾN · PHIM CHIẾN DỊCH 2026",
  heroOverlineEn: "MAISON MINH TIEN · CAMPAIGN FILM 2026",
  heroBadgeVi: "Maison 2026",
  heroBadgeEn: "Maison 2026",
  voucherCode: "MTF10",
  ambientEffect: "none",
};

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/+$/, "");
const BROADCAST_CHANNEL_NAME = "mtf_campaign_sync";

function getCampaignSignature(c: ActiveCampaignDTO): string {
  return JSON.stringify({
    slug: c.slug,
    themeKey: c.themeKey,
    nameVi: c.nameVi,
    ribbonTextVi: c.ribbonTextVi ?? "",
    voucherCode: c.voucherCode ?? "",
    ambientEffect: c.ambientEffect ?? "",
    customAudio: c.customAudio ?? null,
  });
}

/** Notify other tabs in the same browser immediately (1ms latency) when Admin updates campaign */
export function broadcastCampaignChange(campaign: ActiveCampaignDTO | null | undefined) {
  if (!campaign || typeof window === "undefined") return;
  try {
    if ("BroadcastChannel" in window) {
      const ch = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      ch.postMessage({ type: "campaign", campaign });
      ch.close();
    }
  } catch {
    // ignore unsupported BroadcastChannel
  }
}

const CampaignContext = createContext<ActiveCampaignDTO>(DEFAULT_CAMPAIGN);
const CampaignTransitionContext = createContext<CampaignTransitionState | null>(null);

export function CampaignProvider({
  campaign,
  children,
}: {
  campaign?: ActiveCampaignDTO | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const isAdminRoute = pathname.startsWith("/admin");

  const [activeCampaign, setActiveCampaign] = useState<ActiveCampaignDTO>(
    campaign ?? DEFAULT_CAMPAIGN
  );
  const [transition, setTransition] = useState<CampaignTransitionState | null>(null);

  const currentRef = useRef<ActiveCampaignDTO>(activeCampaign);
  const pendingThemeRef = useRef<CampaignThemeKey | null>(null);
  const timersRef = useRef<number[]>([]);
  const transitionCounterRef = useRef(0);
  const isAdminRef = useRef(isAdminRoute);
  isAdminRef.current = isAdminRoute;

  const clearTransitionTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  // Keep DOM `data-campaign` synchronized with live state
  useEffect(() => {
    currentRef.current = activeCampaign;
    if (typeof document !== "undefined") {
      document.documentElement.dataset.campaign = activeCampaign.themeKey || "classic";
    }
  }, [activeCampaign]);

  // Sync when Next.js router delivers fresh server props (e.g., manual reload/navigation)
  useEffect(() => {
    if (!campaign) return;
    if (getCampaignSignature(campaign) !== getCampaignSignature(currentRef.current)) {
      setActiveCampaign(campaign);
    }
  }, [campaign]);

  const applyIncomingCampaign = useCallback(
    (incoming: ActiveCampaignDTO | null | undefined) => {
      if (!incoming || !incoming.themeKey) return;
      const cur = currentRef.current;

      // Ignore identical payload (dedupes BroadcastChannel + SSE double delivery)
      if (
        getCampaignSignature(incoming) === getCampaignSignature(cur) &&
        pendingThemeRef.current === null
      ) {
        return;
      }

      // Same themeKey (e.g., voucher/ribbon/audio edited): update silently without fullscreen curtain
      if (incoming.themeKey === cur.themeKey && pendingThemeRef.current === null) {
        setActiveCampaign(incoming);
        return;
      }

      // If already mid-transition to this exact same destination theme, just update target data silently
      if (pendingThemeRef.current === incoming.themeKey) {
        return;
      }

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      // On Admin routes or reduced-motion: swap immediately without fullscreen transition veil
      if (isAdminRef.current || prefersReducedMotion) {
        clearTransitionTimers();
        pendingThemeRef.current = null;
        setTransition(null);
        setActiveCampaign(incoming);
        return;
      }

      // Storefront zero-reload live theme morph with destination-themed transition!
      clearTransitionTimers();
      pendingThemeRef.current = incoming.themeKey;
      const transId = ++transitionCounterRef.current;
      const fromTheme = cur.themeKey;
      const toTheme = incoming.themeKey;

      setTransition({
        id: transId,
        fromTheme,
        toTheme,
        toCampaign: incoming,
        phase: "enter",
      });

      const tPeak = window.setTimeout(() => {
        setTransition((prev) => (prev && prev.id === transId ? { ...prev, phase: "peak" } : prev));
      }, 360);

      // Swap DOM CSS vars + React CampaignContext right behind the full climax veil (zero flicker!)
      const tSwap = window.setTimeout(() => {
        if (typeof document !== "undefined") {
          document.documentElement.dataset.campaign = incoming.themeKey || "classic";
        }
        setActiveCampaign(incoming);
        pendingThemeRef.current = null;
      }, 960);

      const tExit = window.setTimeout(() => {
        setTransition((prev) => (prev && prev.id === transId ? { ...prev, phase: "exit" } : prev));
      }, 1520);

      const tDone = window.setTimeout(() => {
        setTransition((prev) => (prev && prev.id === transId ? null : prev));
      }, 2420);

      timersRef.current = [tPeak, tSwap, tExit, tDone];
    },
    [clearTransitionTimers]
  );

  // Real-time SSE stream + same-browser BroadcastChannel + tab-refocus fallback
  useEffect(() => {
    if (typeof window === "undefined") return;

    let es: EventSource | null = null;
    try {
      es = new EventSource(`${API_BASE}/api/showcase/campaign/stream`);
      es.addEventListener("campaign", (ev: MessageEvent) => {
        try {
          const parsed = JSON.parse(ev.data);
          const nextCampaign = parsed?.campaign as ActiveCampaignDTO | undefined;
          if (nextCampaign) applyIncomingCampaign(nextCampaign);
        } catch {
          // ignore malformed SSE frame
        }
      });
    } catch {
      // ignore if EventSource unavailable
    }

    let bc: BroadcastChannel | null = null;
    try {
      if ("BroadcastChannel" in window) {
        bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        bc.onmessage = (ev) => {
          if (ev.data?.type === "campaign" && ev.data?.campaign) {
            applyIncomingCampaign(ev.data.campaign as ActiveCampaignDTO);
          }
        };
      }
    } catch {
      // ignore
    }

    // Re-sync cleanly when user returns to an idle tab
    const onVisibility = () => {
      if (document.visibilityState !== "visible") return;
      fetch(`${API_BASE}/api/showcase/campaign`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          const nextCampaign = json?.data?.campaign as ActiveCampaignDTO | undefined;
          if (nextCampaign) applyIncomingCampaign(nextCampaign);
        })
        .catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      es?.close();
      bc?.close();
      document.removeEventListener("visibilitychange", onVisibility);
      clearTransitionTimers();
    };
  }, [applyIncomingCampaign, clearTransitionTimers]);

  return (
    <CampaignContext.Provider value={activeCampaign}>
      <CampaignTransitionContext.Provider value={transition}>
        {children}
      </CampaignTransitionContext.Provider>
    </CampaignContext.Provider>
  );
}

export function useCampaign() {
  return useContext(CampaignContext);
}

export function useCampaignTransition() {
  return useContext(CampaignTransitionContext);
}
