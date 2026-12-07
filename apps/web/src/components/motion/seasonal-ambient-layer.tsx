"use client";

import { useEffect, useState } from "react";
import { useCampaign } from "@/components/campaign-provider";

interface ParticleSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationS: number;
  delayS: number;
  swayPx: number;
  opacity: number;
}

// Deterministic, ultra-restrained luxury particle choreography (<= 14 GPU particles)
const PARTICLES: ParticleSpec[] = [
  { id: 1, leftPct: 6, sizePx: 5, durationS: 17, delayS: 0, swayPx: 26, opacity: 0.34 },
  { id: 2, leftPct: 14, sizePx: 4, durationS: 21, delayS: -5, swayPx: -22, opacity: 0.28 },
  { id: 3, leftPct: 23, sizePx: 6, durationS: 19, delayS: -11, swayPx: 30, opacity: 0.32 },
  { id: 4, leftPct: 33, sizePx: 4, durationS: 23, delayS: -3, swayPx: -18, opacity: 0.26 },
  { id: 5, leftPct: 44, sizePx: 5, durationS: 18, delayS: -9, swayPx: 24, opacity: 0.34 },
  { id: 6, leftPct: 54, sizePx: 4, durationS: 22, delayS: -14, swayPx: -26, opacity: 0.25 },
  { id: 7, leftPct: 65, sizePx: 6, durationS: 20, delayS: -6, swayPx: 20, opacity: 0.32 },
  { id: 8, leftPct: 75, sizePx: 4, durationS: 24, delayS: -16, swayPx: -20, opacity: 0.28 },
  { id: 9, leftPct: 84, sizePx: 5, durationS: 19, delayS: -2, swayPx: 28, opacity: 0.3 },
  { id: 10, leftPct: 92, sizePx: 4, durationS: 21, delayS: -8, swayPx: -24, opacity: 0.28 },
  { id: 11, leftPct: 38, sizePx: 3.5, durationS: 25, delayS: -13, swayPx: 18, opacity: 0.22 },
  { id: 12, leftPct: 70, sizePx: 3.5, durationS: 23, delayS: -18, swayPx: -16, opacity: 0.24 },
];

export function SeasonalAmbientLayer() {
  const campaign = useCampaign();
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (reduced || !campaign.ambientEffect || campaign.ambientEffect === "none") {
    return null;
  }

  if (campaign.ambientEffect === "shimmer-noir") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2px] bg-gradient-to-r from-transparent via-bronze/75 to-transparent"
      />
    );
  }

  const isPetals = campaign.ambientEffect === "petals-gold";
  const isHearts = campaign.ambientEffect === "hearts-silk";

  return (
    <div
      aria-hidden="true"
      data-testid="seasonal-ambient"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 will-change-transform"
          style={
            {
              left: `${p.leftPct}%`,
              width: isPetals ? `${p.sizePx * 1.65}px` : `${p.sizePx}px`,
              height: isPetals ? `${p.sizePx * 0.95}px` : `${p.sizePx}px`,
              borderRadius: isPetals
                ? "70% 15% 70% 15%"
                : isHearts
                  ? "50% 50% 50% 0%"
                  : "9999px",
              background: isPetals
                ? "radial-gradient(circle at 30% 30%, rgb(var(--rgb-accent-bright)), rgb(var(--rgb-accent)))"
                : "rgb(var(--rgb-accent-bright))",
              boxShadow: "0 0 6px rgba(var(--rgb-accent-bright) / 0.35)",
              animation: `maisonAmbientDrift ${p.durationS}s linear ${p.delayS}s infinite`,
              "--p-sway": `${p.swayPx}px`,
              "--p-opacity": String(p.opacity),
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
