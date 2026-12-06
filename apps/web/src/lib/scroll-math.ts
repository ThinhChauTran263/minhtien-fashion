export const clamp = (v: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

/** Where `v` sits between `a` and `b`, clamped to 0–1. */
export const range = (v: number, a: number, b: number): number => {
  const span = b - a;
  if (span === 0) return v >= b ? 1 : 0;
  return clamp((v - a) / span);
};

export const smoothstep = (t: number): number => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

export const easeOutCubic = (t: number): number => 1 - (1 - clamp(t)) ** 3;

export interface PinMetrics {
  p: number;
  rect: DOMRect;
  vh: number;
}

/**
 * Progress through a tall section whose child is `position: sticky`.
 * 0 when the section's top meets the viewport top; 1 when the pinned child unpins.
 */
export function pinProgress(el: HTMLElement): PinMetrics {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  return {
    p: clamp(-rect.top / Math.max(1, rect.height - vh)),
    rect,
    vh,
  };
}
