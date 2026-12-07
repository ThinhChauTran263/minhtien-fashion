"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { useCampaign } from "@/components/campaign-provider";

const LEGACY_CURTAIN_STORAGE_KEY = "mtf_curtain_seen";
const CURTAIN_HOLD_MS = 220;
const CURTAIN_SLIDE_MS = 880;

// Module-scoped flag resets automatically on every full page open or browser reload,
// while preventing intrusive replay during in-app client-side route navigation.
let curtainPlayedInDocument = false;

type CurtainPhase = "holding" | "opening" | "done";

export function MaisonCurtainEntrance() {
  const locale = useLocale();
  const campaign = useCampaign();
  // Initialize directly to "holding" on SSR & fresh load/reload so Frame 0 paints the
  // curtain immediately with ZERO flash of the hero underneath and ZERO hydration jump.
  const [phase, setPhase] = useState<CurtainPhase>(() =>
    curtainPlayedInDocument ? "done" : "holding"
  );

  const dismiss = useCallback(() => {
    curtainPlayedInDocument = true;
    setPhase("done");
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.removeItem(LEGACY_CURTAIN_STORAGE_KEY);
    } catch {
      // Ignore storage access restriction
    }

    const params = new URLSearchParams(window.location.search);
    const forceReplay = params.get("curtain") === "1";
    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      dismiss();
      return;
    }

    if (curtainPlayedInDocument && !forceReplay) {
      setPhase("done");
      return;
    }

    curtainPlayedInDocument = true;
    if (forceReplay) {
      setPhase("holding");
    }

    let raf1 = 0;
    let raf2 = 0;
    let openTimer = 0;
    let cleanupTimer = 0;

    // Wait two painted frames after hydration before starting the smooth compositor glide
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        openTimer = window.setTimeout(() => {
          setPhase((current) => (current === "holding" ? "opening" : current));
        }, CURTAIN_HOLD_MS);

        cleanupTimer = window.setTimeout(() => {
          setPhase("done");
        }, CURTAIN_HOLD_MS + CURTAIN_SLIDE_MS + 140);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(openTimer);
      window.clearTimeout(cleanupTimer);
    };
  }, [dismiss]);

  useEffect(() => {
    if (phase === "done") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, dismiss]);

  if (phase === "done") return null;

  const isOpening = phase === "opening";

  return (
    <div
      data-testid="maison-curtain"
      role="presentation"
      onClick={dismiss}
      className={
        isOpening
          ? "pointer-events-none fixed inset-0 z-[250] overflow-hidden"
          : "fixed inset-0 z-[250] cursor-pointer overflow-hidden"
      }
    >
      {/* Left Architectural Door — pure GPU transform transition */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 border-r border-bronze/40 bg-elevated will-change-transform [[data-theme=dark]_&]:bg-canvas"
        style={{
          transform: isOpening ? "translate3d(-100%, 0, 0)" : "translate3d(0, 0, 0)",
          transition: `transform ${CURTAIN_SLIDE_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        }}
      />

      {/* Right Architectural Door — pure GPU transform transition */}
      <div
        onTransitionEnd={(e) => {
          if (isOpening && e.propertyName === "transform") {
            setPhase("done");
          }
        }}
        className="absolute inset-y-0 right-0 w-1/2 border-l border-bronze/25 bg-elevated will-change-transform [[data-theme=dark]_&]:bg-canvas"
        style={{
          transform: isOpening ? "translate3d(100%, 0, 0)" : "translate3d(0, 0, 0)",
          transition: `transform ${CURTAIN_SLIDE_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        }}
      />

      {/* Centered Vertical Bronze Seam + Tracked Maison Crest */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center will-change-[opacity,transform]"
        style={{
          opacity: isOpening ? 0 : 1,
          transform: isOpening ? "scale(0.985)" : "scale(1)",
          transition: "opacity 300ms ease-out, transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-bronze/40" />

        <div className="relative bg-elevated px-6 py-4 [[data-theme=dark]_&]:bg-canvas">
          <p className="font-display text-2xl font-normal tracking-[0.42em] text-fg sm:text-4xl">
            MINH TIẾN
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.32em] text-bronze">
            {locale === "en"
              ? campaign.curtainSubEn || "ATELIER · SAIGON — MENSWEAR"
              : campaign.curtainSubVi || "XƯỞNG MAY · SÀI GÒN — THỜI TRANG NAM"}
          </p>
        </div>
      </div>
    </div>
  );
}
