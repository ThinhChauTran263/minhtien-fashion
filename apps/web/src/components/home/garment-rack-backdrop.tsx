"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useSpring, type MotionValue } from "framer-motion";
import type { RackShowcaseItem } from "@/lib/catalog-media";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";

const SWATCH_ATMOSPHERE_MAP: Array<{
  match: string[];
  lightGradient: string;
  darkGradient: string;
}> = [
  {
    match: ["đen", "black", "noir", "obsidian"],
    lightGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(20, 22, 29, 0.14) 0%, rgba(235, 234, 230, 0.65) 58%, transparent 100%)",
    darkGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(82, 86, 98, 0.22) 0%, rgba(10, 10, 12, 0.78) 58%, transparent 100%)",
  },
  {
    match: ["trắng", "trang", "white", "ivory", "kem"],
    lightGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(168, 148, 110, 0.14) 0%, rgba(250, 249, 246, 0.72) 58%, transparent 100%)",
    darkGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(228, 224, 214, 0.16) 0%, rgba(20, 20, 24, 0.72) 58%, transparent 100%)",
  },
  {
    match: ["navy", "xanh", "blue", "cobalt"],
    lightGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(30, 58, 138, 0.14) 0%, rgba(238, 242, 248, 0.65) 58%, transparent 100%)",
    darkGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(59, 95, 168, 0.24) 0%, rgba(12, 16, 28, 0.75) 58%, transparent 100%)",
  },
  {
    match: ["be", "cát", "cat", "sand", "nâu", "nau", "khaki"],
    lightGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(168, 144, 112, 0.17) 0%, rgba(246, 241, 232, 0.70) 58%, transparent 100%)",
    darkGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(197, 179, 146, 0.20) 0%, rgba(22, 19, 15, 0.75) 58%, transparent 100%)",
  },
  {
    match: ["xám", "xam", "ghi", "gray", "melange"],
    lightGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(112, 116, 128, 0.14) 0%, rgba(242, 242, 244, 0.65) 58%, transparent 100%)",
    darkGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(140, 146, 162, 0.18) 0%, rgba(18, 19, 22, 0.75) 58%, transparent 100%)",
  },
  {
    match: ["olive", "rêu", "reu", "xanh lá", "green"],
    lightGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(78, 86, 62, 0.15) 0%, rgba(242, 243, 236, 0.65) 58%, transparent 100%)",
    darkGradient:
      "radial-gradient(65% 60% at 50% 42%, rgba(108, 120, 86, 0.24) 0%, rgba(15, 18, 14, 0.76) 58%, transparent 100%)",
  },
];

function resolveSwatchGradient(colorName: string | null | undefined, isDark: boolean): string | null {
  if (!colorName) return null;
  const lower = colorName.toLowerCase();
  const matched = SWATCH_ATMOSPHERE_MAP.find((entry) =>
    entry.match.some((k) => lower.includes(k))
  );
  if (!matched) return null;
  return isDark ? matched.darkGradient : matched.lightGradient;
}

interface GarmentRackBackdropProps {
  items: RackShowcaseItem[];
  activeIndex: number;
  total: number;
  spotlightX: MotionValue<string>;
  selectedColor?: string | null;
  fullscreen?: boolean;
  engaged?: boolean;
}

/**
 * GPU-composited Commercial Editorial Backdrop for AtelierGarmentRack.
 * Transitions strictly opacity & transform (never blur/box-shadow).
 */
export function GarmentRackBackdrop({
  items,
  activeIndex,
  total,
  spotlightX,
  selectedColor,
  fullscreen = false,
  engaged = true,
}: GarmentRackBackdropProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";
  const activeItem = items[activeIndex] ?? items[0];
  const swatchOverride = resolveSwatchGradient(selectedColor, isDark);

  // Parallax watermark horizontal offset (opposite to active hanger position)
  const norm = total > 1 ? activeIndex / (total - 1) - 0.5 : 0;
  const watermarkTarget = reducedMotion ? 0 : -norm * 72;
  const watermarkX = useSpring(watermarkTarget, { stiffness: 120, damping: 24, mass: 0.8 });

  useEffect(() => {
    watermarkX.set(reducedMotion ? 0 : -norm * 72);
  }, [norm, reducedMotion, watermarkX]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none overflow-hidden",
        fullscreen ? "fixed inset-0 z-0" : "absolute inset-0 z-0"
      )}
    >
      {/* Pre-rendered tonal gradients per garment (opacity-only crossfade) */}
      {items.map((item, idx) => {
        const palette = isDark ? item.darkAtmosphere : item.lightAtmosphere;
        const isActive = idx === activeIndex && !swatchOverride;
        return (
          <div
            key={`tone-${item.slug}`}
            className="absolute inset-0 transition-opacity duration-500 ease-editorial"
            style={{
              backgroundImage: palette.backdrop,
              opacity: isActive ? (engaged ? 1 : 0.65) : 0,
            }}
          />
        );
      })}

      {/* Live Color Swatch Atmosphere Override */}
      <div
        className="absolute inset-0 transition-opacity duration-500 ease-editorial"
        style={{
          backgroundImage: swatchOverride ?? undefined,
          opacity: swatchOverride ? 1 : 0,
        }}
      />

      {/* Macro Weave Texture Layer (zoomed subtle textile wall) */}
      {items.map((item, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={`macro-${item.slug}`}
            className="absolute inset-0 transition-opacity duration-500 ease-editorial"
            style={{
              opacity: isActive ? (isDark ? 0.13 : 0.08) : 0,
            }}
          >
            <Image
              src={item.fabricMacro}
              alt=""
              fill
              sizes="100vw"
              className="scale-125 object-cover"
            />
          </div>
        );
      })}

      {/* Spring-tracked Overhead Boutique Spotlight Cone */}
      <motion.div
        className="absolute -top-12 left-0 h-[120%] w-[520px] -translate-x-1/2 will-change-transform sm:w-[680px]"
        style={{
          left: spotlightX,
          background: isDark
            ? "radial-gradient(50% 62% at 50% 18%, rgba(247, 245, 240, 0.14) 0%, rgba(197, 179, 146, 0.08) 42%, transparent 78%)"
            : "radial-gradient(50% 62% at 50% 18%, rgba(255, 255, 255, 0.72) 0%, rgba(140, 120, 83, 0.09) 45%, transparent 78%)",
        }}
      />

      {/* Colossal Ghosted Cormorant Garamond Couture Watermark */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden transition-opacity duration-500 ease-editorial"
        style={{ opacity: engaged ? 1 : 0.55 }}
      >
        <motion.p
          style={{ x: watermarkX }}
          className={cn(
            "select-none whitespace-nowrap font-display text-[22vw] font-normal uppercase leading-none tracking-[0.06em] will-change-transform md:text-[15rem] lg:text-[18rem]",
            isDark ? "text-fg/[0.05]" : "text-fg/[0.045]"
          )}
        >
          {activeItem?.watermark ?? "MAISON"}
        </motion.p>
      </div>
    </div>
  );
}
