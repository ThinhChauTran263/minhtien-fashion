"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: "bottom" | "right" | "left";
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  closeLabel?: string;
}

function projectMomentum(velocityPxPerSec: number, decelerationRate = 0.998) {
  return ((velocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

function rubberband(overshoot: number, dimension = 320, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/**
 * Interruptible Liquid Glass Sheet with 1:1 pointer drag-to-dismiss,
 * exponential-decay momentum projection, and boundary rubber-banding.
 * Portaled to `document.body` so it layers above BottomNav and Header.
 */
export function Sheet({
  open,
  onOpenChange,
  side = "bottom",
  title,
  description,
  children,
  className,
  closeLabel = "Close",
}: SheetProps) {
  const reducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const dragOffset = useMotionValue(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dragState = useRef<{
    active: boolean;
    pointerId: number | null;
    startCoord: number;
    startOffset: number;
    samples: Array<{ coord: number; time: number }>;
    anim?: ReturnType<typeof animate>;
  }>({
    active: false,
    pointerId: null,
    startCoord: 0,
    startOffset: 0,
    samples: [],
  });

  useEffect(() => {
    if (!open) {
      dragOffset.set(0);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange, dragOffset]);

  const isHorizontal = side === "right" || side === "left";

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.button > 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, input, select, textarea")) return;

    const el = panelRef.current;
    if (!el) return;

    if (side === "bottom") {
      const scrollable = target?.closest("[data-sheet-scroll]") as HTMLElement | null;
      if (scrollable && scrollable.scrollTop > 2 && !target?.closest("[data-sheet-handle]")) {
        return;
      }
    }

    dragState.current.anim?.stop();
    el.setPointerCapture(e.pointerId);

    const coord = isHorizontal ? e.clientX : e.clientY;
    dragState.current.active = true;
    dragState.current.pointerId = e.pointerId;
    dragState.current.startCoord = coord;
    dragState.current.startOffset = dragOffset.get();
    dragState.current.samples = [{ coord, time: performance.now() }];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragState.current;
    if (!state.active || state.pointerId !== e.pointerId) return;

    const coord = isHorizontal ? e.clientX : e.clientY;
    const now = performance.now();
    state.samples.push({ coord, time: now });
    if (state.samples.length > 6) state.samples.shift();

    const rawDelta = coord - state.startCoord + state.startOffset;

    if (side === "bottom" || side === "right") {
      dragOffset.set(rawDelta < 0 ? rubberband(rawDelta, 280) : rawDelta);
    } else {
      dragOffset.set(rawDelta > 0 ? rubberband(rawDelta, 280) : rawDelta);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragState.current;
    if (!state.active || state.pointerId !== e.pointerId) return;
    state.active = false;
    state.pointerId = null;

    const el = panelRef.current;
    if (el && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }

    const samples = state.samples;
    let velocity = 0;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = (last.time - first.time) / 1000;
      if (dt > 0.004) {
        velocity = (last.coord - first.coord) / dt;
      }
    }

    const current = dragOffset.get();
    const projected = current + projectMomentum(velocity, 0.996);
    const dimension = isHorizontal
      ? el?.getBoundingClientRect().width || 380
      : el?.getBoundingClientRect().height || 420;

    const shouldDismiss =
      side === "left"
        ? projected < -dimension * 0.34 || velocity < -420
        : projected > dimension * 0.34 || velocity > 420;

    if (shouldDismiss) {
      onOpenChange(false);
    } else {
      state.anim = animate(dragOffset, 0, {
        type: "spring",
        bounce: 0.14,
        duration: 0.38,
        velocity,
      });
    }
  };

  const closedTranslate =
    side === "bottom"
      ? { y: "100%" }
      : side === "right"
        ? { x: "100%" }
        : { x: "-100%" };

  const openTranslate = isHorizontal ? { x: 0 } : { y: 0 };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[140]"
          role="dialog"
          aria-modal="true"
          aria-label={typeof title === "string" ? title : undefined}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={() => onOpenChange(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            ref={panelRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            style={
              reducedMotion
                ? undefined
                : isHorizontal
                  ? { x: dragOffset }
                  : { y: dragOffset }
            }
            initial={reducedMotion ? { opacity: 0 } : closedTranslate}
            animate={reducedMotion ? { opacity: 1 } : openTranslate}
            exit={reducedMotion ? { opacity: 0 } : closedTranslate}
            transition={
              reducedMotion
                ? { duration: 0.15 }
                : { type: "spring", bounce: 0, duration: 0.36 }
            }
            className={cn(
              "liquid-glass fixed flex flex-col text-fg shadow-elevated touch-none",
              side === "bottom" &&
                "inset-x-0 bottom-0 mx-auto max-h-[88dvh] max-w-2xl rounded-t-[8px] border-b-0 pb-[env(safe-area-inset-bottom)]",
              side === "right" &&
                "inset-y-0 right-0 w-full max-w-md rounded-none border-y-0 border-r-0",
              side === "left" &&
                "inset-y-0 left-0 w-full max-w-md rounded-none border-y-0 border-l-0",
              className
            )}
          >
            {side === "bottom" && (
              <div
                data-sheet-handle=""
                className="flex cursor-grab justify-center pt-3 pb-1 active:cursor-grabbing"
              >
                <span className="h-1 w-10 rounded-full bg-fg/25" />
              </div>
            )}

            {(title || description) && (
              <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
                <div className="min-w-0">
                  {title && (
                    <h2 className="font-display text-2xl font-medium tracking-wide text-fg">
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                      {description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label={closeLabel}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] border border-line bg-transparent text-fg-secondary transition-[background-color,color,transform] duration-150 ease-out-ui active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div
              data-sheet-scroll=""
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y"
            >
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
