"use client";

import type { CampaignThemeKey } from "@/components/campaign-provider";

/**
 * Artisan High-Craft Illustrated SVG Scenography for Minh Tiến Fashion Holidays & 4 Seasons.
 * Uses multi-stop radial/linear gradients, highlights & fine botanical/festive craftsmanship
 * so Christmas, Tết, Valentine, 8/3, Black Friday and all 4 Seasons carry unmistakable soul.
 */

/** Draped glowing Christmas fairy lights spanning across the top header edge */
export function ChristmasFairyLights() {
  const bulbs = [
    { x: 55, y: 18, c: "#FFD97D", d: "0s" },
    { x: 145, y: 27, c: "#E63946", d: "0.4s" },
    { x: 245, y: 20, c: "#FFF3C4", d: "0.8s" },
    { x: 350, y: 28, c: "#2A9D8F", d: "1.2s" },
    { x: 455, y: 19, c: "#FFD97D", d: "0.3s" },
    { x: 560, y: 26, c: "#E63946", d: "0.9s" },
    { x: 665, y: 18, c: "#FFF3C4", d: "1.5s" },
    { x: 770, y: 27, c: "#FFD97D", d: "0.6s" },
    { x: 875, y: 19, c: "#2A9D8F", d: "1.1s" },
    { x: 980, y: 27, c: "#E63946", d: "0.2s" },
    { x: 1085, y: 18, c: "#FFF3C4", d: "0.7s" },
    { x: 1190, y: 26, c: "#FFD97D", d: "1.3s" },
    { x: 1295, y: 19, c: "#E63946", d: "0.5s" },
    { x: 1385, y: 24, c: "#FFD97D", d: "1.0s" },
  ];

  return (
    <svg
      viewBox="0 0 1440 46"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none h-9 w-full sm:h-11"
    >
      <defs>
        <radialGradient id="mtf-bulb-halo-gold" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE599" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#FFD97D" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFD97D" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mtf-bulb-halo-red" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF6B77" stopOpacity="0.6" />
          <stop offset="55%" stopColor="#E63946" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#E63946" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mtf-bulb-halo-teal" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#64DFDF" stopOpacity="0.58" />
          <stop offset="55%" stopColor="#2A9D8F" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#2A9D8F" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Draped evergreen-gold garland wire */}
      <path
        d="M0,8 Q145,32 290,12 T580,14 T870,12 T1160,14 T1440,10"
        fill="none"
        stroke="rgba(34, 72, 54, 0.72)"
        strokeWidth="2.2"
      />
      <path
        d="M0,10 Q145,34 290,14 T580,16 T870,14 T1160,16 T1440,12"
        fill="none"
        stroke="rgba(214, 177, 94, 0.55)"
        strokeWidth="0.9"
      />
      {bulbs.map((b, i) => {
        const haloId =
          b.c === "#E63946"
            ? "url(#mtf-bulb-halo-red)"
            : b.c === "#2A9D8F"
              ? "url(#mtf-bulb-halo-teal)"
              : "url(#mtf-bulb-halo-gold)";
        return (
          <g
            key={i}
            className="maison-bulb-twinkle"
            style={{ animationDelay: b.d, transformOrigin: `${b.x}px ${b.y + 3}px` }}
          >
            {/* Pre-composited radial glow halo (replaces expensive feGaussianBlur filter!) */}
            <circle cx={b.x} cy={b.y + 3} r="13" fill={haloId} />
            <rect x={b.x - 2} y={b.y - 5} width="4" height="4" rx="1" fill="#3B4D42" />
            <ellipse cx={b.x} cy={b.y + 3} rx="4.6" ry="6.2" fill={b.c} opacity="0.95" />
            <ellipse cx={b.x - 1.3} cy={b.y + 1.2} rx="1.4" ry="2.2" fill="#FFFFFF" opacity="0.72" />
          </g>
        );
      })}
    </svg>
  );
}

/** Lush snow-dusted Pine Garland + Red/Gold Baubles + Striped Candy Cane framing top corners */
export function ChristmasCornerGarland({ side }: { side: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 260 220"
      aria-hidden="true"
      className={`pointer-events-none h-32 w-40 sm:h-44 sm:w-56 md:h-52 md:w-64 ${
        side === "right" ? "-scale-x-100" : ""
      }`}
    >
      <defs>
        <linearGradient id="mtf-pine-dark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#143A2A" />
          <stop offset="55%" stopColor="#1F563E" />
          <stop offset="100%" stopColor="#0E2A1E" />
        </linearGradient>
        <radialGradient id="mtf-bauble-red" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FF758F" />
          <stop offset="45%" stopColor="#C1121F" />
          <stop offset="100%" stopColor="#5C060E" />
        </radialGradient>
        <radialGradient id="mtf-bauble-gold" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF3C4" />
          <stop offset="50%" stopColor="#D4A649" />
          <stop offset="100%" stopColor="#7C5613" />
        </radialGradient>
        <pattern
          id="mtf-candy-stripes"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(40)"
        >
          <rect width="10" height="10" fill="#FFFDF9" />
          <rect width="4.5" height="10" fill="#C9182B" />
        </pattern>
      </defs>

      {/* Pine boughs */}
      <g filter="drop-shadow(0 6px 10px rgba(0,0,0,0.22))">
        <path d="M-8,-6 C55,6 135,14 225,8 C175,38 110,48 38,52 Z" fill="url(#mtf-pine-dark)" />
        <path d="M-6,12 C34,54 44,118 28,186 C12,135 -4,88 -8,28 Z" fill="url(#mtf-pine-dark)" />
        <path d="M8,6 C68,36 122,52 178,46 C125,68 78,74 26,64 Z" fill="#1C4E38" opacity="0.95" />
        <path d="M12,20 C42,68 58,112 52,158 C34,122 18,86 6,38 Z" fill="#235E44" opacity="0.92" />
        {/* Delicate pine needles & snow dusting */}
        <path
          d="M18,14 L46,28 M42,10 L76,26 M78,12 L116,24 M118,12 L158,22 M156,12 L195,18 M14,52 L34,82 M18,88 L36,122 M20,126 L32,156"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      {/* Striped Candy Cane (Kẹo gậy Noel) tucked in the bough */}
      <g transform="translate(88, 36) rotate(24)" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.25))">
        <path
          d="M18,76 L18,22 C18,6 42,6 42,22 C42,29 36,32 32,28"
          fill="none"
          stroke="url(#mtf-candy-stripes)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M16,74 L16,22 C16,9 39,9 39,21"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* Hanging Crimson & Champagne Gold Baubles */}
      <g className="maison-gentle-sway" style={{ transformOrigin: "152px 24px" }}>
        <line x1="152" y1="22" x2="152" y2="62" stroke="#D8B362" strokeWidth="1.5" />
        <rect x="147" y="59" width="10" height="6" rx="1.5" fill="#D4A649" />
        <circle cx="152" cy="82" r="19" fill="url(#mtf-bauble-red)" filter="drop-shadow(0 6px 8px rgba(0,0,0,0.28))" />
        <ellipse cx="145" cy="75" rx="4.5" ry="6.5" fill="#FFFFFF" opacity="0.32" transform="rotate(-20 145 75)" />
        {/* Delicate gold star motif on bauble */}
        <path d="M152,74 L154,80 L160,82 L154,84 L152,90 L150,84 L144,82 L150,80 Z" fill="#FFE6A3" opacity="0.88" />
      </g>

      <g className="maison-gentle-sway" style={{ transformOrigin: "54px 58px", animationDelay: "0.7s" }}>
        <line x1="54" y1="54" x2="54" y2="96" stroke="#D8B362" strokeWidth="1.5" />
        <rect x="50" y="93" width="8" height="5" rx="1.2" fill="#B88E38" />
        <circle cx="54" cy="112" r="15" fill="url(#mtf-bauble-gold)" filter="drop-shadow(0 5px 8px rgba(0,0,0,0.24))" />
        <ellipse cx="48" cy="106" rx="3.5" ry="5" fill="#FFFFFF" opacity="0.45" transform="rotate(-20 48 106)" />
      </g>

      {/* Holly berries & crimson velvet ribbon bow */}
      <g transform="translate(26, 26)">
        <path d="M0,0 C-18,-10 -22,12 -4,12 Z" fill="#B91C2E" />
        <path d="M0,0 C18,-10 22,12 4,12 Z" fill="#C9182B" />
        <circle cx="0" cy="4" r="5" fill="#9A0F1F" />
        <circle cx="14" cy="16" r="4" fill="#DC2626" />
        <circle cx="22" cy="19" r="3.6" fill="#B91C1C" />
        <circle cx="16" cy="24" r="3.4" fill="#EF4444" />
      </g>
    </svg>
  );
}

/** Articulated Galloping Reindeer & Santa Sleigh SVG — real 4-leg stride, bounding torso pitch, nodding antlers & stardust wake */
export function GallopingReindeerSleighSvg({ className = "h-14 w-64 md:h-16 md:w-80" }: { className?: string }) {
  const reindeerTeam = [
    { tx: 146, ty: 24, s: 0.9, delay: "-0.38s", isLead: false },
    { tx: 218, ty: 17, s: 0.95, delay: "-0.19s", isLead: false },
    { tx: 292, ty: 10, s: 1.02, delay: "0s", isLead: true },
  ];

  return (
    <svg
      viewBox="0 0 375 88"
      aria-hidden="true"
      className={`${className} overflow-visible drop-shadow-[0_4px_12px_rgba(202,158,64,0.52)]`}
    >
      <defs>
        <linearGradient id="mtf-sleigh-gold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8F671E" />
          <stop offset="45%" stopColor="#F5DA92" />
          <stop offset="82%" stopColor="#D6A848" />
          <stop offset="100%" stopColor="#9E7324" />
        </linearGradient>
        <linearGradient id="mtf-sleigh-gold-deep" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7C5618" />
          <stop offset="60%" stopColor="#C49535" />
          <stop offset="100%" stopColor="#6D4B14" />
        </linearGradient>
        <radialGradient id="mtf-rudolph-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF3B4E" stopOpacity="1" />
          <stop offset="45%" stopColor="#FF5A67" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FF3B4E" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sparkling stardust wake drifting behind runners */}
      <g className="maison-stardust-wake">
        {[
          { cx: -28, cy: 64, r: 1.4, d: "0s" },
          { cx: -14, cy: 56, r: 2.0, d: "0.25s" },
          { cx: 2, cy: 66, r: 1.6, d: "0.5s" },
          { cx: -22, cy: 48, r: 1.2, d: "0.75s" },
          { cx: 12, cy: 52, r: 1.9, d: "0.15s" },
          { cx: 118, cy: 36, r: 1.5, d: "0.4s" },
          { cx: 194, cy: 52, r: 1.6, d: "0.65s" },
          { cx: 266, cy: 20, r: 1.5, d: "0.3s" },
        ].map((sp, i) => (
          <g key={i} className="maison-sparkle-drift" style={{ animationDelay: sp.d }}>
            <circle cx={sp.cx} cy={sp.cy} r={sp.r} fill="#FFF5CC" />
            <path
              d={`M${sp.cx},${sp.cy - sp.r * 2.2} L${sp.cx},${sp.cy + sp.r * 2.2} M${sp.cx - sp.r * 2.2},${sp.cy} L${sp.cx + sp.r * 2.2},${sp.cy}`}
              stroke="#FFE49C"
              strokeWidth="0.65"
              opacity="0.85"
            />
          </g>
        ))}
      </g>

      {/* Dynamic undulating golden reins from Santa's hands across all 3 reindeer */}
      <path
        d="M84,42 Q126,51 174,38 Q212,30 248,32 Q288,33 324,26"
        fill="none"
        stroke="#F6DF9F"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.9"
        className="maison-reins-wave"
      />
      <path
        d="M84,44 Q128,55 174,41 Q216,33 248,35 Q288,36 324,29"
        fill="none"
        stroke="#C89B3C"
        strokeWidth="0.75"
        opacity="0.65"
        className="maison-reins-wave"
      />

      {/* Santa & Ornate Golden Sleigh with gentle buoyant suspension rock */}
      <g className="maison-sleigh-rock" style={{ transformOrigin: "62px 54px" }}>
        {/* Curved ornate sleigh runners + support struts */}
        <path
          d="M16,69 C32,72 86,71 104,63 C111,59 114,51 108,49 C104,48 100,53 96,58 C82,63 36,64 20,62 Z"
          fill="url(#mtf-sleigh-gold)"
        />
        <path d="M36,60 L34,66 M78,59 L80,65" stroke="#C89B3C" strokeWidth="2.2" strokeLinecap="round" />
        {/* Sleigh body */}
        <path
          d="M24,61 C21,45 27,34 37,34 C47,34 50,47 63,47 C77,47 88,38 99,42 C97,53 90,61 81,61 Z"
          fill="url(#mtf-sleigh-gold)"
        />
        <path
          d="M28,56 C46,57 74,56 91,51"
          fill="none"
          stroke="#FFF3C4"
          strokeWidth="1"
          opacity="0.6"
        />
        {/* Overflowing Velvet Gift Sack */}
        <ellipse cx="43" cy="34" rx="12" ry="9.5" fill="url(#mtf-sleigh-gold-deep)" />
        <path d="M37,25 L49,25 L45,21 Z" fill="#C89B3C" />
        {/* Fluttering scarf behind Santa */}
        <path
          d="M58,34 C48,33 41,37 33,34 C40,39 48,40 57,38 Z"
          fill="#C9182B"
          className="maison-scarf-wave"
          style={{ transformOrigin: "58px 36px" }}
        />
        {/* Santa silhouette holding reins */}
        <path d="M56,46 C57,35 71,34 75,45 Z" fill="url(#mtf-sleigh-gold)" />
        <path d="M72,39 L84,42" stroke="#F4D78B" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="65" cy="29" r="5.6" fill="url(#mtf-sleigh-gold)" />
        {/* Santa hat & pom-pom */}
        <path d="M58,26 C60,17 70,16 76,22 L69,24 Z" fill="#C9182B" />
        <circle cx="76" cy="22" r="2.2" fill="#FFFDF5" />
      </g>

      {/* 3 Independently Articulated Galloping Reindeer (staggered stride phases!) */}
      {reindeerTeam.map((r, idx) => (
        <g key={idx} transform={`translate(${r.tx}, ${r.ty}) scale(${r.s})`}>
          <g
            className="maison-reindeer-gallop"
            style={{ transformOrigin: "26px 30px", animationDelay: r.delay }}
          >
            {/* FAR HIND LEG (darker shade for 3D depth, offset stride) */}
            <g
              className="maison-leg-hind"
              style={{
                transformOrigin: "15px 30px",
                animationDelay: `calc(${r.delay} - 0.1s)`,
              }}
            >
              <path
                d="M15,30 L10,39 L3,46"
                fill="none"
                stroke="url(#mtf-sleigh-gold-deep)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* FAR FRONT LEG (darker shade for 3D depth, offset stride) */}
            <g
              className="maison-leg-front"
              style={{
                transformOrigin: "37px 29px",
                animationDelay: `calc(${r.delay} - 0.11s)`,
              }}
            >
              <path
                d="M37,29 L45,35 L52,32"
                fill="none"
                stroke="url(#mtf-sleigh-gold-deep)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* SCULPTED REINDEER TORSO & CHEST + JAUNTY TAIL */}
            <path
              d="M9,27 C13,22 22,22 31,24 C36,24 41,22 44,26 C44,32 37,35 28,35 C19,35 12,34 9,31 Z"
              fill="url(#mtf-sleigh-gold)"
            />
            {/* Short white-gold deer tail */}
            <path d="M9,27 C5,24 4,22 7,21 C9,22 10,25 10,27 Z" fill="#FFF3C4" />
            {/* Harness collar */}
            <path d="M36,23 C38,27 38,31 35,34" fill="none" stroke="#B91C2E" strokeWidth="1.8" strokeLinecap="round" />

            {/* ARTICULATED NECK, HEAD & BRANCHED ANTLERS */}
            <g
              className="maison-reindeer-head"
              style={{ transformOrigin: "40px 25px", animationDelay: r.delay }}
            >
              {/* Graceful arched neck & muzzle */}
              <path
                d="M36,26 C40,21 43,14 48,11 C52,9.5 57,11.5 56.5,14.5 C56,16.5 52,17 49,17.5 C46,20.5 45,25 42,29 Z"
                fill="url(#mtf-sleigh-gold)"
              />
              {/* Ear */}
              <path d="M46,12 L42,9.5 L45,14 Z" fill="#D4A649" />
              {/* Branched royal antlers */}
              <path
                d="M47,11 L43,2 M45,7 L39,5.5 M44,4.5 L46.5,1 M49,10.5 L51,2 M50,6.5 L55.5,4 M51,4 L54,1.5"
                fill="none"
                stroke="#F7E1A4"
                strokeWidth="1.45"
                strokeLinecap="round"
              />
              {/* Rudolph's glowing pulsing red nose on lead reindeer! */}
              {r.isLead && (
                <g className="maison-rudolph-glow">
                  <circle cx="56.8" cy="13.8" r="6.5" fill="url(#mtf-rudolph-halo)" />
                  <circle cx="56.8" cy="13.8" r="2.2" fill="#FF2A3E" />
                  <circle cx="56.2" cy="13.2" r="0.7" fill="#FFFFFF" opacity="0.85" />
                </g>
              )}
            </g>

            {/* NEAR HIND LEG (articulated hip + hock kick!) */}
            <g
              className="maison-leg-hind"
              style={{ transformOrigin: "17px 31px", animationDelay: r.delay }}
            >
              <path
                d="M17,31 L13,40 L6,48"
                fill="none"
                stroke="url(#mtf-sleigh-gold)"
                strokeWidth="2.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="6" cy="48" r="1.3" fill="#7C5618" />
            </g>

            {/* NEAR FRONT LEG (articulated shoulder + bent knee reach!) */}
            <g
              className="maison-leg-front"
              style={{ transformOrigin: "39px 30px", animationDelay: r.delay }}
            >
              <path
                d="M39,30 L47,36 L54,39"
                fill="none"
                stroke="url(#mtf-sleigh-gold)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="54" cy="39" r="1.25" fill="#7C5618" />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Flying Santa Sleigh & Galloping Reindeer Team soaring across the upper sky */
export function ChristmasReindeerSleigh() {
  return (
    <div
      aria-hidden="true"
      className="maison-reindeer-flight pointer-events-none fixed left-0 top-[92px] z-[42] hidden sm:block md:top-[106px]"
    >
      <div className="maison-reindeer-arc relative flex items-center">
        {/* Shimmering champagne-gold stardust jet stream behind the sleigh */}
        <div className="mr-0.5 h-[2px] w-28 bg-gradient-to-l from-[#F4D78B] via-[#E8C56C]/40 to-transparent blur-[0.5px]" />
        <GallopingReindeerSleighSvg className="h-14 w-64 md:h-16 md:w-80" />
      </div>
    </div>
  );
}

/** Adorable Luxury Christmas Teddy Bear (Ralph Lauren / Harrods style) holding a Candy Cane & Gift Box */
export function ChristmasTeddyMascot({ className = "h-20 w-20" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 124" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="mtf-bear-fur" cx="40%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#C98D59" />
          <stop offset="55%" stopColor="#995D2E" />
          <stop offset="100%" stopColor="#6B3B16" />
        </radialGradient>
        <radialGradient id="mtf-bear-snout" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F6DEC0" />
          <stop offset="100%" stopColor="#D7A97A" />
        </radialGradient>
        <linearGradient id="mtf-santa-hat" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E01E37" />
          <stop offset="100%" stopColor="#8A0A1B" />
        </linearGradient>
        <linearGradient id="mtf-navy-knit" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1B2E4B" />
          <stop offset="100%" stopColor="#0E1A2E" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="60" cy="116" rx="38" ry="6" fill="rgba(0,0,0,0.18)" />

      {/* Wrapped Gold Gift Box beside the bear */}
      <g transform="translate(82, 82)">
        <rect x="0" y="6" width="28" height="26" rx="2.5" fill="#E6BE68" stroke="#9E7628" strokeWidth="1" />
        <rect x="11" y="6" width="6" height="26" fill="#C9182B" />
        <rect x="0" y="16" width="28" height="5" fill="#C9182B" />
        <path d="M14,6 C8,-2 2,4 10,7 M14,6 C20,-2 26,4 18,7" fill="none" stroke="#C9182B" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Bear Ears */}
      <circle cx="34" cy="34" r="11" fill="url(#mtf-bear-fur)" />
      <circle cx="34" cy="34" r="6" fill="#E4BA90" />
      <circle cx="76" cy="34" r="11" fill="url(#mtf-bear-fur)" />
      <circle cx="76" cy="34" r="6" fill="#E4BA90" />

      {/* Bear Legs */}
      <ellipse cx="42" cy="106" rx="11" ry="9" fill="url(#mtf-bear-fur)" />
      <ellipse cx="42" cy="107" rx="6" ry="5" fill="#E4BA90" />
      <ellipse cx="68" cy="106" rx="11" ry="9" fill="url(#mtf-bear-fur)" />
      <ellipse cx="68" cy="107" rx="6" ry="5" fill="#E4BA90" />

      {/* Tailored Navy Knit Sweater Body */}
      <ellipse cx="55" cy="84" rx="24" ry="23" fill="url(#mtf-navy-knit)" />
      {/* Gold snowflake knit pattern on chest */}
      <path d="M55,77 L55,89 M49,83 L61,83 M51,79 L59,87 M59,79 L51,87" stroke="#E8C56C" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="35" y1="96" x2="75" y2="96" stroke="#C9182B" strokeWidth="2.4" strokeDasharray="4 3" />

      {/* Bear Arms */}
      <ellipse cx="32" cy="80" rx="9" ry="13" transform="rotate(24 32 80)" fill="url(#mtf-bear-fur)" />
      <ellipse cx="78" cy="80" rx="9" ry="13" transform="rotate(-24 78 80)" fill="url(#mtf-bear-fur)" />

      {/* Red & Gold Festive Scarf */}
      <path d="M35,64 Q55,74 75,64 Q74,73 55,76 Q36,73 35,64 Z" fill="#C9182B" />
      <path d="M62,69 L68,90 L58,92 L55,72 Z" fill="#B01222" />
      <line x1="59" y1="88" x2="67" y2="86" stroke="#F4D78B" strokeWidth="1.8" />

      {/* Striped Candy Cane held in left paw */}
      <g transform="translate(15, 56) rotate(-18)">
        <path
          d="M12,42 L12,12 C12,3 25,3 25,12"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M12,42 L12,12 C12,3 25,3 25,12"
          fill="none"
          stroke="#D01428"
          strokeWidth="5.5"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />
      </g>

      {/* Bear Head */}
      <circle cx="55" cy="48" r="23" fill="url(#mtf-bear-fur)" />
      {/* Snout */}
      <ellipse cx="55" cy="54" rx="11" ry="8.5" fill="url(#mtf-bear-snout)" />
      {/* Glossy Eyes */}
      <circle cx="46" cy="44" r="3.1" fill="#1A120C" />
      <circle cx="45" cy="43" r="1" fill="#FFFFFF" />
      <circle cx="64" cy="44" r="3.1" fill="#1A120C" />
      <circle cx="63" cy="43" r="1" fill="#FFFFFF" />
      {/* Rosy winter cheeks */}
      <ellipse cx="39" cy="51" rx="3.8" ry="2.2" fill="#E65A68" opacity="0.45" />
      <ellipse cx="71" cy="51" rx="3.8" ry="2.2" fill="#E65A68" opacity="0.45" />
      {/* Nose & warm smile */}
      <ellipse cx="55" cy="51" rx="4.2" ry="3" fill="#2B180D" />
      <path d="M55,54 L55,57 M51,57 Q55,61 59,57" fill="none" stroke="#3D2212" strokeWidth="1.6" strokeLinecap="round" />

      {/* Lush Velvet Santa Hat */}
      <path d="M34,33 C38,10 66,4 86,20 C76,22 72,27 76,33 Z" fill="url(#mtf-santa-hat)" />
      {/* Fluffy White Fur Trim & Pom-Pom */}
      <rect x="31" y="29" width="48" height="8.5" rx="4.2" fill="#FFFDF9" stroke="#EAE4D8" strokeWidth="0.8" />
      <circle cx="87" cy="21" r="6" fill="#FFFDF9" stroke="#EAE4D8" strokeWidth="0.8" />
    </svg>
  );
}

/** Vietnamese Red Silk Lanterns (Đèn Lồng Đỏ) + Blooming Hoa Mai Vàng & Hoa Đào Hồng */
export function TetCornerScenography({ side }: { side: "left" | "right" }) {
  const isRight = side === "right";
  const blossomMain = isRight ? "#F48FB1" : "#F5B82E"; // Right: Hoa Đào hồng, Left: Hoa Mai vàng
  const blossomInner = isRight ? "#FCE4EC" : "#FFF1A8";
  const blossomCenter = isRight ? "#C2185B" : "#C96A08";

  return (
    <svg
      viewBox="0 0 280 280"
      aria-hidden="true"
      className={`pointer-events-none h-40 w-40 sm:h-52 sm:w-52 md:h-64 md:w-64 ${
        isRight ? "-scale-x-100" : ""
      }`}
    >
      <defs>
        <radialGradient id={`mtf-lantern-glow-${side}`} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#FF9E4F" />
          <stop offset="48%" stopColor="#D61C1C" />
          <stop offset="100%" stopColor="#7C0A0A" />
        </radialGradient>
        <radialGradient id={`mtf-lantern-halo-${side}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255, 196, 82, 0.45)" />
          <stop offset="100%" stopColor="rgba(255, 196, 82, 0)" />
        </radialGradient>
      </defs>

      {/* Sculpted dark wooden branch sweeping in */}
      <path
        d="M-10,16 C52,22 104,34 166,24 C194,20 222,12 246,4"
        fill="none"
        stroke="#4A2B1D"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M66,26 C92,52 126,64 162,74"
        fill="none"
        stroke="#5A3524"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M28,22 C36,68 24,116 14,162"
        fill="none"
        stroke="#4A2B1D"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Glowing Swaying Vietnamese Red Silk Lantern (Đèn Lồng Đỏ) */}
      <g className="maison-gentle-sway" style={{ transformOrigin: "88px 30px" }}>
        <circle cx="88" cy="112" r="56" fill={`url(#mtf-lantern-halo-${side})`} />
        <line x1="88" y1="28" x2="88" y2="66" stroke="#E5B749" strokeWidth="2" />
        {/* Top gold cap */}
        <rect x="74" y="65" width="28" height="7" rx="2" fill="#D4A034" stroke="#8C5F11" strokeWidth="1" />
        {/* Silk ribbed lantern body */}
        <ellipse
          cx="88"
          cy="106"
          rx="34"
          ry="38"
          fill={`url(#mtf-lantern-glow-${side})`}
          filter="drop-shadow(0 8px 14px rgba(124,10,10,0.35))"
        />
        <ellipse cx="88" cy="106" rx="22" ry="37" fill="none" stroke="rgba(244,210,115,0.45)" strokeWidth="1.2" />
        <ellipse cx="88" cy="106" rx="10" ry="38" fill="none" stroke="rgba(244,210,115,0.45)" strokeWidth="1.2" />
        {/* Golden diamond medallion */}
        <rect
          x="78"
          y="96"
          width="20"
          height="20"
          transform="rotate(45 88 106)"
          fill="#EBC45B"
          stroke="#9E6E14"
          strokeWidth="1.2"
        />
        <circle cx="88" cy="106" r="4" fill="#9A1111" />
        {/* Bottom gold cap */}
        <rect x="75" y="142" width="26" height="6" rx="2" fill="#D4A034" stroke="#8C5F11" strokeWidth="1" />
        {/* Swaying golden silk tassel (Tua rua vàng) */}
        <line x1="88" y1="148" x2="88" y2="162" stroke="#E5B749" strokeWidth="2.5" />
        <circle cx="88" cy="162" r="4" fill="#D4A034" />
        <path
          d="M84,165 L81,196 M86.5,165 L85.5,200 M89.5,165 L90.5,200 M92,165 L95,196"
          stroke="#F1C95D"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* Secondary mini red lantern */}
      <g className="maison-gentle-sway" style={{ transformOrigin: "176px 22px", animationDelay: "0.9s" }}>
        <line x1="176" y1="20" x2="176" y2="48" stroke="#E5B749" strokeWidth="1.5" />
        <rect x="168" y="47" width="16" height="5" rx="1.5" fill="#D4A034" />
        <ellipse cx="176" cy="70" rx="19" ry="21" fill={`url(#mtf-lantern-glow-${side})`} />
        <rect x="169" y="89" width="14" height="4.5" rx="1.5" fill="#D4A034" />
        <path d="M174,94 L173,114 M176,94 L176,118 M178,94 L179,114" stroke="#F1C95D" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* 5-Petal Blooming Hoa Mai Vàng / Hoa Đào Hồng Clusters */}
      {[
        { x: 34, y: 24, s: 1.05 },
        { x: 64, y: 32, s: 0.85 },
        { x: 122, y: 26, s: 1.0 },
        { x: 152, y: 70, s: 0.92 },
        { x: 206, y: 18, s: 0.82 },
        { x: 22, y: 84, s: 0.95 },
        { x: 16, y: 138, s: 0.8 },
        { x: 128, y: 60, s: 0.72 },
      ].map((fl, idx) => (
        <g key={idx} transform={`translate(${fl.x}, ${fl.y}) scale(${fl.s})`}>
          {[0, 72, 144, 216, 288].map((ang) => (
            <ellipse
              key={ang}
              cx="0"
              cy="-8.5"
              rx="6.2"
              ry="8.2"
              fill={blossomMain}
              transform={`rotate(${ang})`}
              stroke={blossomInner}
              strokeWidth="0.7"
            />
          ))}
          <circle cx="0" cy="0" r="3.4" fill={blossomCenter} />
          <circle cx="-1.5" cy="-1.5" r="1" fill="#FFFDF5" />
        </g>
      ))}
    </svg>
  );
}

/** Artisan Embossed Lucky Red Envelope (Bao Lì Xì Khai Xuân) */
export function TetLuckyEnvelopeMascot({ className = "h-20 w-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 92 114" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="mtf-lixi-red" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D6231F" />
          <stop offset="55%" stopColor="#A61414" />
          <stop offset="100%" stopColor="#720B0B" />
        </linearGradient>
        <linearGradient id="mtf-lixi-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF0B5" />
          <stop offset="50%" stopColor="#E4B547" />
          <stop offset="100%" stopColor="#A67617" />
        </linearGradient>
      </defs>
      {/* Shadow */}
      <ellipse cx="46" cy="108" rx="30" ry="5" fill="rgba(0,0,0,0.2)" />
      {/* Envelope body */}
      <rect x="12" y="10" width="68" height="94" rx="6" fill="url(#mtf-lixi-red)" stroke="url(#mtf-lixi-gold)" strokeWidth="2" />
      {/* Gold inner border */}
      <rect x="18" y="16" width="56" height="82" rx="3" fill="none" stroke="rgba(244,210,115,0.55)" strokeWidth="1" />
      {/* Top scalloped flap */}
      <path d="M12,18 Q46,50 80,18 L80,14 Q46,44 12,14 Z" fill="url(#mtf-lixi-gold)" />
      {/* Central embossed gold seal with 5-petal Hoa Mai */}
      <circle cx="46" cy="48" r="16" fill="url(#mtf-lixi-gold)" stroke="#8B5A0E" strokeWidth="1.2" />
      <circle cx="46" cy="48" r="12.5" fill="none" stroke="#9A1111" strokeWidth="1" />
      <g transform="translate(46, 48)">
        {[0, 72, 144, 216, 288].map((ang) => (
          <ellipse key={ang} cx="0" cy="-5" rx="3.4" ry="4.5" fill="#9A1111" transform={`rotate(${ang})`} />
        ))}
        <circle cx="0" cy="0" r="2.2" fill="#FFF0B5" />
      </g>
      {/* Decorative golden lucky clouds at bottom */}
      <path
        d="M24,88 Q32,80 40,86 Q46,79 52,86 Q60,80 68,88"
        fill="none"
        stroke="url(#mtf-lixi-gold)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text
        x="46"
        y="78"
        textAnchor="middle"
        fill="#FCE396"
        fontSize="9"
        fontWeight="700"
        letterSpacing="2"
      >
        LÌ XÌ
      </text>
    </svg>
  );
}

/** Proud Embossed Vietnamese Crimson & Gold 5-Pointed Star Medal for April 30th (Huy Hiệu Đại Lễ 30/4) */
export function ReunificationStarMedalMascot({ className = "h-20 w-20" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 108" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="mtf-304-crimson" cx="40%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="55%" stopColor="#A61419" />
          <stop offset="100%" stopColor="#66090D" />
        </radialGradient>
        <linearGradient id="mtf-304-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF4BE" />
          <stop offset="50%" stopColor="#F0C24B" />
          <stop offset="100%" stopColor="#A37214" />
        </linearGradient>
      </defs>
      {/* Ground shadow */}
      <ellipse cx="50" cy="102" rx="30" ry="4.5" fill="rgba(0,0,0,0.28)" />
      {/* Ceremonial Crimson & Gold Ribbon Tails below medallion */}
      <path d="M36,72 L24,98 L36,92 L46,100 L48,74 Z" fill="#8C0F14" stroke="url(#mtf-304-gold)" strokeWidth="1.2" />
      <path d="M64,72 L76,98 L64,92 L54,100 L52,74 Z" fill="#A61419" stroke="url(#mtf-304-gold)" strokeWidth="1.2" />
      {/* Scalloped Gilded Laurel Rim */}
      <circle cx="50" cy="46" r="36" fill="url(#mtf-304-gold)" filter="drop-shadow(0 6px 12px rgba(96,8,12,0.45))" />
      <circle cx="50" cy="46" r="31.5" fill="url(#mtf-304-crimson)" stroke="#6B0B0F" strokeWidth="1" />
      <circle cx="50" cy="46" r="27" fill="none" stroke="rgba(255,232,148,0.58)" strokeWidth="0.9" strokeDasharray="3 2.5" />
      {/* Gleaming 5-Pointed Vietnamese Golden Star */}
      <polygon
        points="50,24 55.2,39.2 71.2,39.4 58.3,48.8 63.1,64 50,54.8 36.9,64 41.7,48.8 28.8,39.4 44.8,39.2"
        fill="url(#mtf-304-gold)"
        stroke="#8C5D0E"
        strokeWidth="0.8"
      />
      {/* Bottom 30/4 Plaque Ribbon */}
      <rect x="26" y="70" width="48" height="15" rx="3" fill="#54080B" stroke="url(#mtf-304-gold)" strokeWidth="1.4" />
      <text x="50" y="80.5" textAnchor="middle" fill="#FFE694" fontSize="8.8" fontWeight="700" letterSpacing="1.6">
        30 / 04
      </text>
    </svg>
  );
}

/** Ceremonial Saigon Crimson-Gold Silk Banners, Blooming Golden Lotus & Starlight for April 30th */
export function ReunificationCornerScenography({ side }: { side: "left" | "right" }) {
  const isRight = side === "right";
  return (
    <svg
      viewBox="0 0 260 220"
      aria-hidden="true"
      className={`pointer-events-none h-36 w-44 sm:h-48 sm:w-56 md:h-56 md:w-64 ${
        isRight ? "-scale-x-100" : ""
      }`}
    >
      <defs>
        <linearGradient id={`mtf-304-silk-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C4161C" />
          <stop offset="55%" stopColor="#8F0E13" />
          <stop offset="100%" stopColor="#58070A" />
        </linearGradient>
        <linearGradient id={`mtf-304-g-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF2B8" />
          <stop offset="50%" stopColor="#EBBF4E" />
          <stop offset="100%" stopColor="#9C6B14" />
        </linearGradient>
      </defs>
      {/* Draped ceremonial crimson silk streamer with gold trim */}
      <path
        d="M-6,4 C58,34 128,38 208,6 L196,24 C122,56 54,50 -6,26 Z"
        fill={`url(#mtf-304-silk-${side})`}
        opacity="0.92"
        filter="drop-shadow(0 6px 10px rgba(0,0,0,0.3))"
      />
      <path d="M-6,24 C54,48 122,54 196,22" fill="none" stroke={`url(#mtf-304-g-${side})`} strokeWidth="1.8" />
      {/* Gilded Vietnamese heritage corner frame */}
      <path d="M14,150 L14,14 L152,14" fill="none" stroke={`url(#mtf-304-g-${side})`} strokeWidth="1.8" opacity="0.72" />
      {/* Swaying miniature ceremonial crimson-gold pennant with golden star */}
      <g className="maison-gentle-sway" style={{ transformOrigin: "72px 32px" }}>
        <line x1="72" y1="30" x2="72" y2="54" stroke="#F0C24B" strokeWidth="1.6" />
        <path d="M54,54 L90,54 L90,104 L72,92 L54,104 Z" fill={`url(#mtf-304-silk-${side})`} stroke={`url(#mtf-304-g-${side})`} strokeWidth="1.6" />
        <polygon points="72,64 74.4,71.2 82,71.3 75.9,75.8 78.2,83 72,78.6 65.8,83 68.1,75.8 62,71.3 69.6,71.2" fill="#FFE066" />
        <line x1="72" y1="92" x2="72" y2="118" stroke="#F0C24B" strokeWidth="1.8" />
      </g>
      {/* Glowing Golden Lotus Blossom accent at top-left corner */}
      <g transform="translate(32, 34)">
        <ellipse cx="0" cy="-12" rx="6" ry="11" fill={`url(#mtf-304-g-${side})`} opacity="0.95" />
        <ellipse cx="-10" cy="-6" rx="5.5" ry="10" transform="rotate(-38 -10 -6)" fill="#F2C85B" opacity="0.88" />
        <ellipse cx="10" cy="-6" rx="5.5" ry="10" transform="rotate(38 10 -6)" fill="#F2C85B" opacity="0.88" />
        <ellipse cx="-15" cy="3" rx="5" ry="9" transform="rotate(-70 -15 3)" fill="#D99B30" opacity="0.82" />
        <ellipse cx="15" cy="3" rx="5" ry="9" transform="rotate(70 15 3)" fill="#D99B30" opacity="0.82" />
        <circle cx="0" cy="0" r="4.5" fill="#9E161B" stroke="#FFF2B8" strokeWidth="1" />
      </g>
      {/* Floating golden 5-pointed star sparkles */}
      {[[138, 48, 7], [174, 34, 5], [34, 108, 6]].map(([sx, sy, sr], idx) => (
        <polygon
          key={idx}
          transform={`translate(${sx}, ${sy}) scale(${sr / 10})`}
          points="0,-10 2.6,-3 10,-3 4,1.5 6.2,9 0,4.5 -6.2,9 -4,1.5 -10,-3 -2.6,-3"
          fill="#FFE484"
          opacity="0.85"
        />
      ))}
    </svg>
  );
}

/** Luxury Obsidian & Champagne-Gold VIP Private Vault Card for Black Friday (-20%) */
export function BlackFridayVipCardMascot({ className = "h-20 w-24" }: { className?: string }) {
  return (
    <svg viewBox="0 0 116 92" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="mtf-bf-card" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1B1D24" />
          <stop offset="48%" stopColor="#0A0B0E" />
          <stop offset="100%" stopColor="#171512" />
        </linearGradient>
        <linearGradient id="mtf-bf-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF2BF" />
          <stop offset="50%" stopColor="#E5BE5C" />
          <stop offset="100%" stopColor="#9C7321" />
        </linearGradient>
        <linearGradient id="mtf-bf-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,244,200,0)" />
          <stop offset="48%" stopColor="rgba(255,244,200,0.22)" />
          <stop offset="56%" stopColor="rgba(255,244,200,0)" />
        </linearGradient>
      </defs>
      {/* Ground shadow */}
      <ellipse cx="58" cy="86" rx="44" ry="5" fill="rgba(0,0,0,0.34)" />
      {/* Tilted back shadow card for layered VIP invitation look */}
      <g transform="translate(58, 46) rotate(-7) translate(-50, -32)">
        <rect x="0" y="0" width="96" height="62" rx="6" fill="#070709" stroke="rgba(232,197,108,0.4)" strokeWidth="1.2" />
      </g>
      {/* Front embossed Obsidian & Gold VIP Black Card */}
      <g transform="translate(58, 46) rotate(4) translate(-48, -31)">
        <rect x="0" y="0" width="96" height="62" rx="6" fill="url(#mtf-bf-card)" stroke="url(#mtf-bf-gold)" strokeWidth="1.8" />
        <rect x="5" y="5" width="86" height="52" rx="3" fill="none" stroke="rgba(232,197,108,0.45)" strokeWidth="0.9" />
        {/* Metallic sheen diagonal */}
        <rect x="0" y="0" width="96" height="62" rx="6" fill="url(#mtf-bf-sheen)" />
        {/* Gold EMV-style atelier crest chip */}
        <rect x="11" y="13" width="16" height="12" rx="2" fill="url(#mtf-bf-gold)" opacity="0.92" />
        <path d="M11,19 L27,19 M19,13 L19,25" stroke="#3D2B08" strokeWidth="0.8" opacity="0.65" />
        {/* Art Deco Diamond Emblem */}
        <path d="M76,12 L81,18 L76,24 L71,18 Z" fill="url(#mtf-bf-gold)" />
        <text x="48" y="39" textAnchor="middle" fill="#FFF3C8" fontSize="8.6" fontWeight="700" letterSpacing="1.1">
          BLACK FRIDAY
        </text>
        <text x="48" y="50" textAnchor="middle" fill="#E5BE5C" fontSize="6.4" fontWeight="600" letterSpacing="1.3">
          VIP VAULT · -20%
        </text>
      </g>
    </svg>
  );
}

/** Tailored Illustrated Corner Scenography for Valentine, 8/3, Black Friday, and the 4 Seasons */
export function SeasonalCornerVignette({
  theme,
  side,
}: {
  theme: CampaignThemeKey;
  side: "left" | "right";
}) {
  const flip = side === "right" ? "-scale-x-100" : "";

  if (theme === "christmas") return <ChristmasCornerGarland side={side} />;
  if (theme === "tet") return <TetCornerScenography side={side} />;
  if (theme === "reunification") return <ReunificationCornerScenography side={side} />;

  // Valentine 14/2: Crimson Velvet Roses & Silk Ribbon
  if (theme === "valentine") {
    return (
      <svg viewBox="0 0 240 200" aria-hidden="true" className={`pointer-events-none h-32 w-40 sm:h-44 sm:w-52 ${flip}`}>
        <path d="M-8,12 C48,46 112,56 184,26" fill="none" stroke="#A61E4D" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
        <path d="M-8,20 C42,64 70,118 52,172" fill="none" stroke="#D6336C" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
        {/* Silk roses */}
        {[
          { x: 42, y: 34, r: 16, c: "#9B173D" },
          { x: 88, y: 46, r: 13, c: "#C2255C" },
          { x: 142, y: 34, r: 11, c: "#E64980" },
          { x: 48, y: 88, r: 12, c: "#B21E4B" },
        ].map((rose, i) => (
          <g key={i} transform={`translate(${rose.x}, ${rose.y})`}>
            <circle r={rose.r} fill={rose.c} opacity="0.92" />
            <path
              d={`M-${rose.r * 0.55},0 C-${rose.r * 0.4},-${rose.r * 0.6} ${rose.r * 0.5},-${rose.r * 0.5} ${rose.r * 0.45},0 C${rose.r * 0.3},${rose.r * 0.45} -${rose.r * 0.3},${rose.r * 0.35} 0,0`}
              fill="none"
              stroke="#FFD6E4"
              strokeWidth="1.5"
              opacity="0.75"
            />
          </g>
        ))}
        {/* Floating silk heart */}
        <path
          d="M114,82 C114,74 103,72 103,80 C103,88 114,94 114,94 C114,94 125,88 125,80 C125,72 114,74 114,82 Z"
          fill="#C2255C"
          opacity="0.85"
        />
      </svg>
    );
  }

  // 8/3 Women's Day: Blush Peonies & Champagne Ribbon
  if (theme === "womens-day") {
    return (
      <svg viewBox="0 0 240 200" aria-hidden="true" className={`pointer-events-none h-32 w-40 sm:h-44 sm:w-52 ${flip}`}>
        <path d="M-6,14 C56,34 124,42 192,16" fill="none" stroke="#8A6B5C" strokeWidth="3.5" opacity="0.7" />
        <path d="M24,24 C42,68 48,112 36,156" fill="none" stroke="#7A8A71" strokeWidth="2.8" opacity="0.65" />
        {[
          { x: 46, y: 34, r: 17, c: "#E8A0A8" },
          { x: 96, y: 38, r: 14, c: "#F4C2C7" },
          { x: 148, y: 28, r: 12, c: "#D88994" },
          { x: 44, y: 88, r: 13, c: "#F1B5BC" },
        ].map((p, i) => (
          <g key={i} transform={`translate(${p.x}, ${p.y})`}>
            <circle r={p.r} fill={p.c} opacity="0.9" />
            <circle r={p.r * 0.65} fill="#FFF0F2" opacity="0.55" />
            <circle r={p.r * 0.25} fill="#C97A7E" />
          </g>
        ))}
      </svg>
    );
  }

  // Spring (Mùa Xuân): Fresh Sakura Cherry Blossoms & Sage Leaves
  if (theme === "spring") {
    return (
      <svg viewBox="0 0 250 210" aria-hidden="true" className={`pointer-events-none h-36 w-44 sm:h-48 sm:w-56 ${flip}`}>
        <path d="M-8,18 C58,28 124,42 204,16" fill="none" stroke="#5A463B" strokeWidth="4.2" strokeLinecap="round" opacity="0.82" />
        <path d="M44,28 C58,70 46,118 32,162" fill="none" stroke="#5A463B" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
        {/* Fresh sage spring leaves */}
        <ellipse cx="92" cy="48" rx="14" ry="6" transform="rotate(28 92 48)" fill="#6C8B68" opacity="0.85" />
        <ellipse cx="152" cy="40" rx="13" ry="5.5" transform="rotate(-18 152 40)" fill="#7EA079" opacity="0.85" />
        <ellipse cx="52" cy="96" rx="13" ry="5.5" transform="rotate(42 52 96)" fill="#5E7E5B" opacity="0.82" />
        {/* 5-petal sakura blossoms */}
        {[
          { x: 38, y: 26, s: 1.05 },
          { x: 78, y: 34, s: 0.9 },
          { x: 128, y: 32, s: 0.95 },
          { x: 180, y: 22, s: 0.8 },
          { x: 48, y: 74, s: 0.92 },
          { x: 36, y: 126, s: 0.78 },
        ].map((fl, i) => (
          <g key={i} transform={`translate(${fl.x}, ${fl.y}) scale(${fl.s})`}>
            {[0, 72, 144, 216, 288].map((ang) => (
              <ellipse key={ang} cx="0" cy="-7.5" rx="5.2" ry="7.2" fill="#F8C8D4" stroke="#FFF5F7" strokeWidth="0.6" transform={`rotate(${ang})`} />
            ))}
            <circle r="2.8" fill="#D9728C" />
          </g>
        ))}
      </svg>
    );
  }

  // Summer (Mùa Hạ): Riviera Golden Sunburst & Olive Botanical Fronds
  if (theme === "summer") {
    return (
      <svg viewBox="0 0 260 220" aria-hidden="true" className={`pointer-events-none h-36 w-44 sm:h-48 sm:w-60 ${flip}`}>
        <defs>
          <radialGradient id={`mtf-sun-${side}`} cx="20%" cy="15%" r="80%">
            <stop offset="0%" stopColor="rgba(255, 206, 98, 0.58)" />
            <stop offset="45%" stopColor="rgba(244, 162, 76, 0.2)" />
            <stop offset="100%" stopColor="rgba(244, 162, 76, 0)" />
          </radialGradient>
        </defs>
        <circle cx="42" cy="24" r="145" fill={`url(#mtf-sun-${side})`} />
        {/* Mediterranean Olive / Palm Fronds */}
        <path d="M-8,14 C56,30 116,44 192,28" fill="none" stroke="#6E7B52" strokeWidth="3.2" strokeLinecap="round" opacity="0.78" />
        {[
          { x: 38, y: 22, r: -25 },
          { x: 74, y: 32, r: 22 },
          { x: 108, y: 36, r: -22 },
          { x: 144, y: 36, r: 25 },
          { x: 176, y: 30, r: -16 },
        ].map((lf, i) => (
          <ellipse
            key={i}
            cx={lf.x}
            cy={lf.y}
            rx="16"
            ry="5.5"
            transform={`rotate(${lf.r} ${lf.x} ${lf.y})`}
            fill="#839463"
            opacity="0.76"
          />
        ))}
      </svg>
    );
  }

  // Autumn (Mùa Thu): Amber, Cognac & Burnt-Crimson Maple Leaf Boughs
  if (theme === "autumn") {
    return (
      <svg viewBox="0 0 260 220" aria-hidden="true" className={`pointer-events-none h-36 w-44 sm:h-48 sm:w-56 ${flip}`}>
        <path d="M-8,16 C56,28 118,46 196,20" fill="none" stroke="#5A3622" strokeWidth="4.2" strokeLinecap="round" opacity="0.85" />
        <path d="M36,26 C44,72 34,122 22,166" fill="none" stroke="#5A3622" strokeWidth="3.2" strokeLinecap="round" opacity="0.78" />
        {[
          { x: 46, y: 32, s: 1.05, r: 18, c: "#C85A26" },
          { x: 96, y: 42, s: 0.95, r: -14, c: "#D9822B" },
          { x: 150, y: 34, s: 0.88, r: 26, c: "#9E361E" },
          { x: 36, y: 84, s: 0.92, r: -28, c: "#E09A38" },
          { x: 28, y: 136, s: 0.8, r: 12, c: "#B84722" },
        ].map((leaf, i) => (
          <path
            key={i}
            transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.r}) scale(${leaf.s})`}
            d="M0,-18 L4,-7 L16,-10 L8,0 L17,8 L5,7 L0,18 L-5,7 L-17,8 L-8,0 L-16,-10 L-4,-7 Z"
            fill={leaf.c}
            opacity="0.9"
            filter="drop-shadow(0 3px 5px rgba(60,24,8,0.22))"
          />
        ))}
      </svg>
    );
  }

  // Winter (Mùa Đông): Silver-Blue Frosted Alpine Pine & Ice Crystals
  if (theme === "winter") {
    return (
      <svg viewBox="0 0 250 210" aria-hidden="true" className={`pointer-events-none h-36 w-44 sm:h-48 sm:w-56 ${flip}`}>
        <path d="M-8,12 C56,22 126,34 206,14" fill="none" stroke="#5C7188" strokeWidth="4" strokeLinecap="round" opacity="0.72" />
        <path d="M26,20 C36,68 28,118 16,162" fill="none" stroke="#5C7188" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        {[
          { x: 46, y: 36, r: 16 },
          { x: 108, y: 40, r: 13 },
          { x: 164, y: 28, r: 11 },
          { x: 38, y: 94, r: 14 },
        ].map((cr, i) => (
          <g key={i} transform={`translate(${cr.x}, ${cr.y})`} stroke="#DCE9F6" strokeWidth="1.6" strokeLinecap="round" opacity="0.88">
            <line x1="0" y1={-cr.r} x2="0" y2={cr.r} />
            <line x1={-cr.r} y1="0" x2={cr.r} y2="0" />
            <line x1={-cr.r * 0.7} y1={-cr.r * 0.7} x2={cr.r * 0.7} y2={cr.r * 0.7} />
            <line x1={cr.r * 0.7} y1={-cr.r * 0.7} x2={-cr.r * 0.7} y2={cr.r * 0.7} />
            <circle r="3" fill="#FFFFFF" stroke="none" />
          </g>
        ))}
      </svg>
    );
  }

  // Black Friday: Architectural Obsidian-Gold Art Deco Vault Corner + Sweeping Runway Spotlights
  if (theme === "black-friday") {
    return (
      <svg viewBox="0 0 280 240" aria-hidden="true" className={`pointer-events-none h-44 w-52 sm:h-56 sm:w-64 ${flip}`}>
        <defs>
          <linearGradient id={`mtf-bf-beam-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(240, 207, 122, 0.34)" />
            <stop offset="55%" stopColor="rgba(226, 232, 240, 0.12)" />
            <stop offset="100%" stopColor="rgba(226, 232, 240, 0)" />
          </linearGradient>
          <linearGradient id={`mtf-bf-line-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF0B8" />
            <stop offset="55%" stopColor="#E4B852" />
            <stop offset="100%" stopColor="rgba(228,184,82,0)" />
          </linearGradient>
        </defs>
        <polygon points="0,0 135,0 265,220 120,240" fill={`url(#mtf-bf-beam-${side})`} />
        <polygon points="0,0 48,0 170,240 62,240" fill={`url(#mtf-bf-beam-${side})`} opacity="0.6" />
        {/* Sharp Art Deco Champagne-Gold Corner Filigree */}
        <path
          d="M14,140 L14,14 L156,14 M24,112 L24,24 L126,24"
          fill="none"
          stroke={`url(#mtf-bf-line-${side})`}
          strokeWidth="1.8"
          opacity="0.78"
        />
        <path d="M24,24 L46,46 M38,14 L24,28" stroke="#F0CF7A" strokeWidth="1.2" opacity="0.65" />
        <polygon points="24,24 32,16 40,24 32,32" fill="#F0CF7A" opacity="0.9" />
      </svg>
    );
  }

  return null;
}
