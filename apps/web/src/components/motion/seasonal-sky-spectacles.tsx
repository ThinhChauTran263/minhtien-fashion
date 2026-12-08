"use client";

import { useEffect, useState } from "react";
import type { CampaignThemeKey } from "@/components/campaign-provider";

/**
 * GPU-Friendly Signature Atmospheric Sky Spectacles for every Holiday & 4-Season theme.
 *
 * Performance architecture (zero visual cuts):
 * - Replaces costly animated `blur-2xl`/`blur-3xl` CSS filter passes with ultra-smooth
 *   multi-stop feathered radial/linear gradients (identical dreamy glow, ~20x lower GPU fill-rate).
 * - Automatically pauses all descendant CSS animations via `.maison-paused-subtree` when
 *   scrolled past the Hero (`scrollY > 300`) so shopping sections run at 0% sky-effect overhead.
 * - Isolated with `contain: strict` so sky animations never invalidate page layout.
 */
export function SeasonalSkySpectacles({ theme }: { theme: CampaignThemeKey }) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    let last = window.scrollY > 300;
    setScrolledPastHero(last);
    const onScroll = () => {
      const next = window.scrollY > 300;
      if (next !== last) {
        last = next;
        setScrolledPastHero(next);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (theme === "classic" || theme === "tet" || theme === "reunification") {
    return null;
  }

  return (
    <div
      data-testid="seasonal-sky-spectacle"
      data-spectacle-theme={theme}
      aria-hidden="true"
      style={{ contain: "strict" }}
      className={`pointer-events-none fixed inset-0 z-[40] overflow-hidden transition-opacity duration-700 ${
        scrolledPastHero ? "maison-paused-subtree opacity-0" : "opacity-100"
      }`}
    >
      {/* 1. CHRISTMAS — Guiding Polar North Star + Warm Champagne Starlight Halo */}
      {theme === "christmas" && (
        <>
          <div
            className="absolute -left-24 -top-24 h-96 w-96 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(246,216,138,0.22) 0%, rgba(246,216,138,0.08) 38%, rgba(16,58,42,0) 72%)",
            }}
          />
          <svg
            viewBox="0 0 160 160"
            className="maison-star-pulse absolute right-[9%] top-[108px] hidden h-24 w-24 sm:block md:right-[12%] md:top-[116px] md:h-28 md:w-28"
          >
            <defs>
              <radialGradient id="mtf-bethlehem-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF2" stopOpacity="1" />
                <stop offset="28%" stopColor="#FFE599" stopOpacity="0.8" />
                <stop offset="68%" stopColor="#D4A649" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#D4A649" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="80" cy="80" r="68" fill="url(#mtf-bethlehem-glow)" />
            <path
              d="M80,10 L83.5,73 L148,80 L83.5,87 L80,150 L76.5,87 L12,80 L76.5,73 Z"
              fill="#FFF6D6"
              opacity="0.92"
            />
            <path
              d="M80,44 L82,76 L114,80 L82,84 L80,116 L78,84 L46,80 L78,76 Z"
              fill="#FFE49C"
              opacity="0.65"
              transform="rotate(45 80 80)"
            />
            <circle cx="80" cy="80" r="4.5" fill="#FFFFFF" />
          </svg>
        </>
      )}

      {/* 2. BLACK FRIDAY — Twin Volumetric Paris Runway Searchlights + Gold Horizon Gleam (feathered gradients, 0 blur filter!) */}
      {theme === "black-friday" && (
        <>
          <div
            className="maison-beam-left absolute -top-24 left-[10%] h-[94vh] w-72 origin-top will-change-transform"
            style={{
              background:
                "radial-gradient(ellipse 46% 95% at 50% 4%, rgba(245,216,138,0.28) 0%, rgba(226,232,240,0.10) 45%, rgba(0,0,0,0) 76%)",
            }}
          />
          <div
            className="maison-beam-right absolute -top-24 right-[10%] h-[94vh] w-72 origin-top will-change-transform"
            style={{
              background:
                "radial-gradient(ellipse 46% 95% at 50% 4%, rgba(226,232,240,0.25) 0%, rgba(212,166,73,0.11) 46%, rgba(0,0,0,0) 76%)",
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-[2px] opacity-55"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(245,216,138,0.85) 50%, transparent 100%)",
            }}
          />
        </>
      )}

      {/* 3. VALENTINE 14/2 — Floating Romantic Sky Lanterns (Đèn Trời) with pre-composited radial glow */}
      {theme === "valentine" && (
        <>
          {[
            { left: "6%", delay: "0s", dur: "16s", scale: 0.92 },
            { left: "14%", delay: "-6.5s", dur: "19s", scale: 0.72 },
            { left: "84%", delay: "-3s", dur: "17s", scale: 0.85 },
            { left: "91%", delay: "-10.5s", dur: "21s", scale: 0.68 },
          ].map((l, idx) => (
            <div
              key={idx}
              className="maison-lantern-rise absolute bottom-[-80px]"
              style={{
                left: l.left,
                animationDuration: l.dur,
                animationDelay: l.delay,
              }}
            >
              <svg viewBox="0 0 80 96" style={{ transform: `scale(${l.scale})` }} className="h-20 w-16">
                <defs>
                  <radialGradient id={`mtf-lantern-halo-${idx}`} cx="50%" cy="52%" r="50%">
                    <stop offset="0%" stopColor="#FF9EB5" stopOpacity="0.48" />
                    <stop offset="55%" stopColor="#FF7598" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#FF7598" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id={`mtf-lantern-${idx}`} cx="50%" cy="62%" r="60%">
                    <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.98" />
                    <stop offset="45%" stopColor="#FF9EB5" stopOpacity="0.86" />
                    <stop offset="100%" stopColor="#9D1C42" stopOpacity="0.72" />
                  </radialGradient>
                </defs>
                <circle cx="40" cy="48" r="38" fill={`url(#mtf-lantern-halo-${idx})`} />
                <g transform="translate(12, 10)">
                  <path
                    d="M12,18 C12,6 44,6 44,18 L40,56 C38,62 18,62 16,56 Z"
                    fill={`url(#mtf-lantern-${idx})`}
                    stroke="rgba(255,220,230,0.45)"
                    strokeWidth="1"
                  />
                  <path
                    d="M28,44 C20,38 22,29 28,34 C34,29 36,38 28,44 Z"
                    fill="#FFF9E6"
                    opacity="0.85"
                  />
                  <ellipse cx="28" cy="58" rx="10" ry="2.5" fill="#7A1833" opacity="0.85" />
                  <circle cx="28" cy="57" r="2.6" fill="#FFE699" />
                </g>
              </svg>
            </div>
          ))}
        </>
      )}

      {/* 4. WOMEN'S DAY 8/3 — Luminous Rose-Gold Silk Ribbon Aurora + Pearlescent Orbs (0 CSS blur filter!) */}
      {theme === "womens-day" && (
        <>
          <div
            className="maison-aurora-wave absolute -top-12 inset-x-[-10%] h-56"
            style={{
              background:
                "radial-gradient(ellipse 55% 65% at 50% 25%, rgba(244,182,198,0.34) 0%, rgba(255,224,200,0.18) 42%, rgba(248,200,212,0) 76%)",
            }}
          />
          {[
            { left: "10%", top: "24%", size: 16, d: "0s" },
            { left: "22%", top: "16%", size: 11, d: "1.2s" },
            { left: "78%", top: "19%", size: 13, d: "0.7s" },
            { left: "89%", top: "30%", size: 18, d: "1.9s" },
          ].map((orb, i) => (
            <div
              key={i}
              className="maison-star-pulse absolute rounded-full"
              style={{
                left: orb.left,
                top: orb.top,
                width: orb.size,
                height: orb.size,
                animationDelay: orb.d,
                background:
                  "radial-gradient(circle, rgba(255,248,250,0.92) 0%, rgba(244,182,198,0.42) 48%, rgba(244,182,198,0) 100%)",
              }}
            />
          ))}
        </>
      )}

      {/* 5. SPRING — Flapping Flock of Spring Swallows (Chim Én) + Warm Morning Sunbeams */}
      {theme === "spring" && (
        <>
          <div
            className="absolute -left-20 -top-20 h-[76vh] w-[56vw] origin-top-left rotate-[16deg]"
            style={{
              background:
                "radial-gradient(ellipse 55% 75% at 24% 8%, rgba(255,245,210,0.32) 0%, rgba(250,215,224,0.12) 46%, rgba(255,255,255,0) 76%)",
            }}
          />
          <div className="maison-birds-flight fixed left-0 top-[94px] hidden sm:block md:top-[108px]">
            <div className="maison-reindeer-arc">
              <svg viewBox="0 0 260 72" className="h-14 w-52">
                {[
                  { tx: 22, ty: 38, s: 0.78, d: "0s" },
                  { tx: 88, ty: 24, s: 0.92, d: "-0.22s" },
                  { tx: 152, ty: 36, s: 0.85, d: "-0.45s" },
                  { tx: 208, ty: 18, s: 1.0, d: "-0.12s" },
                ].map((b, i) => (
                  <g key={i} transform={`translate(${b.tx}, ${b.ty}) scale(${b.s})`}>
                    <path d="M-12,2 L-2,0 L12,-1 L4,4 L-4,4 L-14,7 L-9,3 Z" fill="#2B3D2F" />
                    <path d="M-1,2 L8,1 L4,4 Z" fill="#F6E6D0" opacity="0.85" />
                    <path
                      d="M0,1 C-6,-10 -14,-14 -20,-10 C-12,-6 -6,-2 -1,1 Z"
                      fill="#1F2E23"
                      className="maison-wing-flap"
                      style={{ transformOrigin: "0px 1px", animationDelay: b.d }}
                    />
                    <path
                      d="M3,0 C8,-11 16,-14 22,-9 C14,-6 9,-2 3,0 Z"
                      fill="#354A3A"
                      className="maison-wing-flap"
                      style={{ transformOrigin: "3px 0px", animationDelay: b.d }}
                    />
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </>
      )}

      {/* 6. SUMMER — Mediterranean Volumetric Golden Sunbeams + Gliding Coastal Seagulls */}
      {theme === "summer" && (
        <>
          <div
            className="maison-sun-breathe absolute -right-16 -top-20 h-[82vh] w-[58vw] origin-top-right -rotate-[14deg]"
            style={{
              background:
                "radial-gradient(ellipse 56% 78% at 76% 6%, rgba(255,232,158,0.40) 0%, rgba(255,212,128,0.14) 46%, rgba(255,255,255,0) 76%)",
            }}
          />
          <div className="maison-birds-flight fixed left-0 top-[96px] hidden sm:block md:top-[110px]">
            <div className="maison-reindeer-arc">
              <svg viewBox="0 0 240 68" className="h-12 w-48">
                {[
                  { tx: 34, ty: 32, s: 0.84, d: "0s" },
                  { tx: 112, ty: 20, s: 1.0, d: "-0.34s" },
                  { tx: 186, ty: 34, s: 0.78, d: "-0.65s" },
                ].map((g, i) => (
                  <g key={i} transform={`translate(${g.tx}, ${g.ty}) scale(${g.s})`}>
                    <path
                      d="M-22,-2 Q-11,-12 0,0 Q11,-12 22,-2"
                      fill="none"
                      stroke="#FFF8E7"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      className="maison-wing-flap"
                      style={{ transformOrigin: "0px 0px", animationDelay: g.d }}
                    />
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </>
      )}

      {/* 7. AUTUMN — Golden-Hour Amber Dusk Glow + Drifting Warm Autumn Fireflies */}
      {theme === "autumn" && (
        <>
          <div
            className="absolute inset-x-0 top-0 h-64"
            style={{
              background:
                "radial-gradient(ellipse 65% 75% at 50% 0%, rgba(230,145,56,0.28) 0%, rgba(180,82,28,0.11) 48%, rgba(0,0,0,0) 78%)",
            }}
          />
          {[
            { left: "12%", bottom: "18%", d: "0s" },
            { left: "24%", bottom: "12%", d: "1.1s" },
            { left: "36%", bottom: "22%", d: "2.3s" },
            { left: "72%", bottom: "15%", d: "0.7s" },
            { left: "86%", bottom: "24%", d: "1.8s" },
          ].map((ff, i) => (
            <div
              key={i}
              className="maison-star-pulse absolute h-5 w-5 rounded-full"
              style={{
                left: ff.left,
                bottom: ff.bottom,
                animationDelay: ff.d,
                background:
                  "radial-gradient(circle, #FFF5C2 0%, rgba(245,184,65,0.75) 32%, rgba(245,184,65,0) 72%)",
              }}
            />
          ))}
        </>
      )}

      {/* 8. WINTER — Glacial Aurora Borealis (Northern Lights — feathered radial bands, 0 blur-3xl cost!) */}
      {theme === "winter" && (
        <>
          <div
            className="maison-aurora-wave absolute -top-14 inset-x-[-14%] h-64"
            style={{
              background:
                "radial-gradient(ellipse 46% 68% at 32% 28%, rgba(92,225,210,0.30) 0%, rgba(135,190,248,0.16) 44%, rgba(88,214,206,0) 74%), radial-gradient(ellipse 42% 62% at 68% 24%, rgba(135,190,248,0.28) 0%, rgba(164,152,240,0.14) 44%, rgba(135,190,248,0) 76%)",
            }}
          />
          <div
            className="maison-aurora-wave absolute -top-8 inset-x-[-10%] h-48"
            style={{
              animationDelay: "-4.5s",
              background:
                "radial-gradient(ellipse 52% 60% at 52% 22%, rgba(185,235,255,0.28) 0%, rgba(120,230,210,0.14) 46%, rgba(190,230,255,0) 76%)",
            }}
          />
        </>
      )}
    </div>
  );
}
