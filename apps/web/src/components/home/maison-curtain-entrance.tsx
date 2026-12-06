"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";

const LEGACY_CURTAIN_STORAGE_KEY = "mtf_curtain_seen";
const CURTAIN_HOLD_MS = 420;
const CURTAIN_SLIDE_S = 0.85;
const CURTAIN_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

// Module-scoped flag resets automatically on every full page open or browser reload,
// while preventing intrusive replay during in-app client-side route navigation.
let curtainPlayedInDocument = false;

type CurtainPhase = "idle" | "holding" | "opening" | "done";

export function MaisonCurtainEntrance() {
  const locale = useLocale();
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<CurtainPhase>("idle");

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

    if (reducedMotion || (curtainPlayedInDocument && !forceReplay)) {
      return;
    }

    setPhase("holding");

    const openTimer = window.setTimeout(() => {
      setPhase((current) => (current === "holding" ? "opening" : current));
    }, CURTAIN_HOLD_MS);

    // Safety fail-safe ensures curtain never traps input if animation callbacks stall
    const cleanupTimer = window.setTimeout(() => {
      dismiss();
    }, CURTAIN_HOLD_MS + CURTAIN_SLIDE_S * 1000 + 250);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(cleanupTimer);
    };
  }, [reducedMotion, dismiss]);

  useEffect(() => {
    if (phase !== "holding" && phase !== "opening") return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, dismiss]);

  if ((phase !== "holding" && phase !== "opening") || typeof document === "undefined") {
    return null;
  }

  const isOpening = phase === "opening";

  return createPortal(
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
      {/* Left Architectural Door */}
      <motion.div
        initial={{ x: "0%" }}
        animate={{ x: isOpening ? "-100%" : "0%" }}
        transition={{ duration: CURTAIN_SLIDE_S, ease: CURTAIN_EASE }}
        className="absolute inset-y-0 left-0 w-1/2 border-r border-bronze/40 bg-elevated will-change-transform [[data-theme=dark]_&]:bg-canvas"
      />

      {/* Right Architectural Door */}
      <motion.div
        initial={{ x: "0%" }}
        animate={{ x: isOpening ? "100%" : "0%" }}
        transition={{ duration: CURTAIN_SLIDE_S, ease: CURTAIN_EASE }}
        onAnimationComplete={() => {
          if (isOpening) dismiss();
        }}
        className="absolute inset-y-0 right-0 w-1/2 border-l border-bronze/25 bg-elevated will-change-transform [[data-theme=dark]_&]:bg-canvas"
      />

      {/* Centered Vertical Bronze Seam + Tracked Maison Crest */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: isOpening ? 0 : 1 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center"
      >
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-bronze/40" />

        <div className="relative bg-elevated px-6 py-4 [[data-theme=dark]_&]:bg-canvas">
          <p className="font-display text-2xl font-normal tracking-[0.42em] text-fg sm:text-4xl">
            MINH TIẾN
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.32em] text-bronze">
            {locale === "en"
              ? "ATELIER · SAIGON — MENSWEAR"
              : "XƯỞNG MAY · SÀI GÒN — THỜI TRANG NAM"}
          </p>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
