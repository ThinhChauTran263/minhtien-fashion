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

  // 1. TẾT NGUYÊN ĐÁN — Majestic Flying Golden Imperial Dragons (Song Long Bay Lượn) + Clouds + Lanterns + Hoa Mai
  if (theme === "tet") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Ornate Imperial Gold Corner Filigree Frame */}
        <svg viewBox="0 0 600 860" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id={`tet-gold-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF2B8" />
              <stop offset="45%" stopColor="#E6B948" />
              <stop offset="100%" stopColor="#9C6B14" />
            </linearGradient>
            <radialGradient id={`tet-halo-${side}`} cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="rgba(255, 205, 86, 0.24)" />
              <stop offset="100%" stopColor="rgba(255, 205, 86, 0)" />
            </radialGradient>
            <radialGradient id={`tet-lan-${side}`} cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFB35C" />
              <stop offset="50%" stopColor="#D61C1C" />
              <stop offset="100%" stopColor="#7C0A0A" />
            </radialGradient>
          </defs>

          <rect width="600" height="860" fill={`url(#tet-halo-${side})`} />

          {/* Imperial Double Gold Border */}
          <rect
            x="22"
            y="22"
            width="556"
            height="816"
            fill="none"
            stroke={`url(#tet-gold-${side})`}
            strokeWidth="2"
            opacity="0.55"
          />
          <rect
            x="32"
            y="32"
            width="536"
            height="796"
            fill="none"
            stroke={`url(#tet-gold-${side})`}
            strokeWidth="0.9"
            strokeDasharray="10 6"
            opacity="0.4"
          />

          {/* Decorative Gilded Corner Brackets */}
          {[
            "M22,78 L22,22 L78,22 M36,64 L36,36 L64,36",
            "M522,22 L578,22 L578,78 M536,36 L564,36 L564,64",
            "M22,782 L22,838 L78,838 M36,796 L36,824 L64,824",
            "M522,838 L578,838 L578,782 M536,824 L564,824 L564,796",
          ].map((d, i) => (
            <path key={i} d={d} fill="none" stroke={`url(#tet-gold-${side})`} strokeWidth="2.6" opacity="0.82" />
          ))}

          {/* Mirror right door so Song Long face each other symmetrically toward center crest! */}
          <g transform={isRight ? "translate(600, 0) scale(-1, 1)" : undefined}>
            {/* Hanging Glowing Red Silk Lantern */}
            <g className="maison-gentle-sway" style={{ transformOrigin: "130px 22px" }}>
              <line x1="130" y1="22" x2="130" y2="95" stroke="#F4D78B" strokeWidth="2" />
              <rect x="112" y="92" width="36" height="9" rx="2" fill="#E5B749" />
              <ellipse cx="130" cy="144" rx="44" ry="48" fill={`url(#tet-lan-${side})`} />
              <ellipse cx="130" cy="144" rx="26" ry="47" fill="none" stroke="#F4D78B" strokeWidth="1.2" opacity="0.55" />
              <rect x="118" y="132" width="24" height="24" transform="rotate(45 130 144)" fill="#F4D78B" />
              <rect x="114" y="190" width="32" height="8" rx="2" fill="#E5B749" />
              <path d="M124,198 L120,244 M128,198 L127,250 M132,198 L133,250 M136,198 L140,244" stroke="#FFD966" strokeWidth="2.2" strokeLinecap="round" />
            </g>

            {/* Majestic Flying Golden Imperial Dragon (Rồng Vàng Bay Lượn) */}
            <g
              className="maison-gentle-sway"
              style={{ transformOrigin: "300px 440px" }}
              filter="drop-shadow(0 8px 18px rgba(0,0,0,0.35))"
            >
              {/* Swirling Auspicious Golden Clouds (Mây Vàng) */}
              <path
                d="M70,640 C95,610 148,612 162,636 C188,618 242,626 250,656 C272,648 312,658 308,684 C265,698 118,698 70,672 Z"
                fill={`url(#tet-gold-${side})`}
                opacity="0.22"
              />
              <path
                d="M250,240 C276,216 322,220 338,242 C368,226 420,236 428,262 C392,276 290,276 250,256 Z"
                fill={`url(#tet-gold-${side})`}
                opacity="0.24"
              />

              {/* Sinuous Golden Dragon Tail & Body sweeping upward dynamically */}
              <path
                d="M84,710 C138,674 114,578 198,538 C286,496 346,568 384,502 C422,436 326,382 362,312 C384,268 448,274 472,312"
                fill="none"
                stroke={`url(#tet-gold-${side})`}
                strokeWidth="30"
                strokeLinecap="round"
              />
              {/* Inner luminous gold scale highlight */}
              <path
                d="M90,706 C140,672 118,582 200,542 C284,500 342,568 380,504 C416,440 326,386 362,316 C384,274 442,278 466,312"
                fill="none"
                stroke="#FFF4C2"
                strokeWidth="7"
                strokeDasharray="12 10"
                strokeLinecap="round"
                opacity="0.82"
              />
              {/* Dorsal Dragon Ridge Spikes */}
              <path
                d="M116,660 L102,642 M146,596 L128,584 M198,524 L190,502 M268,518 L272,494 M346,522 L364,508 M378,452 L400,444 M350,378 L330,368 M372,296 L362,272 M424,268 L434,244"
                stroke="#FFE38E"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              {/* Dragon Tail Flame Plume */}
              <path
                d="M84,710 C56,728 48,754 68,772 C76,750 94,740 108,754 C104,734 106,720 84,710 Z"
                fill={`url(#tet-gold-${side})`}
              />
              {/* Front & Rear Golden Claws */}
              <path
                d="M236,544 L218,584 M218,584 L204,592 M218,584 L218,600 M218,584 L232,592"
                stroke="#FFE38E"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M368,368 L412,386 M412,386 L426,378 M412,386 L426,392 M412,386 L414,402"
                stroke="#FFE38E"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Imperial Dragon Head facing toward center Crest + Flowing Mane & Whiskers */}
              <g transform="translate(468, 306) rotate(12)">
                {/* Glowing Mane */}
                <path d="M-24,-18 C-42,-36 -56,-22 -42,-4 C-60,-10 -66,8 -46,16 C-56,28 -42,40 -22,26 Z" fill="#E8B944" />
                {/* Sculpted Snout & Jaw */}
                <path d="M-22,-18 C8,-24 44,-14 58,-2 C46,8 30,10 14,8 C28,14 40,24 22,28 C2,30 -18,22 -24,10 Z" fill={`url(#tet-gold-${side})`} />
                {/* Majestic Antler Horns */}
                <path d="M-12,-18 L-28,-54 M-22,-38 L-12,-46 M-4,-18 L-10,-52 M-8,-36 L4,-44" stroke="#FFF0B0" strokeWidth="4" strokeLinecap="round" />
                {/* Fiery Eye */}
                <ellipse cx="14" cy="-6" rx="5.5" ry="3.5" fill="#7A0B0B" />
                <circle cx="15" cy="-6" r="2.2" fill="#FFF7D6" />
                {/* Long Graceful Whiskers */}
                <path d="M44,0 C74,-18 96,-4 106,16 M42,8 C72,18 86,38 74,56" fill="none" stroke="#FFE699" strokeWidth="2.4" strokeLinecap="round" />
              </g>
              {/* Flaming Golden Pearl (Châu Ngọc) */}
              <g transform="translate(534, 240)">
                <circle r="22" fill="rgba(255,222,115,0.28)" />
                <circle r="12" fill="#FFF2B8" stroke="#E5B749" strokeWidth="2" />
                <path d="M0,-24 L4,-14 L0,-18 L-4,-14 Z M18,-14 L10,-8 M-18,-14 L-10,-8" stroke="#FFD966" strokeWidth="2" strokeLinecap="round" />
              </g>
            </g>

            {/* Blooming Hoa Mai Vàng & Hoa Đào Hồng Clusters */}
            {[
              { x: 95, y: 745, s: 1.25, c: "#FFD966" },
              { x: 165, y: 775, s: 1.0, c: "#F6C23E" },
              { x: 235, y: 745, s: 0.9, c: "#F7A6BE" },
              { x: 460, y: 120, s: 1.15, c: "#FFD966" },
              { x: 515, y: 165, s: 0.95, c: "#F7A6BE" },
              { x: 395, y: 95, s: 0.85, c: "#F6C23E" },
            ].map((fl, i) => (
              <g key={i} transform={`translate(${fl.x}, ${fl.y}) scale(${fl.s})`}>
                {[0, 72, 144, 216, 288].map((ang) => (
                  <ellipse key={ang} cx="0" cy="-10" rx="7" ry="9.5" fill={fl.c} transform={`rotate(${ang})`} opacity="0.92" />
                ))}
                <circle r="4" fill="#A61414" />
              </g>
            ))}
          </g>
        </svg>
      </div>
    );
  }

  // 2. GIÁNG SINH (NOËL) — Left Door: Joyful Snowman + Christmas Tree + Candy Canes | Right Door: Flying Santa Reindeer Sleigh + Crescent Moon + Ornaments
  if (theme === "christmas") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 600 860" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <linearGradient id={`xmas-gold-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF5CC" />
              <stop offset="50%" stopColor="#E4B852" />
              <stop offset="100%" stopColor="#9A6E1C" />
            </linearGradient>
            <radialGradient id={`xmas-snow-${side}`} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="72%" stopColor="#E6F0F8" />
              <stop offset="100%" stopColor="#BACDE0" />
            </radialGradient>
            <radialGradient id={`xmas-moon-${side}`} cx="40%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#FFF8DC" />
              <stop offset="65%" stopColor="#F4D27A" />
              <stop offset="100%" stopColor="#C99738" />
            </radialGradient>
            <linearGradient id={`xmas-tree-${side}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2A7A54" />
              <stop offset="55%" stopColor="#174D34" />
              <stop offset="100%" stopColor="#0C2D1E" />
            </linearGradient>
          </defs>

          {/* Gilded Art Deco Noël Door Borders */}
          <rect x="22" y="22" width="556" height="816" fill="none" stroke={`url(#xmas-gold-${side})`} strokeWidth="2" opacity="0.55" />
          <rect x="34" y="34" width="532" height="792" fill="none" stroke={`url(#xmas-gold-${side})`} strokeWidth="0.9" strokeDasharray="8 6" opacity="0.35" />

          {/* Twinkling Starfield & Falling Snowflakes */}
          {[
            [90, 95, 10], [210, 140, 7], [380, 90, 12], [490, 175, 8],
            [130, 265, 6], [440, 290, 9], [110, 680, 7], [470, 710, 10],
            [295, 195, 6], [520, 420, 8], [80, 450, 7], [310, 750, 9],
          ].map(([cx, cy, r], i) => (
            <g key={i} transform={`translate(${cx}, ${cy})`} stroke="#FFF7DC" strokeWidth="1.5" opacity="0.78">
              <line x1="0" y1={-r} x2="0" y2={r} />
              <line x1={-r} y1="0" x2={r} y2="0" />
              <line x1={-r * 0.65} y1={-r * 0.65} x2={r * 0.65} y2={r * 0.65} />
              <line x1={r * 0.65} y1={-r * 0.65} x2={-r * 0.65} y2={r * 0.65} />
              <circle r="2" fill="#FFF7DC" stroke="none" />
            </g>
          ))}

          {/* Snowy Ground Hill at bottom of door */}
          <path d="M0,760 Q180,715 360,745 T600,735 L600,860 L0,860 Z" fill="#EDF4FA" opacity="0.14" />

          {!isRight ? (
            /* LEFT DOOR: Cheerful Artisan Snowman (Người Tuyết Noel) + Sparkling Christmas Tree + Candy Cane + Gifts */
            <g>
              {/* Sparkling Snow-Dusted Christmas Tree */}
              <g transform="translate(135, 315)" filter="drop-shadow(0 10px 18px rgba(0,0,0,0.35))">
                <rect x="-14" y="340" width="28" height="44" rx="3" fill="#5A341C" />
                <polygon points="0,0 -78,135 78,135" fill={`url(#xmas-tree-${side})`} />
                <polygon points="0,80 -102,240 102,240" fill={`url(#xmas-tree-${side})`} />
                <polygon points="0,170 -124,350 124,350" fill={`url(#xmas-tree-${side})`} />
                {/* Golden Garland Ribbons */}
                <path d="M-46,98 Q0,126 48,104 M-74,196 Q0,232 76,204 M-96,296 Q0,336 98,304" fill="none" stroke="#F4D78B" strokeWidth="3.5" opacity="0.88" />
                {/* Tree Baubles */}
                {[[-24, 96, "#E63946"], [26, 114, "#FFD966"], [-48, 198, "#FFD966"], [12, 182, "#E63946"], [54, 214, "#E63946"], [-66, 294, "#E63946"], [0, 274, "#FFD966"], [68, 306, "#FFD966"]].map(([bx, by, bc], idx) => (
                  <circle key={idx} cx={bx as number} cy={by as number} r="9" fill={bc as string} />
                ))}
                {/* Glowing Tree Topper Star */}
                <path d="M0,-28 L7,-8 L28,-8 L11,5 L17,25 L0,13 L-17,25 L-11,5 L-28,-8 L-7,-8 Z" fill="#FFE699" />
              </g>

              {/* Adorable Joyful Snowman (Người Tuyết Noel) — outer translate, inner sway so CSS rotate never overrides SVG translate */}
              <g transform="translate(380, 480)" filter="drop-shadow(0 12px 20px rgba(0,0,0,0.35))">
                <g className="maison-gentle-sway" style={{ transformOrigin: "0px 210px" }}>
                {/* Snowball Base, Torso & Head */}
                <circle cx="0" cy="185" r="76" fill={`url(#xmas-snow-${side})`} />
                <circle cx="0" cy="82" r="56" fill={`url(#xmas-snow-${side})`} />
                <circle cx="0" cy="-6" r="42" fill={`url(#xmas-snow-${side})`} />
                {/* Coal Buttons */}
                <circle cx="0" cy="66" r="5.5" fill="#1C242B" />
                <circle cx="0" cy="90" r="5.5" fill="#1C242B" />
                <circle cx="0" cy="114" r="5.5" fill="#1C242B" />
                {/* Warm Stick Arms + Glowing Lantern */}
                <path d="M-50,74 L-108,36 M-88,48 L-98,26" stroke="#6B3E22" strokeWidth="7" strokeLinecap="round" />
                <path d="M50,74 L106,44 M84,56 L98,36" stroke="#6B3E22" strokeWidth="7" strokeLinecap="round" />
                {/* Glowing Golden Lantern held by Snowman */}
                <g transform="translate(106, 48)">
                  <circle cx="0" cy="24" r="30" fill="rgba(255,217,102,0.28)" />
                  <rect x="-11" y="10" width="22" height="28" rx="3" fill="#FFD966" stroke="#9A6E1C" strokeWidth="2.5" />
                  <path d="M-13,10 L0,0 L13,10 Z" fill="#9A6E1C" />
                </g>
                {/* Lush Crimson Scarf with Gold Trim */}
                <path d="M-40,26 Q0,44 40,26 Q38,44 0,50 Q-38,44 -40,26 Z" fill="#C9182B" />
                <path d="M16,38 L34,96 L12,102 L2,44 Z" fill="#A61020" />
                <line x1="12" y1="90" x2="31" y2="86" stroke="#F4D78B" strokeWidth="3.5" />
                {/* Face: Glossy Eyes, Rosy Cheeks, Carrot Nose & Happy Smile */}
                <circle cx="-14" cy="-14" r="4.5" fill="#181C20" />
                <circle cx="14" cy="-14" r="4.5" fill="#181C20" />
                <ellipse cx="-24" cy="-3" rx="6" ry="3.5" fill="#F28482" opacity="0.55" />
                <ellipse cx="24" cy="-3" rx="6" ry="3.5" fill="#F28482" opacity="0.55" />
                {/* Carrot Nose */}
                <polygon points="0,-6 34,2 0,6" fill="#F27A24" />
                {/* Smile dots */}
                <path d="M-14,10 Q0,20 14,10" fill="none" stroke="#181C20" strokeWidth="3" strokeLinecap="round" />
                {/* Classic Velvet Top Hat with Red Ribbon & Holly */}
                <rect x="-52" y="-44" width="104" height="12" rx="6" fill="#161C22" />
                <rect x="-34" y="-98" width="68" height="58" rx="4" fill="#161C22" />
                <rect x="-34" y="-56" width="68" height="12" fill="#C9182B" />
                <circle cx="18" cy="-50" r="5" fill="#E63946" />
                <circle cx="26" cy="-52" r="4.2" fill="#2A9D8F" />
                </g>
              </g>

              {/* Wrapped Gold & Crimson Gift Boxes at feet */}
              <g transform="translate(195, 650)">
                <rect x="0" y="16" width="64" height="54" rx="4" fill="#E4B852" stroke="#8C5F14" strokeWidth="2" />
                <rect x="26" y="16" width="12" height="54" fill="#C9182B" />
                <rect x="0" y="37" width="64" height="11" fill="#C9182B" />
                <path d="M32,16 C16,-4 4,8 22,17 M32,16 C48,-4 60,8 42,17" fill="none" stroke="#C9182B" strokeWidth="4.5" strokeLinecap="round" />
              </g>
            </g>
          ) : (
            /* RIGHT DOOR: Glowing Crescent Moon + Santa's Golden Reindeer Sleigh + Candy Canes + Hanging Baubles */
            <g>
              {/* Luminous Champagne Crescent Moon */}
              <g transform="translate(410, 210)">
                <circle r="118" fill="rgba(244,215,139,0.16)" />
                <path
                  d="M28,-82 A82,82 0 1,0 28,82 A62,62 0 1,1 28,-82 Z"
                  fill={`url(#xmas-moon-${side})`}
                  fillRule="evenodd"
                  filter="drop-shadow(0 0 22px rgba(244,215,139,0.55))"
                />
                <circle cx="-18" cy="0" r="58" fill={`url(#xmas-moon-${side})`} opacity="0.22" />
              </g>

              {/* Flying Santa Sleigh & Reindeer Silhouette Soaring Across Moon */}
              <g transform="translate(70, 235) rotate(-8) scale(1.38)" fill={`url(#xmas-gold-${side})`} filter="drop-shadow(0 6px 14px rgba(0,0,0,0.4))">
                <path d="M84,36 Q155,44 218,32 Q256,28 296,26" fill="none" stroke="#FFE699" strokeWidth="1.4" />
                <path d="M14,62 C26,64 78,64 94,58 C100,55 103,48 98,46 C94,45 91,50 88,54 C74,58 32,58 18,56 Z" />
                <path d="M22,55 C20,40 26,30 34,30 C44,30 46,42 58,42 C72,42 82,34 92,38 C90,48 84,55 76,55 Z" />
                <ellipse cx="40" cy="30" rx="11" ry="9" />
                <circle cx="62" cy="24" r="5.5" />
                <path d="M55,21 C57,13 67,12 72,18 L66,19 Z" />
                <path d="M55,39 C56,30 68,29 72,38 Z" />
                {[{ tx: 148, ty: 18 }, { tx: 214, ty: 12 }, { tx: 280, ty: 8 }].map((r, idx) => (
                  <g key={idx} transform={`translate(${r.tx}, ${r.ty})`}>
                    <path d="M8,28 C16,22 30,22 38,26 C42,20 45,14 50,12 C54,11 56,14 53,17 C49,19 46,24 44,30 C35,34 18,34 10,32 Z" />
                    <path d="M46,12 L42,4 M49,11 L50,3" stroke="#FFE699" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M14,31 L4,42 M18,32 L13,44 M36,30 L47,40 M40,29 L52,34" stroke={`url(#xmas-gold-${side})`} strokeWidth="2.6" strokeLinecap="round" />
                    {idx === 2 && <circle cx="55.5" cy="15.5" r="2.8" fill="#FF3B4E" />}
                  </g>
                ))}
              </g>

              {/* Hanging Festive Baubles & Candy Cane */}
              <g className="maison-gentle-sway" style={{ transformOrigin: "170px 22px" }}>
                <line x1="170" y1="22" x2="170" y2="112" stroke="#F4D78B" strokeWidth="2" />
                <circle cx="170" cy="144" r="32" fill="#C9182B" stroke="#F4D78B" strokeWidth="2" />
                <path d="M170,126 L175,139 L188,144 L175,149 L170,162 L165,149 L152,144 L165,139 Z" fill="#FFE699" />
              </g>
              <g transform="translate(360, 480) rotate(-14)" filter="drop-shadow(0 8px 14px rgba(0,0,0,0.35))">
                <path d="M34,155 L34,42 C34,10 82,10 82,42" fill="none" stroke="#FFFFFF" strokeWidth="20" strokeLinecap="round" />
                <path d="M34,155 L34,42 C34,10 82,10 82,42" fill="none" stroke="#C9182B" strokeWidth="20" strokeDasharray="18 18" strokeLinecap="round" />
              </g>
              {/* Snowy Pine Silhouette along lower edge */}
              <g transform="translate(210, 560)" opacity="0.88">
                <polygon points="0,0 -65,160 65,160" fill={`url(#xmas-tree-${side})`} />
                <polygon points="95,40 40,175 150,175" fill="#123E29" />
              </g>
            </g>
          )}
        </svg>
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
