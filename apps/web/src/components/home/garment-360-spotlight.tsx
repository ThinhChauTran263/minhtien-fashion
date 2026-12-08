"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  RotateCw,
  Search,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  MONOGRAM_THREADS,
  getMonogramFontClass,
  sanitizeMonogramText,
  type MonogramConfig,
} from "@/components/product/atelier-monogram-studio";
import { resolveColorHex, type ProductCardData } from "@/components/product/product-card";
import { localizeColorName, localizeProductMaterial } from "@/lib/catalog-i18n";
import { TURNTABLE_ANGLES, type TurntableAngle } from "@/lib/catalog-media";
import { cn, formatPrice } from "@/lib/utils";

export interface Garment360SpotlightItem {
  slug: string;
  lookCode: string;
  watermark: string;
  title: string;
  price: number;
  basePrice: number;
  hasSale: boolean;
  colors: string[];
  sizes: string[];
  turntableFrames: Record<TurntableAngle, string>;
  fabricSpec: string;
  product: ProductCardData;
}

interface Garment360SpotlightProps {
  item: Garment360SpotlightItem;
  isDark: boolean;
  selectedColor: string | null;
  onSelectColor: (color: string) => void;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  addedFeedback: boolean;
  monogramEnabled: boolean;
  onToggleMonogram: (enabled: boolean) => void;
  monogram: MonogramConfig;
  onChangeMonogram: (next: MonogramConfig) => void;
  onAddToBag: () => void;
  onClose: () => void;
}

function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function getShortestDelta(fromDeg: number, toDeg: number): number {
  let diff = normalizeAngle(toDeg) - normalizeAngle(fromDeg);
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff;
}

function getAngleLabel(snapped: TurntableAngle, locale: string): string {
  switch (snapped) {
    case 0:
      return locale === "en" ? "FRONT" : "MẶT TRƯỚC";
    case 45:
    case 315:
      return locale === "en" ? "FRONT 3/4" : "GÓC 45° TRƯỚC";
    case 90:
    case 270:
      return locale === "en" ? "SIDE PROFILE" : "CẠNH SƯỜN";
    case 135:
    case 225:
      return locale === "en" ? "REAR 3/4" : "GÓC SAU";
    case 180:
      return locale === "en" ? "BACK" : "MẶT SAU";
  }
}

export function Garment360Spotlight({
  item,
  isDark,
  selectedColor,
  onSelectColor,
  selectedSize,
  onSelectSize,
  addedFeedback,
  monogramEnabled,
  onToggleMonogram,
  monogram,
  onChangeMonogram,
  onAddToBag,
  onClose,
}: Garment360SpotlightProps) {
  const locale = useLocale();
  const tDetail = useTranslations("productDetail");
  const reducedMotion = useReducedMotion();

  const [angleDeg, setAngleDeg] = useState<number>(0);
  const [loupeActive, setLoupeActive] = useState(false);
  const [loupePoint, setLoupePoint] = useState<{
    visible: boolean;
    xPct: number;
    yPct: number;
    px: number;
    py: number;
  }>({ visible: false, xPct: 50, yPct: 42, px: 160, py: 180 });

  const stageRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef<number>(0);
  const targetAngleRef = useRef<number | null>(null);
  const velocityRef = useRef<number>(0);
  const glideLastXRef = useRef<number | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastX: number;
    lastT: number;
  }>({ active: false, pointerId: null, lastX: 0, lastT: 0 });
  const rafRef = useRef<number | null>(null);

  // Sync angle when switching rack garment
  useEffect(() => {
    angleRef.current = 0;
    targetAngleRef.current = null;
    velocityRef.current = 0;
    setAngleDeg(0);
    setLoupeActive(false);
  }, [item.slug]);

  // On-demand smooth inertial + quick-jump animation loop (0% CPU when idle!)
  const startAnimRef = useRef<() => void>(() => {});

  useEffect(() => {
    let active = true;
    let lastTs = performance.now();

    const step = (now: number) => {
      if (!active) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min(Math.max((now - lastTs) / 16.6667, 0.25), 2.5);
      lastTs = now;
      let keepRunning = false;

      if (targetAngleRef.current !== null) {
        const diff = targetAngleRef.current - angleRef.current;
        if (Math.abs(diff) < 0.35 || reducedMotion) {
          angleRef.current = targetAngleRef.current;
          targetAngleRef.current = null;
          setAngleDeg(angleRef.current);
        } else {
          const factor = 1 - Math.pow(0.78, dt);
          angleRef.current += diff * factor;
          setAngleDeg(angleRef.current);
          keepRunning = true;
        }
      } else if (!dragRef.current.active && Math.abs(velocityRef.current) > 0.04) {
        angleRef.current += velocityRef.current * dt;
        velocityRef.current *= Math.pow(0.92, dt);
        setAngleDeg(angleRef.current);
        keepRunning = Math.abs(velocityRef.current) > 0.04;
      } else {
        velocityRef.current = 0;
      }

      if (keepRunning) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    startAnimRef.current = () => {
      if (active && rafRef.current === null) {
        lastTs = performance.now();
        rafRef.current = window.requestAnimationFrame(step);
      }
    };

    return () => {
      active = false;
      startAnimRef.current = () => {};
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [reducedMotion]);

  const jumpToAngle = useCallback(
    (destDeg: number) => {
      velocityRef.current = 0;
      const delta = getShortestDelta(angleRef.current, destDeg);
      if (reducedMotion) {
        angleRef.current = angleRef.current + delta;
        targetAngleRef.current = null;
        setAngleDeg(angleRef.current);
      } else {
        targetAngleRef.current = angleRef.current + delta;
        startAnimRef.current();
      }
    },
    [reducedMotion]
  );

  const updateLoupePosition = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const py = Math.max(0, Math.min(rect.height, clientY - rect.top));
    setLoupePoint({
      visible: true,
      xPct: (px / rect.width) * 100,
      yPct: (py / rect.height) * 100,
      px,
      py,
    });
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (loupeActive) {
      updateLoupePosition(e.clientX, e.clientY);
      return;
    }
    if (e.button > 0) return;
    targetAngleRef.current = null;
    velocityRef.current = 0;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastT: performance.now(),
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic event environments
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (loupeActive) {
      updateLoupePosition(e.clientX, e.clientY);
      return;
    }

    if (dragRef.current.active) {
      const now = performance.now();
      const dx = e.clientX - dragRef.current.lastX;
      const dt = Math.max(8, now - dragRef.current.lastT);
      const degDelta = dx * 0.85;
      angleRef.current += degDelta;
      velocityRef.current = (degDelta / dt) * 16;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastT = now;
      setAngleDeg(angleRef.current);
      return;
    }

    // Mouse hover-glide smoothly scrubs 360 degrees across viewport
    if (e.pointerType === "mouse") {
      if (glideLastXRef.current === null) {
        glideLastXRef.current = e.clientX;
        return;
      }
      const dx = e.clientX - glideLastXRef.current;
      glideLastXRef.current = e.clientX;
      if (Math.abs(dx) > 0 && Math.abs(dx) < 280) {
        targetAngleRef.current = null;
        angleRef.current += dx * 0.65;
        setAngleDeg(angleRef.current);
      }
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.pointerId === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic event environments
      }
    }
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    if (Math.abs(velocityRef.current) > 0.04) {
      startAnimRef.current();
    }
  };

  const normDeg = normalizeAngle(angleDeg);
  const snappedIndex = Math.round(normDeg / 45) % 8;
  const snappedAngle = TURNTABLE_ANGLES[snappedIndex] ?? 0;
  const microRotateY = reducedMotion
    ? 0
    : Math.max(-7, Math.min(7, getShortestDelta(snappedAngle, normDeg) * 0.28));
  const activeFrameSrc = item.turntableFrames[snappedAngle];

  // Monogram front/back visibility & 3D perspective alignment
  const monogramText = monogram.text.trim();
  const isFrontAngle =
    snappedAngle === 0 || snappedAngle === 45 || snappedAngle === 315;
  const isBackAngle =
    snappedAngle === 135 || snappedAngle === 180 || snappedAngle === 225;
  const showMonogramOverlay =
    monogramEnabled &&
    monogramText.length > 0 &&
    ((monogram.placement === "chest" && isFrontAngle) ||
      (monogram.placement === "collar" && isBackAngle));

  let monogramPositionClass = "left-[57%] top-[33%]";
  let monogramTransform = "translate(-50%, -50%)";
  if (monogram.placement === "chest") {
    if (snappedAngle === 45) {
      monogramPositionClass = "left-[61%] top-[34%]";
      monogramTransform = "translate(-50%, -50%) perspective(360px) rotateY(18deg) scaleX(0.92)";
    } else if (snappedAngle === 315) {
      monogramPositionClass = "left-[50%] top-[34%]";
      monogramTransform = "translate(-50%, -50%) perspective(360px) rotateY(-18deg) scaleX(0.92)";
    }
  } else {
    if (snappedAngle === 180) {
      monogramPositionClass = "left-[50%] top-[21%]";
    } else if (snappedAngle === 135) {
      monogramPositionClass = "left-[54%] top-[21%]";
      monogramTransform = "translate(-50%, -50%) perspective(360px) rotateY(16deg) scaleX(0.92)";
    } else if (snappedAngle === 225) {
      monogramPositionClass = "left-[46%] top-[21%]";
      monogramTransform = "translate(-50%, -50%) perspective(360px) rotateY(-16deg) scaleX(0.92)";
    }
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[1.02fr_0.98fr] md:gap-8">
      {/* Left: 8-Angle 360° Turntable Stage + Compass Ruler + 2.5x Loupe */}
      <div className="flex flex-col items-center gap-3">
        {/* Top Stage Bar: Live Degree Readout + 2.5x Loupe Toggle */}
        <div className="flex w-full items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-[2px] border border-line bg-elevated px-3 py-1.5 font-mono text-[11px] font-medium tabular-nums text-fg">
            <RotateCw className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
            <span data-testid="spotlight-360-degree">
              {Math.round(normDeg)}° · {getAngleLabel(snappedAngle, locale)}
            </span>
          </div>

          <button
            type="button"
            data-testid="spotlight-loupe-toggle"
            aria-pressed={loupeActive}
            onClick={() => {
              const next = !loupeActive;
              setLoupeActive(next);
              if (next) {
                const el = stageRef.current;
                const w = el?.clientWidth ?? 320;
                const h = el?.clientHeight ?? 416;
                setLoupePoint({
                  visible: true,
                  xPct: 50,
                  yPct: 42,
                  px: w * 0.5,
                  py: h * 0.42,
                });
              } else {
                setLoupePoint((prev) => ({ ...prev, visible: false }));
              }
            }}
            className={cn(
              "inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border px-3.5 font-mono text-[11px] font-medium uppercase tracking-wider transition-colors",
              loupeActive
                ? "border-cta bg-cta text-cta-fg"
                : "border-line bg-elevated text-fg-secondary hover:border-line-strong hover:text-fg"
            )}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === "en" ? "2.5× Loupe" : "Soi vải 2.5×"}</span>
          </button>
        </div>

        {/* Interactive 360° Garment Viewport */}
        <div
          ref={stageRef}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          onPointerLeave={() => {
            glideLastXRef.current = null;
            if (loupeActive) {
              setLoupePoint((prev) => ({ ...prev, visible: false }));
            }
          }}
          onPointerEnter={(e) => {
            glideLastXRef.current = e.clientX;
            if (loupeActive) {
              updateLoupePosition(e.clientX, e.clientY);
            }
          }}
          className={cn(
            "relative mx-auto aspect-[10/13] w-full max-w-[300px] select-none overflow-hidden rounded-[2px] sm:max-w-[330px]",
            loupeActive
              ? "cursor-crosshair"
              : "cursor-grab touch-pan-y active:cursor-grabbing"
          )}
          style={{ perspective: "1100px" }}
        >
          {/* Ambient Turntable Floor Reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 bottom-3 h-7 rounded-full blur-md"
            style={{
              background: isDark
                ? "radial-gradient(ellipse at center, rgba(197, 179, 146, 0.22) 0%, transparent 72%)"
                : "radial-gradient(ellipse at center, rgba(28, 26, 23, 0.22) 0%, transparent 72%)",
            }}
          />

          {/* 8 Mounted Eager WebP Turntable Frames + Continuous Micro RotateY */}
          <div
            className="relative h-full w-full will-change-transform"
            style={{
              transform: `rotateY(${microRotateY.toFixed(2)}deg)`,
              filter: isDark
                ? "drop-shadow(0 26px 32px rgba(0, 0, 0, 0.72))"
                : "drop-shadow(0 22px 28px rgba(10, 10, 11, 0.20))",
            }}
          >
            {TURNTABLE_ANGLES.map((deg) => {
              const isActive = deg === snappedAngle;
              return (
                <Image
                  key={deg}
                  src={item.turntableFrames[deg]}
                  alt={isActive ? `${item.title} ${deg}°` : ""}
                  aria-hidden={!isActive}
                  fill
                  loading="eager"
                  sizes="(min-width: 768px) 330px, 85vw"
                  className={cn(
                    "pointer-events-none object-contain object-top transition-opacity duration-100",
                    isActive ? "opacity-100" : "opacity-0"
                  )}
                />
              );
            })}

            {/* Live Stitched Monogram Overlay Synced to Front (0/45/315) & Back (135/180/225) */}
            <AnimatePresence>
              {showMonogramOverlay && (
                <motion.div
                  key={`spotlight-monogram-${monogram.placement}-${snappedAngle}`}
                  data-testid="spotlight-monogram-overlay"
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  style={{ transform: monogramTransform }}
                  className={cn(
                    "pointer-events-none absolute z-20 select-none",
                    monogramPositionClass
                  )}
                >
                  <div className="rounded-[2px] border border-dashed border-bronze/40 bg-transparent px-2 py-0.5">
                    <span
                      className={cn(
                        "block text-center text-sm font-medium leading-none",
                        getMonogramFontClass(monogram.font)
                      )}
                      style={{
                        color: monogram.colorHex,
                        textShadow:
                          "0 1px 1px rgba(0,0,0,0.45), 0 -0.5px 0 rgba(255,255,255,0.28)",
                      }}
                    >
                      {monogramText}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 2.5x Circular Optical Fabric Loupe Lens */}
          {loupeActive && loupePoint.visible && (
            <div
              data-testid="spotlight-loupe-lens"
              aria-hidden="true"
              className="pointer-events-none absolute z-30 h-[156px] w-[156px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border border-bronze/80 bg-elevated shadow-2xl ring-1 ring-bronze/30"
              style={{
                left: `${loupePoint.px}px`,
                top: `${loupePoint.py}px`,
                backgroundImage: `url(${activeFrameSrc})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "250%",
                backgroundPosition: `${loupePoint.xPct}% ${loupePoint.yPct}%`,
              }}
            >
              <div className="absolute inset-x-0 bottom-2 text-center">
                <span className="whitespace-nowrap rounded-[2px] bg-canvas/90 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-fg">
                  2.5×
                </span>
              </div>
            </div>
          )}

          {/* Bottom Hairline Telemetry Pill */}
          <div className="pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-[2px] border border-line bg-surface/90 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-fg-secondary backdrop-blur-md">
            {loupeActive
              ? item.fabricSpec
              : locale === "en"
                ? "Glide or Drag 360°"
                : "Rê hoặc Kéo để xoay 360°"}
          </div>
        </div>

        {/* Hairline Compass Ruler + Quick-Jump Degree Buttons */}
        <div className="w-full max-w-[330px] space-y-2.5">
          <div className="relative flex items-center justify-between border-t border-line pt-2">
            {TURNTABLE_ANGLES.map((deg) => {
              const active = deg === snappedAngle;
              return (
                <button
                  key={deg}
                  type="button"
                  onClick={() => jumpToAngle(deg)}
                  aria-label={`${deg}°`}
                  className="flex min-h-[28px] flex-col items-center justify-center px-1"
                >
                  <span
                    className={cn(
                      "block w-[1.5px] transition-[height,background-color] duration-150",
                      active ? "h-3 bg-bronze" : "h-1.5 bg-line-strong"
                    )}
                  />
                  <span
                    className={cn(
                      "mt-1 font-mono text-[9px] tabular-nums",
                      active ? "font-semibold text-bronze" : "text-fg-muted"
                    )}
                  >
                    {deg}°
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              data-testid="angle-btn-0"
              onClick={() => jumpToAngle(0)}
              aria-pressed={snappedAngle === 0}
              className={cn(
                "min-h-[44px] rounded-[2px] border px-2 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors",
                snappedAngle === 0
                  ? "border-cta bg-cta text-cta-fg"
                  : "border-line bg-elevated text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              {locale === "en" ? "Front" : "Mặt trước"}
            </button>
            <button
              type="button"
              data-testid="angle-btn-90"
              onClick={() => jumpToAngle(90)}
              aria-pressed={snappedAngle === 90}
              className={cn(
                "min-h-[44px] rounded-[2px] border px-2 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors",
                snappedAngle === 90
                  ? "border-cta bg-cta text-cta-fg"
                  : "border-line bg-elevated text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              {locale === "en" ? "Side" : "Cạnh sườn"}
            </button>
            <button
              type="button"
              data-testid="angle-btn-180"
              onClick={() => jumpToAngle(180)}
              aria-pressed={snappedAngle === 180}
              className={cn(
                "min-h-[44px] rounded-[2px] border px-2 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors",
                snappedAngle === 180
                  ? "border-cta bg-cta text-cta-fg"
                  : "border-line bg-elevated text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              {locale === "en" ? "Back" : "Mặt sau"}
            </button>
          </div>
        </div>
      </div>

      {/* Right: Maison Spec Panel + Compact Monogram Personalization + CTA */}
      <motion.div
        data-testid="rack-spotlight-modal"
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4"
      >
        <div className="border-b border-line pb-3.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
            {item.lookCode} · {item.watermark}
          </p>
          <h3 className="mt-1 font-display text-3xl font-medium leading-tight text-fg sm:text-4xl">
            {item.title}
          </h3>
          <div className="mt-2.5 flex items-baseline gap-3 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-fg">
              {formatPrice(item.price)}
            </span>
            {item.hasSale && (
              <span className="text-sm text-fg-muted line-through">
                {formatPrice(item.basePrice)}
              </span>
            )}
          </div>
          <p className="mt-1 font-mono text-xs text-fg-secondary">
            {localizeProductMaterial(item.slug, item.product.material ?? item.fabricSpec, locale)}
          </p>
        </div>

        {/* Interactive Color Swatches */}
        <div>
          <p className="mb-1.5 font-mono text-xs uppercase tracking-wider text-fg-secondary">
            {tDetail("colorLabel")}:{" "}
            <span className="text-fg">{localizeColorName(selectedColor, locale)}</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {item.colors.map((color, idx) => {
              const hex = item.product.variants?.find((v) => v.color === color)?.colorHex;
              const active = selectedColor === color;
              const colorLabel = localizeColorName(color, locale);
              return (
                <button
                  key={color}
                  type="button"
                  data-testid={`rack-swatch-${idx}`}
                  onClick={() => onSelectColor(color)}
                  aria-label={colorLabel}
                  title={colorLabel}
                  aria-pressed={active}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px]"
                >
                  <span
                    className={cn(
                      "block h-6 w-6 rounded-full border border-line-strong transition-transform duration-150",
                      active &&
                        "scale-110 ring-1 ring-bronze ring-offset-2 ring-offset-surface"
                    )}
                    style={{ backgroundColor: resolveColorHex(color, hex) }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Size Pills */}
        <div>
          <p className="mb-1.5 font-mono text-xs uppercase tracking-wider text-fg-secondary">
            {tDetail("sizeLabel")}
          </p>
          <div className="flex flex-wrap gap-2">
            {item.sizes.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onSelectSize(size)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] min-w-[3.1rem] rounded-[2px] border px-3 font-mono text-xs font-semibold transition-colors",
                    active
                      ? "border-cta bg-cta text-cta-fg"
                      : "border-line bg-elevated text-fg hover:border-line-strong"
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Atelier Monogramming Synced to 360° Angles */}
        <div className="rounded-[2px] border border-line bg-elevated">
          <button
            type="button"
            data-testid="spotlight-monogram-toggle"
            aria-expanded={monogramEnabled}
            onClick={() => onToggleMonogram(!monogramEnabled)}
            className="flex min-h-[46px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors hover:bg-tint"
          >
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-fg">
              <Sparkles className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              <span>
                {locale === "en"
                  ? "Atelier Monogram (Free)"
                  : "Thêu chữ ký Atelier (Miễn phí)"}
              </span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-bronze">
              {monogramEnabled ? (monogramText || "ON") : locale === "en" ? "Add" : "Thêm"}
            </span>
          </button>

          {monogramEnabled && (
            <div className="space-y-2.5 border-t border-line p-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  data-testid="spotlight-monogram-input"
                  maxLength={4}
                  value={monogram.text}
                  onChange={(e) =>
                    onChangeMonogram({
                      ...monogram,
                      text: sanitizeMonogramText(e.target.value),
                    })
                  }
                  placeholder={locale === "en" ? "e.g. M.T" : "VD: M.T"}
                  className={cn(
                    "min-h-[44px] min-w-[96px] flex-1 rounded-[2px] border border-line bg-surface px-3 font-display text-sm text-fg placeholder:text-fg-muted focus:border-bronze focus:outline-none",
                    getMonogramFontClass(monogram.font)
                  )}
                />

                <button
                  type="button"
                  onClick={() => {
                    onChangeMonogram({ ...monogram, placement: "chest" });
                    if (normDeg > 60 && normDeg < 300) {
                      jumpToAngle(0);
                    }
                  }}
                  aria-pressed={monogram.placement === "chest"}
                  className={cn(
                    "min-h-[44px] rounded-[2px] border px-3 font-mono text-[10px] uppercase tracking-wider transition-colors",
                    monogram.placement === "chest"
                      ? "border-cta bg-cta text-cta-fg"
                      : "border-line bg-surface text-fg hover:border-line-strong"
                  )}
                >
                  {locale === "en" ? "Chest" : "Ngực trái"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onChangeMonogram({ ...monogram, placement: "collar" });
                    jumpToAngle(180);
                  }}
                  aria-pressed={monogram.placement === "collar"}
                  className={cn(
                    "min-h-[44px] rounded-[2px] border px-3 font-mono text-[10px] uppercase tracking-wider transition-colors",
                    monogram.placement === "collar"
                      ? "border-cta bg-cta text-cta-fg"
                      : "border-line bg-surface text-fg hover:border-line-strong"
                  )}
                >
                  {locale === "en" ? "Collar" : "Gáy cổ"}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {MONOGRAM_THREADS.map((thread) => {
                  const active = monogram.colorHex === thread.hex;
                  return (
                    <button
                      key={thread.hex}
                      type="button"
                      onClick={() =>
                        onChangeMonogram({
                          ...monogram,
                          colorName: thread.nameVi,
                          colorHex: thread.hex,
                        })
                      }
                      aria-label={locale === "en" ? thread.nameEn : thread.nameVi}
                      aria-pressed={active}
                      className={cn(
                        "flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[2px] border",
                        active ? "border-cta ring-1 ring-bronze" : "border-line bg-surface"
                      )}
                    >
                      <span
                        className="h-5 w-5 rounded-full border border-line-strong"
                        style={{ backgroundColor: thread.hex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2 border-t border-line pt-3.5">
          <button
            type="button"
            onClick={onAddToBag}
            className="btn-primary min-h-[48px] w-full gap-2"
          >
            {addedFeedback ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {addedFeedback
                ? tDetail("added")
                : locale === "en"
                  ? "Add to Bag"
                  : "Thêm vào túi"}
            </span>
          </button>

          <Link
            href={`/products/${item.slug}`}
            onClick={onClose}
            className="btn-secondary min-h-[44px] w-full gap-2"
          >
            <span>
              {locale === "en" ? "Inspect in 3D Studio" : "Xem trong 3D Studio"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
