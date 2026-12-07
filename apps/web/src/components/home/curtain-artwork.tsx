"use client";

import type { CampaignThemeKey } from "@/components/campaign-provider";

/**
 * Grand Opening Double-Door Curtain Artwork per Holiday & Season.
 * Mounted directly inside the Left and Right sliding doors so when the doors open,
 * the Golden Dragons, Snowman, Reindeer Sleigh, Swallows, Sunburst & Leaves
 * glide dramatically outward to unveil the flagship store!
 */
export function CurtainDoorArtwork({
  theme,
  side,
}: {
  theme: CampaignThemeKey;
  side: "left" | "right";
}) {
  const isRight = side === "right";

  // 1 & 2. TẾT NGUYÊN ĐÁN (Song Long Sơn Mài Hoàng Cung) & GIÁNG SINH (Người Tuyết + Xe Tuần Lộc)
  // Full-bleed 8K museum-grade artworks split seamlessly down the center seam of the double doors!
  if (theme === "tet" || theme === "christmas") {
    const src =
      theme === "tet"
        ? "/media/campaigns/curtain-tet.webp"
        : "/media/campaigns/curtain-christmas.webp";

    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          draggable={false}
          loading="eager"
          decoding="sync"
          className={`absolute inset-y-0 h-full w-[200%] max-w-none object-cover object-center select-none ${
            isRight ? "right-0" : "left-0"
          }`}
        />
      </div>
    );
  }

  // 3. MÙA XUÂN — Golden Swallows (Chim Én Báo Xuân) + Sweeping Sakura Branches
  if (theme === "spring") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 600 860" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <g transform={isRight ? "translate(600, 0) scale(-1, 1)" : undefined}>
            <rect x="24" y="24" width="552" height="812" fill="none" stroke="#6C8B68" strokeWidth="1.5" opacity="0.4" />
            <path d="M0,120 C120,145 220,180 340,120 C410,85 480,95 540,70" fill="none" stroke="#6B5142" strokeWidth="7" strokeLinecap="round" opacity="0.72" />
            <path d="M0,700 C110,660 220,690 340,630" fill="none" stroke="#6B5142" strokeWidth="5.5" strokeLinecap="round" opacity="0.65" />
            {/* Soaring Spring Swallows (Chim Én) */}
            {[{ x: 260, y: 290, s: 1.2 }, { x: 390, y: 220, s: 0.9 }].map((b, i) => (
              <path
                key={i}
                transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}
                d="M-42,6 C-18,-22 0,-6 14,-28 C12,-4 28,2 44,-8 C24,14 4,14 -8,28 C-10,12 -24,10 -42,6 Z"
                fill="#4D6E4A"
                opacity="0.82"
              />
            ))}
            {/* Sakura Clusters */}
            {[[88, 134, 1.3], [176, 158, 1.1], [276, 140, 1.2], [380, 108, 1.0], [120, 682, 1.25], [248, 660, 1.05]].map(([x, y, s], i) => (
              <g key={i} transform={`translate(${x}, ${y}) scale(${s})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cx="0" cy="-12" rx="8.5" ry="11.5" fill="#F4B6C6" stroke="#FFF6F8" strokeWidth="0.9" transform={`rotate(${a})`} />
                ))}
                <circle r="4" fill="#C95F7B" />
              </g>
            ))}
          </g>
        </svg>
      </div>
    );
  }

  // 4. MÙA HẠ — Radiant Riviera Golden Sunburst & Mediterranean Olive Fronds
  if (theme === "summer") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 600 860" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <g transform={isRight ? "translate(600, 0) scale(-1, 1)" : undefined}>
            <rect x="24" y="24" width="552" height="812" fill="none" stroke="#C97B4B" strokeWidth="1.6" opacity="0.42" />
            <circle cx="140" cy="170" r="175" fill="rgba(244, 185, 86, 0.2)" />
            <circle cx="140" cy="170" r="64" fill="#F2B957" opacity="0.72" />
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={i}
                x1="140"
                y1="170"
                x2={140 + Math.cos((i * Math.PI) / 6) * 130}
                y2={170 + Math.sin((i * Math.PI) / 6) * 130}
                stroke="#D98B38"
                strokeWidth="2.2"
                strokeDasharray="16 14"
                opacity="0.55"
              />
            ))}
            {/* Riviera Waves at bottom */}
            <path d="M0,710 Q150,670 300,710 T600,710 M0,750 Q150,710 300,750 T600,750" fill="none" stroke="#2C5270" strokeWidth="2.5" opacity="0.32" />
          </g>
        </svg>
      </div>
    );
  }

  // 5. MÙA THU — Cascading Amber & Crimson Maple Leaves + Golden Arch
  if (theme === "autumn") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 600 860" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <g transform={isRight ? "translate(600, 0) scale(-1, 1)" : undefined}>
            <rect x="24" y="24" width="552" height="812" fill="none" stroke="#E0A160" strokeWidth="1.8" opacity="0.48" />
            {[
              { x: 120, y: 150, s: 2.2, r: 18, c: "#D46528" },
              { x: 260, y: 240, s: 1.7, r: -24, c: "#E89C3C" },
              { x: 165, y: 390, s: 1.5, r: 34, c: "#B53E20" },
              { x: 350, y: 630, s: 2.0, r: -16, c: "#E59436" },
              { x: 155, y: 690, s: 2.3, r: 22, c: "#C44D22" },
              { x: 430, y: 170, s: 1.4, r: -30, c: "#F0B65B" },
            ].map((lf, i) => (
              <path
                key={i}
                transform={`translate(${lf.x}, ${lf.y}) rotate(${lf.r}) scale(${lf.s})`}
                d="M0,-22 L5,-8 L20,-12 L10,0 L21,10 L6,8 L0,22 L-6,8 L-21,10 L-10,0 L-20,-12 L-5,-8 Z"
                fill={lf.c}
                opacity="0.86"
              />
            ))}
          </g>
        </svg>
      </div>
    );
  }

  // 6. MÙA ĐÔNG — Giant Frosted Ice Crystals + Alpine Pines + Winter Snowman Silhouette
  if (theme === "winter") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 600 860" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <g transform={isRight ? "translate(600, 0) scale(-1, 1)" : undefined}>
            <rect x="24" y="24" width="552" height="812" fill="none" stroke="#C7DFF5" strokeWidth="1.6" opacity="0.45" />
            {[
              [150, 175, 52], [390, 210, 34], [210, 620, 44], [430, 690, 28],
            ].map(([cx, cy, r], i) => (
              <g key={i} transform={`translate(${cx}, ${cy})`} stroke="#DCECF9" strokeWidth="2.2" opacity="0.65">
                {[0, 60, 120].map((a) => (
                  <g key={a} transform={`rotate(${a})`}>
                    <line x1="0" y1={-r} x2="0" y2={r} />
                    <path d={`M-10,${-r * 0.6} L0,${-r * 0.78} L10,${-r * 0.6}`} fill="none" />
                    <path d={`M-10,${r * 0.6} L0,${r * 0.78} L10,${r * 0.6}`} fill="none" />
                  </g>
                ))}
              </g>
            ))}
            {/* Alpine Pine Silhouettes */}
            <polygon points="110,560 40,830 180,830" fill="#23374D" opacity="0.7" />
            <polygon points="235,620 180,830 290,830" fill="#1C2C3E" opacity="0.75" />
          </g>
        </svg>
      </div>
    );
  }

  // 7. VALENTINE / 8-3 / BLACK FRIDAY — Rich tailored ornaments
  if (theme === "valentine" || theme === "womens-day") {
    const c1 = theme === "valentine" ? "#D6336C" : "#E8A0A8";
    const c2 = theme === "valentine" ? "#F7B6C8" : "#FDE2E6";
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 600 860" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <g transform={isRight ? "translate(600, 0) scale(-1, 1)" : undefined}>
            <rect x="24" y="24" width="552" height="812" fill="none" stroke={c2} strokeWidth="1.6" opacity="0.45" />
            {[[140, 180, 42], [290, 260, 26], [170, 640, 38], [380, 700, 24]].map(([x, y, r], i) => (
              <g key={i} transform={`translate(${x}, ${y})`}>
                {theme === "valentine" ? (
                  <path
                    d={`M0,${r * 0.45} C-${r * 1.1},-${r * 0.35} -${r * 0.7},-${r * 1.15} 0,-${r * 0.45} C${r * 0.7},-${r * 1.15} ${r * 1.1},-${r * 0.35} 0,${r * 0.45} Z`}
                    fill={i % 2 === 0 ? c1 : c2}
                    opacity="0.78"
                  />
                ) : (
                  <>
                    <circle r={r} fill={c1} opacity="0.72" />
                    <circle r={r * 0.62} fill={c2} opacity="0.65" />
                    <circle r={r * 0.25} fill="#FFF7F8" opacity="0.85" />
                  </>
                )}
              </g>
            ))}
          </g>
        </svg>
      </div>
    );
  }

  if (theme === "black-friday") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 600 860" preserveAspectRatio="none" className="h-full w-full">
          <g transform={isRight ? "translate(600, 0) scale(-1, 1)" : undefined}>
            <polygon points="0,0 240,0 560,860 280,860" fill="rgba(255,255,255,0.06)" />
            <polygon points="90,0 150,0 440,860 360,860" fill="rgba(255,255,255,0.09)" />
            <rect x="24" y="24" width="552" height="812" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
          </g>
        </svg>
      </div>
    );
  }

  return null;
}
