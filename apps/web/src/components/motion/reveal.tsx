"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

type Direction = "up" | "down" | "left" | "right" | "none";

const offset: Record<Direction, { x?: number; y?: number }> = {
  up: { y: 18 },
  down: { y: -18 },
  left: { x: 18 },
  right: { x: -18 },
  none: {},
};

interface RevealProps {
  children: ReactNode;
  direction?: Direction;
  delay?: number;
  duration?: number;
  className?: string;
  as?: "div" | "section" | "article" | "li" | "span";
  once?: boolean;
}

/**
 * GPU-composited scroll-reveal element (`transform`, `opacity`).
 * Never uses `scale(0)` or `transition: all`, and renders immediately when
 * `prefers-reduced-motion: reduce` is enabled.
 */
export function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.55,
  className,
  as = "div",
  once = true,
}: RevealProps) {
  const reducedMotion = useReducedMotion();
  const MotionTag = motion[as];

  if (reducedMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, ...offset[direction] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount: 0.12, margin: "0px 0px -48px 0px" }}
      transition={{ duration, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </MotionTag>
  );
}

interface ClipRevealProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
}

/**
 * Editorial `clip-path: inset(...)` reveal for imagery and lookbook frames.
 */
export function ClipReveal({
  children,
  delay = 0,
  duration = 0.72,
  className,
  once = true,
}: ClipRevealProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ clipPath: "inset(0 0 14% 0)", opacity: 0.01 }}
      whileInView={{ clipPath: "inset(0 0 0% 0)", opacity: 1 }}
      viewport={{ once, amount: 0.15 }}
      transition={{ duration, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

const staggerParent: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055, delayChildren: 0.04 } },
};

const staggerChild: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.48, ease: EASE_EDITORIAL } },
};

interface StaggerProps {
  children: ReactNode;
  className?: string;
  once?: boolean;
}

export function StaggerGroup({ children, className, once = true }: StaggerProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={staggerParent}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.12 }}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  const reducedMotion = useReducedMotion();
  const merged = cn("h-full", className);

  if (reducedMotion) {
    return <div className={merged}>{children}</div>;
  }

  return (
    <motion.div className={merged} variants={staggerChild}>
      {children}
    </motion.div>
  );
}
