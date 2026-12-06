"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees (default 7). */
  maxTilt?: number;
  /** Subtle neutral optical glare following the pointer (default true). */
  glare?: boolean;
}

const SPRING_CONFIG = { stiffness: 260, damping: 24, mass: 0.6 };

/**
 * Interruptible 3D perspective tilt + specular glare card.
 * Automatically disabled on touch `(hover: none)` devices and `prefers-reduced-motion: reduce`.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 7,
  glare = true,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [canTilt, setCanTilt] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const glareXRaw = useMotionValue(50);
  const glareYRaw = useMotionValue(50);
  const glareOpacityRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, SPRING_CONFIG);
  const rotateY = useSpring(rotateYRaw, SPRING_CONFIG);
  const glareX = useSpring(glareXRaw, SPRING_CONFIG);
  const glareY = useSpring(glareYRaw, SPRING_CONFIG);
  const glareOpacity = useSpring(glareOpacityRaw, { stiffness: 220, damping: 28 });

  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.04) 42%, transparent 72%)`;

  useEffect(() => {
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanTilt(hoverQuery.matches && !reducedMotion);
    update();
    hoverQuery.addEventListener("change", update);
    return () => hoverQuery.removeEventListener("change", update);
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTilt || e.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

    rotateXRaw.set((0.5 - py) * maxTilt * 2);
    rotateYRaw.set((px - 0.5) * maxTilt * 2);
    glareXRaw.set(px * 100);
    glareYRaw.set(py * 100);
    glareOpacityRaw.set(1);
  };

  const handlePointerLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    glareOpacityRaw.set(0);
  };

  if (!canTilt) {
    return <div className={cn("relative", className)}>{children}</div>;
  }

  return (
    <div style={{ perspective: 1100 }} className="relative">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={cn("relative will-change-transform", className)}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden="true"
            style={{ backgroundImage: glareBg, opacity: glareOpacity }}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        )}
      </motion.div>
    </div>
  );
}
