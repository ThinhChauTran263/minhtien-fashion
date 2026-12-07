"use client";

import { useEffect, useRef, useState } from "react";
import type { CampaignThemeKey } from "@/components/campaign-provider";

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

interface DroneUnit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
  phase: number;
  trail: Array<{ x: number; y: number }>;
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
  off.height = Math.max(120, Math.round(height));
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

  // Adaptive sampling stride to produce ~220-320 razor-sharp drone dots
  const step = Math.max(3, Math.round(fontSize / 11));
  for (let y = 2; y < off.height - 2; y += step) {
    for (let x = 2; x < off.width - 2; x += step) {
      const alpha = imgData[(y * off.width + x) * 4 + 3];
      if (alpha > 135) {
        // Accentuate top diacritics & stroke highlights for luminous contrast
        const isAccent = y < centerY - fontSize * 0.65 || (x + y) % 19 === 0;
        raw.push({ x, y, isAccent });
      }
    }
  }

  // Subsample uniformly if denser than budget
  let points = raw;
  if (raw.length > maxDrones - 24) {
    const budget = maxDrones - 24;
    const stride = raw.length / budget;
    points = [];
    for (let i = 0; i < budget; i++) {
      points.push(raw[Math.floor(i * stride)]);
    }
  }

  // Add signature decorative drone crown / flanking constellation above the lettering
  const cx = off.width / 2;
  const topY = Math.max(18, centerY - (isSingleLine ? fontSize * 0.92 : fontSize * 1.42));
  if (spec.crown === "star") {
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 14 : 6;
      points.push({ x: cx + Math.cos(ang) * rad, y: topY + Math.sin(ang) * rad, isAccent: true });
    }
    points.push({ x: cx, y: topY, isAccent: true });
  } else if (spec.crown === "diamond") {
    const pts = [
      [0, -13],
      [9, -6],
      [15, 0],
      [9, 6],
      [0, 13],
      [-9, 6],
      [-15, 0],
      [-9, -6],
      [-34, 0],
      [-26, 0],
      [26, 0],
      [34, 0],
    ];
    for (const [dx, dy] of pts) {
      points.push({ x: cx + dx, y: topY + dy, isAccent: true });
    }
  } else if (spec.crown === "blossom") {
    // 5-petal golden Hoa Mai blossom crest hovering above "CHÚC MỪNG NĂM MỚI"
    points.push({ x: cx, y: topY, isAccent: true });
    for (let p = 0; p < 5; p++) {
      const a = -Math.PI / 2 + (p * Math.PI * 2) / 5;
      points.push({ x: cx + Math.cos(a) * 11, y: topY + Math.sin(a) * 11, isAccent: false });
      points.push({ x: cx + Math.cos(a + 0.28) * 8, y: topY + Math.sin(a + 0.28) * 8, isAccent: true });
    }
  }

  return points;
}

/**
 * Synchronized LED Drone Swarm Light Show floating in the upper hero sky for
 * Tết Nguyên Đán (CHÚC MỪNG NĂM MỚI -> HAPPY NEW YEAR -> MINH TIẾN) & April 30th.
 * Automatically fades out cleanly when scrolling below the Hero so shopping remains spotless.
 */
export function DroneLightShow({ theme }: { theme: CampaignThemeKey }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [activeFormationIdx, setActiveFormationIdx] = useState(0);

  const formations =
    theme === "tet"
      ? TET_FORMATIONS
      : theme === "reunification"
        ? REUNIFICATION_FORMATIONS
        : null;

  // Fade away smoothly when scrolling down past the Hero sky
  useEffect(() => {
    const onScroll = () => {
      setHiddenOnScroll(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!formations || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    // Re-sample crisply if viewport resizes
    const onResize = () => {
      setupSize();
      sampledSets = formations.map((f) => sampleFormationPoints(f, width, height, maxDrones));
      assignFormation(formationIdx, false);
    };
    window.addEventListener("resize", onResize);

    // Initialize drone swarm scattered gracefully across upper sky
    const drones: DroneUnit[] = Array.from({ length: maxDrones }, (_, i) => ({
      x: width * (0.1 + Math.random() * 0.8),
      y: height * (0.05 + Math.random() * 0.9),
      vx: 0,
      vy: 0,
      tx: width / 2,
      ty: height / 2,
      color: formations[0].primaryColor,
      size: 1.55 + (i % 3) * 0.35,
      phase: Math.random() * Math.PI * 2,
      trail: [],
    }));

    let formationIdx = 0;

    const assignFormation = (idx: number, withSwirlImpulse: boolean) => {
      const pts = sampledSets[idx] || [];
      const spec = formations[idx];
      if (!pts.length) return;
      setActiveFormationIdx(idx);

      for (let i = 0; i < drones.length; i++) {
        const d = drones[i];
        if (i < pts.length) {
          const tp = pts[i];
          d.tx = tp.x;
          d.ty = tp.y;
          d.color = tp.isAccent ? spec.accentColor : spec.primaryColor;
        } else {
          // Surplus drones form twinkling ambient sky constellation orbiting the text
          const angle = ((i - pts.length) / Math.max(1, drones.length - pts.length)) * Math.PI * 2;
          d.tx = width / 2 + Math.cos(angle) * (width * 0.44);
          d.ty = height / 2 + Math.sin(angle) * (height * 0.38);
          d.color = i % 2 === 0 ? spec.accentColor : "#FFF6D6";
        }
        if (withSwirlImpulse) {
          const dx = d.x - width / 2;
          const dy = d.y - height / 2;
          const dist = Math.hypot(dx, dy) || 1;
          // Graceful tangential swarm swirl when changing letters!
          d.vx += (-dy / dist) * 2.4 + (Math.random() - 0.5) * 1.6;
          d.vy += (dx / dist) * 1.4 - 0.8 + (Math.random() - 0.5) * 1.2;
        }
      }
    };

    assignFormation(0, false);

    // Cycle every 6.8 seconds: CHÚC MỪNG NĂM MỚI -> HAPPY NEW YEAR -> MINH TIẾN -> repeat
    const cycleTimer = window.setInterval(() => {
      formationIdx = (formationIdx + 1) % formations.length;
      assignFormation(formationIdx, true);
    }, 6800);

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.045;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < drones.length; i++) {
        const d = drones[i];
        // Subtle authentic quadcopter hover drift
        const hoverX = Math.sin(tick * 1.1 + d.phase) * 0.7;
        const hoverY = Math.cos(tick * 1.35 + d.phase * 1.3) * 0.7;

        const ax = (d.tx + hoverX - d.x) * 0.072;
        const ay = (d.ty + hoverY - d.y) * 0.072;
        d.vx = (d.vx + ax) * 0.82;
        d.vy = (d.vy + ay) * 0.82;
        d.x += d.vx;
        d.y += d.vy;

        const speed = Math.hypot(d.vx, d.vy);
        if (speed > 0.75) {
          d.trail.push({ x: d.x, y: d.y });
          if (d.trail.length > 5) d.trail.shift();
        } else if (d.trail.length > 0) {
          d.trail.shift();
        }

        // Subtle luminous flight trail while drones fly to new formation
        if (d.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(d.trail[0].x, d.trail[0].y);
          for (let j = 1; j < d.trail.length; j++) {
            ctx.lineTo(d.trail[j].x, d.trail[j].y);
          }
          ctx.strokeStyle = d.color;
          ctx.globalAlpha = 0.24;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

        // LED twinkle
        const twinkle = 0.76 + 0.24 * Math.sin(tick * 2.4 + d.phase);

        // Warm outer LED halo
        ctx.globalAlpha = 0.28 * twinkle;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Colored LED body
        ctx.globalAlpha = 0.92 * twinkle;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();

        // Bright white-hot LED core
        ctx.globalAlpha = 0.95 * twinkle;
        ctx.fillStyle = "#FFFDF5";
        ctx.beginPath();
        ctx.arc(d.x, d.y, Math.max(0.75, d.size * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(cycleTimer);
      window.removeEventListener("resize", onResize);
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
      className={`pointer-events-none fixed inset-x-0 top-[64px] z-[42] flex justify-center px-3 transition-opacity duration-500 sm:top-[68px] md:top-[72px] ${
        hiddenOnScroll ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Subtle dark-night radial halo behind drones so luminous LED letters pop crisply */}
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
