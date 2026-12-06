# Minh Tiến Fashion — Parisian Haute Couture Maison Design System

Product type: Luxury Vietnamese menswear Maison (`minh-tien-fashion`).  
Aesthetic: **Maison Daylight (Light, default) ↔ Maison Nocturne (Dark)** — inspired by Dior & Louis Vuitton flagship ateliers: pure museum gallery white, warm Parisian limestone, stark ink typography, understated antique taupe-bronze (`#8C7853` / `#C5B392`) accents, razor-clean 1px hairline geometry, and a single-`rAF` Scrolltide kinetic scroll engine.

---

## 1. Dual-Theme Color Tokens (RGB Triplet Variables)

All surface, text, border, and accent colors resolve through CSS custom properties on `:root, [data-theme="light"]` and `[data-theme="dark"]` (set server-side from cookie `mtf_theme` to prevent FOUC and keep CSP strict).

### Light Mode — Maison Daylight (`[data-theme="light"]`, default)
| Semantic Token | Hex | RGB Triplet | Usage |
| --- | --- | --- | --- |
| `canvas` | `#FFFFFF` | `255 255 255` | Pure museum gallery white canvas |
| `elevated` | `#F7F5F0` | `247 245 240` | Warm Parisian limestone bands |
| `surface` | `#FAF9F6` | `250 249 246` | Gallery plinths, cards, drawers |
| `subtle` | `#EFECE5` | `239 236 229` | Input wells, subtle interactive areas |
| `fg` | `#0A0A0B` | `10 10 11` | Stark Parisian ink headlines & labels |
| `fg-secondary` | `#444448` | `68 68 72` | Body copy, descriptions (≥4.5:1) |
| `fg-muted` | `#706E6A` | `112 110 106` | Mono telemetry, captions, placeholders (≥4.8:1) |
| `cta` | `#0A0A0B` | `10 10 11` | Primary solid CTA fill |
| `cta-fg` | `#FFFFFF` | `255 255 255` | Primary CTA label |
| `accent` / `bronze` | `#8C7853` | `140 120 83` | Understated Antique Parisian Taupe-Bronze |
| `accent-bright` | `#A8946E` | `168 148 110` | Subtle hover bronze |
| `accent-deep` | `#6B5A3C` | `107 90 60` | Pressed bronze |
| `line` | — | `rgba(10, 10, 11, 0.10)` | Architectural 1px hairline border |
| `line-strong` | — | `rgba(10, 10, 11, 0.28)` | Secondary button & focus borders |
| `tint` | — | `rgba(10, 10, 11, 0.04)` | Subtle hover wash |

### Dark Mode — Maison Nocturne (`[data-theme="dark"]`)
| Semantic Token | Hex | RGB Triplet | Usage |
| --- | --- | --- | --- |
| `canvas` | `#0A0A0B` | `10 10 11` | Deep Parisian velvet noir canvas |
| `elevated` | `#111113` | `17 17 19` | Elevated sections, footer anchor |
| `surface` | `#161619` | `22 22 25` | Cards, drawers, modals |
| `subtle` | `#1F1F23` | `31 31 35` | Input wells, subtle hover fills |
| `fg` | `#F7F5F0` | `247 245 240` | Warm limestone alabaster text |
| `fg-secondary` | `#B8B4AC` | `184 180 172` | Body copy, descriptions |
| `fg-muted` | `#8A867E` | `138 134 126` | Mono telemetry, metadata |
| `cta` | `#F7F5F0` | `247 245 240` | Primary solid CTA fill |
| `cta-fg` | `#0A0A0B` | `10 10 11` | Primary CTA label |
| `accent` / `bronze` | `#C5B392` | `197 179 146` | Pale muted Parisian champagne-bronze (zero glow) |
| `accent-bright` | `#DACBB0` | `218 203 176` | Hover bronze |
| `accent-deep` | `#968464` | `150 132 100` | Pressed bronze |
| `line` | — | `rgba(247, 245, 240, 0.12)` | Architectural 1px hairline border |
| `line-strong` | — | `rgba(247, 245, 240, 0.28)` | Secondary borders |
| `tint` | — | `rgba(247, 245, 240, 0.06)` | Subtle hover wash |

---

## 2. Typography & Maison Header

- **Display (`--font-display`)**: `Cormorant Garamond` (weights 400, 500, 600, 700, normal & italic) — editorial titles, centered `MINH TIẾN` Maison wordmark (`tracking-[0.3em] uppercase`).
- **UI & Body (`--font-sans`)**: `Plus Jakarta Sans` — crisp Vietnamese diacritics, UI controls.
- **Mono (`--font-mono`)**: `JetBrains Mono` — SKU codes, specs, GSM readouts, prices (`tabular-nums`).
- **Edge-to-Edge Wordmarks**: Measured strictly via `fitText(el)` (`apps/web/src/lib/scroll-engine.ts`), never `vw`.

---

## 3. Architectural Razor Geometry & Scrolltide Engine

- **Sharp Maison Framing**: `2px` radius (`rounded-[2px]`) on cards, buttons, inputs, and chips; `1px solid var(--border-line)` hairlines; ZERO drop-shadow halos or glowing pills.
- **Scroll Engine**: `scroll-math.ts` (`clamp`, `lerp`, `range`, `smoothstep`, `easeOutCubic`, `pinProgress`) + `scroll-engine.ts` (`startScroll`, `onFrame`, `drive`, `scrollToTarget`, `fitText`).
- **Sticky Rule**: `overflow-x: clip` on `html, body` (NEVER `overflow-x: hidden`), and `PageTransition` animates `opacity` only so `position: sticky` pins cleanly.

---

## 4. Anti-Patterns (Strictly Forbidden)

- **ZERO** glowing gold/amber halos, red streetwear accents, or purple/violet gradients.
- **ZERO** bulky `rounded-2xl` / `rounded-3xl` SaaS boxes or floating pill navs.
- **ZERO** hardcoded `border-white/*`, `bg-white/*`, `text-white`, or `#faf7f1` / `#050609` in theme-aware components.
- **ZERO** `scale(0)` or `transition: all`.
