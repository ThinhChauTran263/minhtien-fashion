"use client";

import Lenis from "lenis";
import { pinProgress } from "./scroll-math";

export type FrameCallback = (time: number) => void;
export type DriveCallback = (p: number, rect: DOMRect, vh: number) => void;

const subscribers = new Set<FrameCallback>();
let lenisInstance: Lenis | null = null;
let activeCleanup: (() => void) | null = null;

/**
 * Start the single global requestAnimationFrame + Lenis loop once on storefront mount.
 * Returns a cleanup function. Smoothing turns off automatically under `prefers-reduced-motion`,
 * while scroll-driven frame subscribers continue reading raw scrollbar positions.
 */
export function startScroll(): () => void {
  if (typeof window === "undefined") return () => {};

  if (activeCleanup) {
    activeCleanup();
  }

  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const initLenis = () => {
    if (!reducedQuery.matches && !lenisInstance) {
      lenisInstance = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.9,
      });
    }
  };

  initLenis();

  let rafId = 0;
  const loop = (time: number) => {
    lenisInstance?.raf(time);
    subscribers.forEach((fn) => fn(time));
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  const onMotionChange = () => {
    if (reducedQuery.matches) {
      lenisInstance?.destroy();
      lenisInstance = null;
    } else {
      initLenis();
    }
  };
  reducedQuery.addEventListener("change", onMotionChange);

  const stop = () => {
    cancelAnimationFrame(rafId);
    reducedQuery.removeEventListener("change", onMotionChange);
    lenisInstance?.destroy();
    lenisInstance = null;
    if (activeCleanup === stop) {
      activeCleanup = null;
    }
  };

  activeCleanup = stop;
  return stop;
}

/**
 * Subscribe a callback to the single global animation frame loop.
 */
export function onFrame(fn: FrameCallback): () => void {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

/**
 * Drive a sticky/pinned section directly via DOM styles without React re-renders.
 * Runs `render(p, rect, vh)` only while the section intersects the viewport and
 * progress actually changed.
 */
export function drive(
  section: HTMLElement | null,
  render: DriveCallback
): () => void {
  if (!section) return () => {};
  let last = -1;
  return onFrame(() => {
    const { p, rect, vh } = pinProgress(section);
    if (rect.bottom < 0 || rect.top > vh) return;
    if (last !== -1 && Math.abs(p - last) < 0.00005) return;
    last = p;
    render(p, rect, vh);
  });
}

/**
 * Smoothly scroll to a selector or Y offset via Lenis when active.
 */
export function scrollToTarget(hashOrY: string | number): void {
  if (typeof window === "undefined") return;
  const target =
    typeof hashOrY === "number"
      ? hashOrY
      : (document.querySelector(hashOrY) as HTMLElement | null);
  if (target == null) return;

  if (lenisInstance) {
    lenisInstance.scrollTo(target, { duration: 1.4 });
  } else if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "auto" });
  } else {
    target.scrollIntoView();
  }
}

/**
 * Measure an edge-to-edge display wordmark (`inline-block`, `white-space: nowrap`)
 * at a probe size and scale it cleanly to its container width without `vw` guesses.
 */
export function fitText(el: HTMLElement | null): () => void {
  if (!el || typeof window === "undefined") return () => {};
  const parent = el.parentElement;
  if (!parent) return () => {};

  const PROBE = 100;
  const fit = () => {
    el.style.fontSize = `${PROBE}px`;
    const cs = getComputedStyle(parent);
    const available =
      parent.clientWidth -
      parseFloat(cs.paddingLeft || "0") -
      parseFloat(cs.paddingRight || "0");
    const natural = el.offsetWidth;
    if (available > 0 && natural > 0) {
      el.style.fontSize = `${(PROBE * available) / natural}px`;
    }
  };

  fit();
  let cancelled = false;
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!cancelled) fit();
    });
  }

  const ro = new ResizeObserver(fit);
  ro.observe(parent);

  return () => {
    cancelled = true;
    ro.disconnect();
  };
}
