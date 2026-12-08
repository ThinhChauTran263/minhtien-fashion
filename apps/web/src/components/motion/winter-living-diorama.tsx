"use client";

import { useEffect, useState } from "react";
import type { CampaignThemeKey } from "@/components/campaign-provider";

const ACCUMULATION_DURATION_MS = 22000; // 22 seconds of gentle snow buildup -> roof fully white + snowman complete!

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function phaseProgress(p: number, start: number, end: number) {
  return clamp01((p - start) / (end - start));
}

/**
 * Living Winter & Christmas Snow Accumulation Diorama:
 * - As snowflakes fall continuously, a delicate snowbank rises along the bottom edge,
 * - A cozy timber Alpine Chalet (with glowing fireplace window & rising chimney smoke)
 *   gradually accumulates a thick plush blanket of white snow & crystal icicles across its roof,
 * - Right beside the chalet, fallen snow progressively builds a complete Snowman:
 *   base mound -> torso & coal buttons -> head -> scarf & carrot nose -> twig arms & velvet top hat!
 */
export function WinterLivingDiorama({ theme }: { theme: CampaignThemeKey }) {
  const [progress, setProgress] = useState(0.08);
  const isChristmas = theme === "christmas";

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      new URLSearchParams(window.location.search).get("snow") === "1"
    ) {
      setProgress(1);
      return;
    }

    let visibleElapsed = 0;
    let lastTs = performance.now();
    let rafId = 0;
    let lastEmit = 0;

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      visibleElapsed += Math.min(now - lastTs, 150);
      lastTs = now;
      const next = clamp01(0.06 + (visibleElapsed / ACCUMULATION_DURATION_MS) * 0.94);
      // Throttle React state updates to ~12fps while SVG interpolates cleanly
      if (now - lastEmit > 82 || next >= 1) {
        lastEmit = now;
        setProgress(next);
      }
      if (next < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId && visibleElapsed < ACCUMULATION_DURATION_MS) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [theme]);

  // Progressive snow accumulation stages
  const groundDrift = phaseProgress(progress, 0.02, 0.85);
  const roofSnow = phaseProgress(progress, 0.06, 0.88);
  const icicles = phaseProgress(progress, 0.55, 0.95);

  const baseBall = phaseProgress(progress, 0.14, 0.4);
  const torsoBall = phaseProgress(progress, 0.36, 0.6);
  const headBall = phaseProgress(progress, 0.56, 0.76);
  const faceAndScarf = phaseProgress(progress, 0.72, 0.88);
  const hatAndArms = phaseProgress(progress, 0.84, 1.0);

  return (
    <>
      {/* 1. Full-width soft accumulating snowbank hugging the bottom viewport edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[41] overflow-hidden"
        style={{ height: `${Math.round(8 + groundDrift * 16)}px` }}
      >
        <svg
          viewBox="0 0 1440 36"
          preserveAspectRatio="none"
          className="h-full w-full transition-opacity duration-700"
          style={{ opacity: 0.28 + groundDrift * 0.58 }}
        >
          <defs>
            <linearGradient id="mtf-snowbank-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#E6F0FA" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#CBDCEE" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <path
            d="M0,26 Q180,8 360,20 T720,16 T1080,22 T1440,14 L1440,36 L0,36 Z"
            fill="url(#mtf-snowbank-grad)"
          />
        </svg>
      </div>

      {/* 2. Cozy Alpine Timber Chalet + Gradually Forming Snowman (bottom-center-right, zero overlap with HUD buttons) */}
      <div
        aria-hidden="true"
        data-testid="winter-living-diorama"
        data-snow-progress={progress.toFixed(2)}
        style={{ contain: "layout style paint" }}
        className="pointer-events-none fixed bottom-0 right-[240px] z-[42] hidden select-none lg:block xl:right-[285px]"
      >
        <svg
          viewBox="0 0 248 136"
          className="h-[116px] w-[212px] xl:h-[126px] xl:w-[232px]"
        >
          <defs>
            {/* Wood & Roof Gradients */}
            <linearGradient id="mtf-chalet-wall" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4A3224" />
              <stop offset="100%" stopColor="#2B1C14" />
            </linearGradient>
            <linearGradient id="mtf-chalet-roof" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3B2922" />
              <stop offset="100%" stopColor="#1F1512" />
            </linearGradient>
            <radialGradient id="mtf-window-glow" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#FFF4BE" />
              <stop offset="55%" stopColor="#F4B64A" />
              <stop offset="100%" stopColor="#C9731C" />
            </radialGradient>
            <radialGradient id="mtf-window-halo" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="rgba(255, 206, 102, 0.45)" />
              <stop offset="100%" stopColor="rgba(255, 206, 102, 0)" />
            </radialGradient>
            {/* Plush 3D Snow Gradient */}
            <radialGradient id="mtf-snow-3d" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="72%" stopColor="#E6F1FA" />
              <stop offset="100%" stopColor="#B8CEE2" />
            </radialGradient>
            <linearGradient id="mtf-roof-snow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="78%" stopColor="#EAF3FC" />
              <stop offset="100%" stopColor="#C4D8EB" />
            </linearGradient>
            {/* Smooth clipping rectangle that expands down the chalet roof as snow accumulates! */}
            <clipPath id="mtf-roof-snow-clip">
              <rect x="14" y="20" width="128" height={Math.max(2, roofSnow * 62)} />
            </clipPath>
          </defs>

          {/* Soft snow mound beneath house & snowman */}
          <path
            d={`M4,136 Q66,${126 - groundDrift * 11} 126,${128 - groundDrift * 8} T244,${126 - groundDrift * 10} L244,136 Z`}
            fill="url(#mtf-snow-3d)"
            opacity={0.75 + groundDrift * 0.25}
          />

          {/* ==================== COZY ALPINE TIMBER CHALET (LEFT) ==================== */}
          <g transform="translate(8, 6)">
            {/* Gentle rising chimney smoke curls */}
            <g opacity={0.55}>
              <circle cx="98" cy="24" r="4" fill="#E8F1FA" className="maison-smoke-rise" />
              <circle
                cx="103"
                cy="16"
                r="5.5"
                fill="#E8F1FA"
                className="maison-smoke-rise"
                style={{ animationDelay: "1.1s" }}
              />
              <circle
                cx="99"
                cy="10"
                r="3.5"
                fill="#E8F1FA"
                className="maison-smoke-rise"
                style={{ animationDelay: "2.2s" }}
              />
            </g>

            {/* Stone Chimney */}
            <rect x="90" y="28" width="14" height="28" rx="1.5" fill="#5A4B45" stroke="#2D221E" strokeWidth="1" />
            {/* Accumulating Snow Cap on Chimney */}
            <path
              d="M88,29 Q97,23 106,29 Q106,33 97,33 Q88,33 88,29 Z"
              fill="#FFFFFF"
              opacity={roofSnow}
              transform={`translate(0, ${(1 - roofSnow) * 3})`}
            />

            {/* Chalet Timber Main Body */}
            <rect x="28" y="64" width="84" height="58" rx="1.5" fill="url(#mtf-chalet-wall)" stroke="#1E130D" strokeWidth="1" />
            {/* Subtle horizontal timber log grooves */}
            <path
              d="M29,76 L111,76 M29,88 L111,88 M29,100 L111,100 M29,112 L111,112"
              stroke="rgba(18,10,6,0.35)"
              strokeWidth="0.9"
            />
            {/* Gable front triangle */}
            <polygon points="28,64 70,30 112,64" fill="#3E281C" />

            {/* Warm Glowing Fireplace Halo & Mullioned Windows */}
            <circle cx="54" cy="92" r="24" fill="url(#mtf-window-halo)" />
            <rect x="43" y="81" width="22" height="22" rx="1.5" fill="url(#mtf-window-glow)" stroke="#23160E" strokeWidth="1.6" />
            <line x1="54" y1="81" x2="54" y2="103" stroke="#23160E" strokeWidth="1.4" />
            <line x1="43" y1="92" x2="65" y2="92" stroke="#23160E" strokeWidth="1.4" />
            {/* Snow sill accumulating on window ledge */}
            <rect x="41" y="102" width="26" height={2 + roofSnow * 3.5} rx="2" fill="#FFFFFF" opacity={roofSnow} />

            {/* Warm Attic Circular Window */}
            <circle cx="70" cy="52" r="7" fill="url(#mtf-window-glow)" stroke="#23160E" strokeWidth="1.4" />
            <line x1="70" y1="45" x2="70" y2="59" stroke="#23160E" strokeWidth="1" />
            <line x1="63" y1="52" x2="77" y2="52" stroke="#23160E" strokeWidth="1" />

            {/* Cozy Timber Door with Tiny Wreath (Christmas) or Brass Knob */}
            <rect x="78" y="88" width="20" height="34" rx="2" fill="#2A1910" stroke="#5E402D" strokeWidth="1.2" />
            {isChristmas ? (
              <g transform="translate(88, 100)">
                <circle r="4.5" fill="none" stroke="#1E6B47" strokeWidth="2.4" />
                <circle cx="0" cy="-4.5" r="1.5" fill="#DC2626" />
              </g>
            ) : (
              <circle cx="94" cy="105" r="1.4" fill="#E8C56C" />
            )}

            {/* Steep Dark Timber A-Frame Roof (base dark wood underneath snow) */}
            <path
              d="M16,69 L70,22 L124,69 L117,74 L70,33 L23,74 Z"
              fill="url(#mtf-chalet-roof)"
              stroke="#140D0A"
              strokeWidth="1"
            />

            {/* PROGRESSIVE SNOW BLANKET COVERING THE ROOF AS SNOW FALLS! */}
            <g clipPath="url(#mtf-roof-snow-clip)">
              <path
                d="M13,68 L70,19 L127,68 C126,75 118,77 112,72 L70,35 L28,72 C22,77 14,75 13,68 Z"
                fill="url(#mtf-roof-snow)"
                opacity={0.25 + roofSnow * 0.75}
              />
              {/* Soft snow pillow thickness along the crest & eaves */}
              <path
                d="M17,66 Q38,44 70,22 Q102,44 123,66 Q116,71 108,64 Q88,46 70,30 Q52,46 32,64 Q24,71 17,66 Z"
                fill="#FFFFFF"
                opacity={roofSnow * 0.92}
              />
            </g>

            {/* Delicate Glistening Icicles hanging once roof snow gets thick */}
            <g opacity={icicles * 0.85} fill="#DCEEFB">
              <polygon points="22,73 25,73 23.5,82" />
              <polygon points="31,70 33.5,70 32.2,77" />
              <polygon points="107,70 109.5,70 108.2,78" />
              <polygon points="116,73 119,73 117.5,83" />
            </g>

            {/* Miniature Snow-Dusted Pine beside Chalet */}
            <g transform="translate(10, 72)">
              <polygon points="8,0 -4,24 20,24" fill="#183A2B" />
              <polygon points="8,14 -7,42 23,42" fill="#132E22" />
              <path
                d="M8,0 L2,10 Q8,13 14,10 Z M8,14 L0,26 Q8,30 16,26 Z"
                fill="#FFFFFF"
                opacity={roofSnow * 0.88}
              />
            </g>
          </g>

          {/* ==================== GRADUALLY FORMING SNOWMAN (RIGHT) ==================== */}
          <g transform="translate(182, 124)">
            <g className={hatAndArms > 0.95 ? "maison-gentle-sway" : undefined} style={{ transformOrigin: "0px 0px" }}>
              {/* Stage 1: Base Snowball rising steadily from the snowdrift */}
              {baseBall > 0.01 && (
                <g
                  transform={`translate(0, ${(1 - baseBall) * 14}) scale(${0.35 + baseBall * 0.65})`}
                  opacity={baseBall}
                >
                  <circle cx="0" cy="-17" r="20" fill="url(#mtf-snow-3d)" />
                </g>
              )}

              {/* Stage 2: Middle Torso Snowball + Coal Buttons */}
              {torsoBall > 0.01 && (
                <g
                  transform={`translate(0, ${(1 - torsoBall) * 12}) scale(${0.3 + torsoBall * 0.7})`}
                  opacity={torsoBall}
                >
                  <circle cx="0" cy="-42" r="14.5" fill="url(#mtf-snow-3d)" />
                  <circle cx="0" cy="-46" r="1.7" fill="#1A2028" opacity={torsoBall} />
                  <circle cx="0" cy="-40" r="1.7" fill="#1A2028" opacity={torsoBall} />
                  <circle cx="0" cy="-34" r="1.7" fill="#1A2028" opacity={torsoBall} />
                </g>
              )}

              {/* Stage 5a: Twig Arms (+ glowing mini lantern on Christmas!) */}
              {hatAndArms > 0.01 && (
                <g opacity={hatAndArms} transform={`scale(${0.6 + hatAndArms * 0.4})`}>
                  <path
                    d="M-13,-44 L-28,-54 M-23,-50 L-26,-57"
                    stroke="#5C3822"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13,-44 L28,-52 M22,-49 L27,-56"
                    stroke="#5C3822"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  {isChristmas && (
                    <g transform="translate(28, -51)">
                      <circle cx="0" cy="8" r="9" fill="rgba(255,214,102,0.35)" />
                      <rect x="-3.5" y="3" width="7" height="9" rx="1" fill="#FFD966" stroke="#8C5F14" strokeWidth="1" />
                    </g>
                  )}
                </g>
              )}

              {/* Stage 3: Head Snowball */}
              {headBall > 0.01 && (
                <g
                  transform={`translate(0, ${(1 - headBall) * 10}) scale(${0.35 + headBall * 0.65})`}
                  opacity={headBall}
                >
                  <circle cx="0" cy="-63" r="11" fill="url(#mtf-snow-3d)" />
                </g>
              )}

              {/* Stage 4: Cozy Knit Scarf + Glossy Eyes + Rosy Cheeks + Carrot Nose + Smile */}
              {faceAndScarf > 0.01 && (
                <g opacity={faceAndScarf}>
                  {/* Crimson & Champagne Scarf */}
                  <path d="M-11,-54 Q0,-49 11,-54 Q10,-49 0,-47 Q-10,-49 -11,-54 Z" fill="#B91C2E" />
                  <path d="M4,-51 L9,-35 L3,-33 L0,-49 Z" fill="#991423" />
                  <line x1="3" y1="-37" x2="8" y2="-38" stroke="#F4D78B" strokeWidth="1.4" />
                  {/* Eyes & Rosy Cheeks */}
                  <circle cx="-3.8" cy="-65" r="1.4" fill="#181C22" />
                  <circle cx="3.8" cy="-65" r="1.4" fill="#181C22" />
                  <ellipse cx="-6.5" cy="-62" rx="1.8" ry="1.1" fill="#F28482" opacity="0.55" />
                  <ellipse cx="6.5" cy="-62" rx="1.8" ry="1.1" fill="#F28482" opacity="0.55" />
                  {/* Carrot Nose */}
                  <polygon points="0,-63 10,-60.8 0,-59.8" fill="#F27A24" />
                  {/* Smile */}
                  <path d="M-3.8,-58.5 Q0,-55.8 3.8,-58.5" fill="none" stroke="#181C22" strokeWidth="1.2" strokeLinecap="round" />
                </g>
              )}

              {/* Stage 5b: Velvet Top Hat with Holly & Fresh Snow Dusting dropping gently into place */}
              {hatAndArms > 0.01 && (
                <g
                  opacity={hatAndArms}
                  transform={`translate(0, ${(1 - hatAndArms) * -14})`}
                >
                  <rect x="-13" y="-73" width="26" height="3.2" rx="1.6" fill="#161C24" />
                  <rect x="-8.5" y="-87" width="17" height="15" rx="1.5" fill="#161C24" />
                  <rect x="-8.5" y="-76.5" width="17" height="3.2" fill="#B91C2E" />
                  {/* Snow dusting on top of hat */}
                  <path d="M-8,-87 Q0,-90 8,-87 Q8,-84.5 0,-85 Q-8,-84.5 -8,-87 Z" fill="#FFFFFF" />
                  <circle cx="4.5" cy="-75" r="1.5" fill="#EF4444" />
                  <circle cx="7" cy="-75.5" r="1.3" fill="#2A9D8F" />
                </g>
              )}
            </g>
          </g>
        </svg>
      </div>
    </>
  );
}
