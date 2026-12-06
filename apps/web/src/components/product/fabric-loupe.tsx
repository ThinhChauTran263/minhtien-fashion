"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface FabricLoupeProps {
  src: string;
  alt: string;
  /** Enables the 2.5x optical magnifying lens overlay. */
  enabled?: boolean;
  /** Zoom magnification factor (default 2.5). */
  zoom?: number;
  /** Optional aspect-ratio container class (default aspect-square). */
  aspectClassName?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  /** Optional children rendered underneath the loupe overlay (badges, overlays). */
  children?: ReactNode;
  onImageClick?: () => void;
}

/**
 * Interactive 2.5x Optical Liquid Glass Magnifying Loupe supporting
 * desktop pointer hover and mobile/tablet touch-drag inspection.
 */
export function FabricLoupe({
  src,
  alt,
  enabled = true,
  zoom = 2.5,
  aspectClassName = "aspect-square",
  className,
  priority = false,
  sizes = "(min-width: 1024px) 45vw, 100vw",
  children,
  onImageClick,
}: FabricLoupeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [coords, setCoords] = useState({ x: 50, y: 50, px: 0, py: 0, w: 1, h: 1 });

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const clampedX = Math.min(rect.width, Math.max(0, clientX - rect.left));
    const clampedY = Math.min(rect.height, Math.max(0, clientY - rect.top));

    setCoords({
      x: (clampedX / rect.width) * 100,
      y: (clampedY / rect.height) * 100,
      px: clampedX,
      py: clampedY,
      w: rect.width,
      h: rect.height,
    });
  };

  const lensSize = 156;
  const halfLens = lensSize / 2;

  return (
    <div
      ref={containerRef}
      onClick={!enabled ? onImageClick : undefined}
      onPointerEnter={(e) => {
        if (!enabled || e.pointerType === "touch") return;
        updateFromClient(e.clientX, e.clientY);
        setActive(true);
      }}
      onPointerDown={(e) => {
        if (!enabled) return;
        if (e.pointerType === "touch") {
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        updateFromClient(e.clientX, e.clientY);
        setActive(true);
      }}
      onPointerMove={(e) => {
        if (!enabled) return;
        if (e.pointerType === "touch" && !active) return;
        updateFromClient(e.clientX, e.clientY);
        if (!active) setActive(true);
      }}
      onPointerUp={(e) => {
        if (e.pointerType === "touch") {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          setActive(false);
        }
      }}
      onPointerLeave={() => setActive(false)}
      onPointerCancel={() => setActive(false)}
      className={cn(
        "relative select-none overflow-hidden rounded-[2px] border border-line bg-elevated",
        aspectClassName,
        enabled ? "cursor-none touch-none" : onImageClick ? "cursor-zoom-in" : "",
        className
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover"
      />

      {children}

      {/* Idle hint pill */}
      {enabled && !active && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-[2px] border border-line bg-surface/90 px-3 py-1.5 font-mono text-[11px] text-fg backdrop-blur-md">
          <Search className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
          <span>{zoom.toFixed(1)}× Optical Loupe</span>
        </div>
      )}

      {/* Active Liquid Glass Loupe Lens */}
      {enabled && active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-20 rounded-full border border-bronze shadow-elevated"
          style={{
            width: `${lensSize}px`,
            height: `${lensSize}px`,
            left: `${coords.px - halfLens}px`,
            top: `${coords.py - halfLens}px`,
            backgroundImage: `url(${src})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${coords.w * zoom}px ${coords.h * zoom}px`,
            backgroundPosition: `${halfLens - coords.px * zoom}px ${halfLens - coords.py * zoom}px`,
          }}
        >
          <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-bronze" />
          <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 rounded-[2px] border border-line bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-fg">
            {zoom.toFixed(1)}×
          </span>
        </div>
      )}
    </div>
  );
}
