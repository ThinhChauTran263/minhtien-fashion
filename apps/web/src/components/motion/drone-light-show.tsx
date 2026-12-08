"use client";

import { useEffect, useRef, useState } from "react";
import type { CampaignThemeKey } from "@/components/campaign-provider";
import { createGlowOrbSprite, SpriteAtlasCache, type SpriteBitmap } from "@/lib/canvas-sprite-atlas";

interface DroneFormationSpec {
  lines: string[];
  primaryColor: string;
  accentColor: string;
  crown?: "star" | "diamond" | "blossom";
}

const TET_FORMATIONS: DroneFormationSpec[] = [
  {
    lines: ["CHÚC MỪNG", "NĂM MỚI"],
    primaryColor: "#FFE27A",
    accentColor: "#FF525C",
    crown: "blossom",
  },
  {
    lines: ["HAPPY NEW", "YEAR"],
    primaryColor: "#FFF2B2",
    accentColor: "#FFB84D",
    crown: "star",
  },
  {
    lines: ["MINH TIẾN"],
    primaryColor: "#FFE9A8",
    accentColor: "#F5C242",
    crown: "diamond",
  },
];

const REUNIFICATION_FORMATIONS: DroneFormationSpec[] = [
  {
    lines: ["ĐẠI LỄ", "30/4 · 1/5"],
    primaryColor: "#FFE066",
    accentColor: "#FF4D4F",
    crown: "star",
  },
  {
    lines: ["TỰ HÀO", "VIỆT NAM"],
    primaryColor: "#FFF099",
    accentColor: "#FF5A5F",
    crown: "star",
  },
  {
    lines: ["MINH TIẾN"],
    primaryColor: "#FFE8A6",
    accentColor: "#F5C242",
    crown: "diamond",
  },
];

interface TargetPoint {
  x: number;
  y: number;
  isAccent: boolean;
}

const TRAIL_SLOTS = 5;

interface DroneUnit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  color: string;
  sprite: SpriteBitmap;
  size: number;
  phase: number;
  // Zero-GC fixed ring buffer for motion trails
  trailX: Float32Array;
  trailY: Float32Array;
  trailHead: number;
  trailLen: number;
}

/**
 * Rasterizes crisp Vietnamese text onto an offscreen canvas and extracts evenly-spaced
 * LED drone coordinates so diacritics (CHÚC MỪNG NĂM MỚI, MINH TIẾN) remain razor-sharp.
 */
function sampleFormationPoints(
  spec: DroneFormationSpec,
  width: number,
  height: number,
  maxDrones: number
): TargetPoint[] {
  const off = document.createElement("canvas");
  off.width = Math.max(320, Math.round(width));
  off.height = Math.max(100, Math.round(height));
  const octx = off.getContext("2d");
  if (!octx) return [];

  octx.clearRect(0, 0, off.width, off.height);
  octx.fillStyle = "#FFFFFF";
  octx.textAlign = "center";
  octx.textBaseline = "middle";

  const isSingleLine = spec.lines.length === 1;
  const maxLineLen = Math.max(...spec.lines.map((l) => l.length));
  const baseFont = isSingleLine
    ? Math.min(off.height * 0.42, (off.width * 0.82) / Math.max(maxLineLen * 0.64, 5))
    : Math.min(off.height * 0.29, (off.width * 0.84) / Math.max(maxLineLen * 0.62, 6));
  const fontSize = Math.max(20, Math.round(baseFont));

  octx.font = `800 ${fontSize}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;

  const centerY = off.height * 0.55;
  const lineGap = fontSize * 1.14;
  spec.lines.forEach((line, idx) => {
    const offsetY = isSingleLine ? 0 : (idx - (spec.lines.length - 1) / 2) * lineGap;
    octx.fillText(line, off.width / 2, centerY + offsetY);
  });

  const imgData = octx.getImageData(0, 0, off.width, off.height).data;
  const raw: TargetPoint[] = [];

  const step = Math.max(3, Math.round(fontSize / 11));
  for (let y = 2; y < off.height - 2; y += step) {
    for (let x = 2; x < off.width - 2; x += step) {
      const alpha = imgData[(y * off.width + x) * 4 + 3];
      if (alpha > 135) {
        const isAccent = y < centerY - fontSize * 0.65 || (x + y) % 19 === 0;
        raw.push({ x, y, isAccent });
      }
    }
  }

  let points = raw;
  if (raw.length > maxDrones - 24) {
    const budget = maxDrones - 24;
    const stride = raw.length / budget;
    points = [];
    for (let i = 0; i < budget; i++) {
      points.push(raw[Math.floor(i * stride)]);
    }
  }

  const cx = off.width / 2;
  const topY = Math.max(15, centerY - (isSingleLine ? fontSize * 0.92 : fontSize * 1.42));
  if (spec.crown === "star") {
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 13 : 5.5;
      points.push({ x: cx + Math.cos(ang) * rad, y: topY + Math.sin(ang) * rad, isAccent: true });
    }
    points.push({ x: cx, y: topY, isAccent: true });
  } else if (spec.crown === "diamond") {
    const pts = [
      [0, -12],
      [8, -5.5],
      [14, 0],
      [8, 5.5],
      [0, 12],
      [-8, 5.5],
      [-14, 0],
      [-8, -5.5],
      [-32, 0],
      [-24, 0],
      [24, 0],
      [32, 0],
    ];
    for (const [dx, dy] of pts) {
      points.push({ x: cx + dx, y: topY + dy, isAccent: true });
    }
  } else if (spec.crown === "blossom") {
    points.push({ x: cx, y: topY, isAccent: true });
    for (let p = 0; p < 5; p++) {
      const a = -Math.PI / 2 + (p * Math.PI * 2) / 5;
      points.push({ x: cx + Math.cos(a) * 10, y: topY + Math.sin(a) * 10, isAccent: false });
      points.push({ x: cx + Math.cos(a + 0.28) * 7.5, y: topY + Math.sin(a + 0.28) * 7.5, isAccent: true });
    }
  }

  return points;
}

/**
 * High-Performance Synchronized LED Drone Swarm Light Show.
 * - Uses pre-baked HiDPI GPU glow-orb sprites (1 drawImage per drone instead of 3 arc() paths).
 * - Uses fixed Float32Array ring-buffers for flight trails (zero per-frame GC allocation).
 * - True delta-time physics (identical fluid motion across 60Hz, 120Hz, 144Hz, 240Hz displays).
 * - Completely pauses rAF when scrolled past Hero or tab is hidden (0% background CPU/GPU).
 */
export function DroneLightShow({ theme }: { theme: CampaignThemeKey }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrolledHiddenRef = useRef(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [activeFormationIdx, setActiveFormationIdx] = useState(0);

  const formations =
    theme === "tet"
      ? TET_FORMATIONS
      : theme === "reunification"
        ? REUNIFICATION_FORMATIONS
        : null;

  useEffect(() => {
    if (!formations || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true }) || canvas.getContext("2d");
    if (!ctx) return;

    const atlas = new SpriteAtlasCache();
    const getDroneSprite = (color: string) =>
      atlas.getOrCreate(`drone:${color}`, () => createGlowOrbSprite(color, 18, true));

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = Math.min(window.innerWidth - 24, 720);
    let height = window.innerWidth < 640 ? 92 : 112;

    const setupSize = () => {
      width = Math.min(window.innerWidth - 24, 720);
      height = window.innerWidth < 640 ? 92 : 112;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setupSize();

    const maxDrones = window.innerWidth < 640 ? 200 : 320;
    let sampledSets = formations.map((f) => sampleFormationPoints(f, width, height, maxDrones));

    const initialSprite = getDroneSprite(formations[0].primaryColor);
    const drones: DroneUnit[] = Array.from({ length: maxDrones }, (_, i) => ({
      x: width * (0.1 + Math.random() * 0.8),
      y: height * (0.05 + Math.random() * 0.9),
      vx: 0,
      vy: 0,
      tx: width / 2,
      ty: height / 2,
      color: formations[0].primaryColor,
      sprite: initialSprite,
      size: 1.55 + (i % 3) * 0.35,
      phase: Math.random() * Math.PI * 2,
      trailX: new Float32Array(TRAIL_SLOTS),
      trailY: new Float32Array(TRAIL_SLOTS),
      trailHead: 0,
      trailLen: 0,
    }));

    let formationIdx = 0;

    const assignFormation = (idx: number, withSwirlImpulse: boolean) => {
      const pts = sampledSets[idx] || [];
      const spec = formations[idx];
      if (!pts.length) return;
      setActiveFormationIdx(idx);

      const primarySp = getDroneSprite(spec.primaryColor);
      const accentSp = getDroneSprite(spec.accentColor);
      const ambientSp = getDroneSprite("#FFF6D6");

      for (let i = 0; i < drones.length; i++) {
        const d = drones[i];
        if (i < pts.length) {
          const tp = pts[i];
          d.tx = tp.x;
          d.ty = tp.y;
          d.color = tp.isAccent ? spec.accentColor : spec.primaryColor;
          d.sprite = tp.isAccent ? accentSp : primarySp;
        } else {
          const angle = ((i - pts.length) / Math.max(1, drones.length - pts.length)) * Math.PI * 2;
          d.tx = width / 2 + Math.cos(angle) * (width * 0.44);
          d.ty = height / 2 + Math.sin(angle) * (height * 0.38);
          d.color = i % 2 === 0 ? spec.accentColor : "#FFF6D6";
          d.sprite = i % 2 === 0 ? accentSp : ambientSp;
        }
        if (withSwirlImpulse) {
          const dx = d.x - width / 2;
          const dy = d.y - height / 2;
          const dist = Math.hypot(dx, dy) || 1;
          d.vx += (-dy / dist) * 2.4 + (Math.random() - 0.5) * 1.6;
          d.vy += (dx / dist) * 1.4 - 0.8 + (Math.random() - 0.5) * 1.2;
        }
      }
    };

    assignFormation(0, false);

    let rafId = 0;
    let lastTs = performance.now();
    let tick = 0;

    const isPaused = () => document.hidden || scrolledHiddenRef.current;

    const render = (now: number) => {
      if (isPaused()) {
        rafId = 0;
        return;
      }

      const dt = Math.min(Math.max((now - lastTs) / 16.6667, 0.25), 2.2);
      lastTs = now;
      tick += 0.045 * dt;
      const damp = Math.pow(0.82, dt);

      ctx.clearRect(0, 0, width, height);

      // Step 1: Update spring physics + draw moving flight trails first (separates stroke pipeline from texture batch!)
      let hasMovingTrails = false;
      ctx.lineWidth = 1.1;
      for (let i = 0; i < drones.length; i++) {
        const d = drones[i];
        const hoverX = Math.sin(tick * 1.1 + d.phase) * 0.7;
        const hoverY = Math.cos(tick * 1.35 + d.phase * 1.3) * 0.7;

        d.vx = (d.vx + (d.tx + hoverX - d.x) * 0.072 * dt) * damp;
        d.vy = (d.vy + (d.ty + hoverY - d.y) * 0.072 * dt) * damp;
        d.x += d.vx * dt;
        d.y += d.vy * dt;

        const speedSq = d.vx * d.vx + d.vy * d.vy;
        if (speedSq > 0.56) {
          d.trailHead = (d.trailHead + 1) % TRAIL_SLOTS;
          d.trailX[d.trailHead] = d.x;
          d.trailY[d.trailHead] = d.y;
          if (d.trailLen < TRAIL_SLOTS) d.trailLen++;
        } else if (d.trailLen > 0) {
          d.trailLen--;
        }

        if (d.trailLen > 1) {
          if (!hasMovingTrails) {
            ctx.globalAlpha = 0.24;
            hasMovingTrails = true;
          }
          ctx.beginPath();
          const startIdx = (d.trailHead - d.trailLen + 1 + TRAIL_SLOTS) % TRAIL_SLOTS;
          ctx.moveTo(d.trailX[startIdx], d.trailY[startIdx]);
          for (let j = 1; j < d.trailLen; j++) {
            const idx = (startIdx + j) % TRAIL_SLOTS;
            ctx.lineTo(d.trailX[idx], d.trailY[idx]);
          }
          ctx.strokeStyle = d.color;
          ctx.stroke();
        }
      }

      // Step 2: Single uninterrupted GPU texture-blit batch for all 320 glowing LED drones!
      for (let i = 0; i < drones.length; i++) {
        const d = drones[i];
        const twinkle = 0.76 + 0.24 * Math.sin(tick * 2.4 + d.phase);
        const drawDia = d.size * 5.6;
        const half = drawDia * 0.5;
        ctx.globalAlpha = twinkle;
        ctx.drawImage(d.sprite.canvas, d.x - half, d.y - half, drawDia, drawDia);
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!rafId && !isPaused()) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(render);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onScroll = () => {
      const nextHidden = window.scrollY > 250;
      if (nextHidden !== scrolledHiddenRef.current) {
        scrolledHiddenRef.current = nextHidden;
        setHiddenOnScroll(nextHidden);
        if (nextHidden) stopLoop();
        else startLoop();
      }
    };
    onScroll();

    const onVisibility = () => {
      if (isPaused()) stopLoop();
      else startLoop();
    };

    const onResize = () => {
      setupSize();
      sampledSets = formations.map((f) => sampleFormationPoints(f, width, height, maxDrones));
      assignFormation(formationIdx, false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    // Cycle every 6.8 seconds only when visible at top of Hero!
    const cycleTimer = window.setInterval(() => {
      if (isPaused()) return;
      formationIdx = (formationIdx + 1) % formations.length;
      assignFormation(formationIdx, true);
    }, 6800);

    startLoop();

    return () => {
      stopLoop();
      window.clearInterval(cycleTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      atlas.clear();
    };
  }, [theme]);

  if (!formations) return null;

  const activeText = formations[activeFormationIdx]?.lines.join(" ") ?? "";

  return (
    <div
      data-testid="drone-light-show"
      data-drone-theme={theme}
      data-drone-formation={activeText}
      aria-hidden="true"
      style={{ contain: "layout style paint" }}
      className={`pointer-events-none fixed inset-x-0 top-[64px] z-[42] flex justify-center px-3 transition-opacity duration-500 sm:top-[68px] md:top-[72px] ${
        hiddenOnScroll ? "opacity-0" : "opacity-100"
      }`}
    >
      <div
        className="relative flex items-center justify-center rounded-full px-4 py-1"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(16,4,6,0.42) 0%, rgba(16,4,6,0.18) 54%, rgba(16,4,6,0) 78%)",
        }}
      >
        <canvas ref={canvasRef} className="block max-w-full" />
      </div>
    </div>
  );
}
