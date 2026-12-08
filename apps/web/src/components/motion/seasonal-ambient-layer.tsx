"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Check, Copy, SkipForward, Sparkles, Volume2, VolumeX, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useCampaign, type CampaignThemeKey } from "@/components/campaign-provider";
import {
  festiveAudio,
  getThemeAudioLabel,
  getThemeTrackMeta,
  resolveThemePlaylist,
} from "@/lib/festive-audio";
import { savePreferredVoucher } from "@/components/layout/campaign-ribbon";
import { WinterLivingDiorama } from "./winter-living-diorama";
import { DroneLightShow } from "./drone-light-show";
import { SeasonalSkySpectacles } from "./seasonal-sky-spectacles";
import {
  createGlowOrbSprite,
  createHeartSprite,
  createMapleLeafSprite,
  createPetalSprite,
  createSnowflakeSprite,
  createStarSprite,
  SpriteAtlasCache,
  type SpriteBitmap,
} from "@/lib/canvas-sprite-atlas";
import {
  BlackFridayVipCardMascot,
  ChristmasFairyLights,
  ChristmasReindeerSleigh,
  ChristmasTeddyMascot,
  ReunificationStarMedalMascot,
  SeasonalCornerVignette,
  TetLuckyEnvelopeMascot,
} from "./festive-artwork";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  alpha: number;
  wobble: number;
  wobbleSpeed: number;
  color: string;
  kind: "snowflake" | "mai" | "dao" | "sakura" | "heart" | "leaf" | "spark" | "sunmote" | "frost" | "star";
}

interface FireworkSpark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  gravity: number;
  drag: number;
  crackle?: boolean;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  palette: string[];
  pattern: "chrysanthemum" | "willow" | "double-ring" | "crackle";
  trail: Array<{ x: number; y: number }>;
}

interface FireworkFlash {
  x: number;
  y: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

const FX_PREF_KEY = "mtf_festive_fx_off";

function createParticle(theme: CampaignThemeKey, w: number, h: number, randomY: boolean): Particle {
  const x = Math.random() * w;
  const y = randomY ? Math.random() * h : -24 - Math.random() * 60;
  const base = {
    x,
    y,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.035,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.015 + Math.random() * 0.02,
  };

  switch (theme) {
    case "christmas": {
      const isGold = Math.random() < 0.28;
      return {
        ...base,
        vx: (Math.random() - 0.5) * 0.55,
        vy: 0.65 + Math.random() * 1.15,
        size: isGold ? 2.8 + Math.random() * 3.5 : 3.2 + Math.random() * 5.8,
        alpha: 0.55 + Math.random() * 0.4,
        color: isGold ? "#F5D786" : "#FFFFFF",
        kind: "snowflake",
      };
    }
    case "winter": {
      return {
        ...base,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.55 + Math.random() * 0.95,
        size: 3 + Math.random() * 5.2,
        alpha: 0.48 + Math.random() * 0.38,
        color: Math.random() < 0.35 ? "#C7DFF5" : "#FFFFFF",
        kind: "snowflake",
      };
    }
    case "tet": {
      const isMai = Math.random() < 0.65;
      return {
        ...base,
        vx: 0.25 + Math.random() * 0.65,
        vy: 0.6 + Math.random() * 0.9,
        size: 5 + Math.random() * 5.5,
        alpha: 0.65 + Math.random() * 0.3,
        color: isMai ? (Math.random() < 0.5 ? "#F6C23E" : "#FFD966") : "#F59BB3",
        kind: isMai ? "mai" : "dao",
      };
    }
    case "reunification": {
      const isStar = Math.random() < 0.6;
      return {
        ...base,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.45 + Math.random() * 0.75,
        size: isStar ? 4.2 + Math.random() * 4.5 : 2.2 + Math.random() * 3,
        alpha: 0.58 + Math.random() * 0.36,
        color: isStar
          ? Math.random() < 0.75
            ? "#FFE066"
            : "#F5C242"
          : Math.random() < 0.5
            ? "#FF6B6B"
            : "#FFF3C4",
        kind: isStar ? "star" : "spark",
      };
    }
    case "spring": {
      const isLeaf = Math.random() < 0.25;
      return {
        ...base,
        vx: 0.2 + Math.random() * 0.5,
        vy: 0.5 + Math.random() * 0.75,
        size: 4.5 + Math.random() * 4.5,
        alpha: 0.55 + Math.random() * 0.32,
        color: isLeaf ? "#7CA176" : Math.random() < 0.5 ? "#F8C8D4" : "#FDE2E8",
        kind: "sakura",
      };
    }
    case "valentine": {
      const isHeart = Math.random() < 0.6;
      return {
        ...base,
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.45 + Math.random() * 0.75,
        size: 5.5 + Math.random() * 5.5,
        alpha: 0.5 + Math.random() * 0.35,
        color: Math.random() < 0.5 ? "#D6336C" : "#F08CA8",
        kind: isHeart ? "heart" : "sakura",
      };
    }
    case "womens-day": {
      return {
        ...base,
        vx: 0.15 + Math.random() * 0.45,
        vy: 0.45 + Math.random() * 0.65,
        size: 5 + Math.random() * 4.5,
        alpha: 0.55 + Math.random() * 0.3,
        color: Math.random() < 0.5 ? "#F2B5BE" : "#E598A3",
        kind: "sakura",
      };
    }
    case "autumn": {
      const palette = ["#C85A26", "#D9822B", "#9E361E", "#E09A38", "#B54822"];
      return {
        ...base,
        vx: 0.35 + Math.random() * 0.85,
        vy: 0.7 + Math.random() * 1.05,
        size: 6.5 + Math.random() * 6.5,
        alpha: 0.68 + Math.random() * 0.27,
        color: palette[Math.floor(Math.random() * palette.length)],
        kind: "leaf",
      };
    }
    case "summer": {
      return {
        ...base,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -0.25 - Math.random() * 0.4,
        size: 2.2 + Math.random() * 3.8,
        alpha: 0.3 + Math.random() * 0.45,
        color: Math.random() < 0.5 ? "#FFE08C" : "#FFF6D6",
        kind: "sunmote",
      };
    }
    case "black-friday":
    default: {
      return {
        ...base,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.4 + Math.random() * 0.8,
        size: 2 + Math.random() * 2.8,
        alpha: 0.4 + Math.random() * 0.45,
        color: Math.random() < 0.5 ? "#E2E8F0" : "#F3D388",
        kind: "spark",
      };
    }
  }
}

function getParticleCount(theme: CampaignThemeKey, isMobile: boolean): number {
  const scale = isMobile ? 0.55 : 1;
  switch (theme) {
    case "christmas":
      return Math.round(78 * scale);
    case "tet":
    case "reunification":
      return Math.round(54 * scale);
    case "winter":
      return Math.round(62 * scale);
    case "autumn":
      return Math.round(38 * scale);
    case "spring":
    case "valentine":
    case "womens-day":
      return Math.round(42 * scale);
    case "summer":
      return Math.round(34 * scale);
    case "black-friday":
      return Math.round(48 * scale);
    default:
      return 0;
  }
}

export function SeasonalAmbientLayer() {
  const campaign = useCampaign();
  const locale = useLocale();
  const isEn = locale === "en";
  const theme = campaign.themeKey;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fireworksRef = useRef<FireworkSpark[]>([]);
  const prevAudioSignatureRef = useRef<string>("");
  const [fxEnabled, setFxEnabled] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [mascotOpen, setMascotOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hasRealBearImg, setHasRealBearImg] = useState(true);

  const isFestiveTheme = theme !== "classic";
  const customAudio = campaign.customAudio ?? null;
  const playlist = resolveThemePlaylist(theme, customAudio);
  const audioSignature = `${theme}:${customAudio?.mode || "append"}:${(customAudio?.tracks || [])
    .map((t) => t.url)
    .join(",")}`;

  // Read saved preference on mount
  useEffect(() => {
    try {
      if (localStorage.getItem(FX_PREF_KEY) === "1") setFxEnabled(false);
    } catch {
      // ignore
    }
  }, []);

  // Subscribe to playlist state changes (auto-advances trackIndex when song 1 finishes -> song 2)
  useEffect(() => {
    const unsub = festiveAudio.subscribe((snap) => {
      if (snap.theme === theme) {
        setTrackIndex(snap.trackIndex);
        setMusicPlaying(snap.playing);
      }
    });
    return () => {
      unsub();
      festiveAudio.stop();
    };
  }, [theme]);

  // Switch soundtrack smoothly ONLY when the active campaign theme or uploaded playlist changes while playing
  useEffect(() => {
    if (prevAudioSignatureRef.current && prevAudioSignatureRef.current !== audioSignature) {
      setTrackIndex(0);
      if (musicPlaying) {
        festiveAudio.start(theme, customAudio);
      }
    }
    prevAudioSignatureRef.current = audioSignature;
  }, [audioSignature, theme, customAudio, musicPlaying]);

  const toggleMusic = () => {
    if (musicPlaying) {
      festiveAudio.stop();
      setMusicPlaying(false);
    } else {
      festiveAudio.start(theme, customAudio);
      setMusicPlaying(true);
    }
  };

  const handleNextTrack = () => {
    festiveAudio.nextTrack(theme, customAudio);
    setMusicPlaying(true);
  };

  const toggleFx = () => {
    const next = !fxEnabled;
    setFxEnabled(next);
    try {
      localStorage.setItem(FX_PREF_KEY, next ? "0" : "1");
    } catch {
      // ignore
    }
  };

  // Spawn celebratory burst of sparks (chrysanthemum / willow / double-ring / crackle)
  const triggerSparkBurst = (
    cx: number,
    cy: number,
    palette: string[],
    pattern: FireworkRocket["pattern"] = "chrysanthemum"
  ) => {
    const primary = palette[Math.floor(Math.random() * palette.length)];
    const secondary = palette[(Math.floor(Math.random() * palette.length) + 1) % palette.length];

    if (pattern === "double-ring") {
      // Outer crimson/gold ring + contrasting inner diamond ring
      for (let i = 0; i < 38; i++) {
        const ang = (Math.PI * 2 * i) / 38;
        const spd = 3.8 + Math.random() * 0.6;
        fireworksRef.current.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 56 + Math.random() * 18,
          color: primary,
          size: 2.2,
          gravity: 0.036,
          drag: 0.972,
        });
      }
      for (let i = 0; i < 20; i++) {
        const ang = (Math.PI * 2 * i) / 20 + 0.15;
        const spd = 1.9 + Math.random() * 0.4;
        fireworksRef.current.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 48 + Math.random() * 16,
          color: secondary,
          size: 2.0,
          gravity: 0.03,
          drag: 0.975,
          crackle: true,
        });
      }
      return;
    }

    if (pattern === "willow") {
      // Long-burning golden champagne willow trails drooping gracefully
      for (let i = 0; i < 42; i++) {
        const ang = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.2;
        const spd = 1.8 + Math.random() * 3.4;
        fireworksRef.current.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.5,
          life: 0,
          maxLife: 76 + Math.random() * 26,
          color: i % 3 === 0 ? "#FFF4C2" : "#F5C656",
          size: 1.9 + Math.random() * 1.1,
          gravity: 0.056,
          drag: 0.968,
        });
      }
      return;
    }

    const count = pattern === "crackle" ? 48 : 42;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const spd = 1.4 + Math.random() * 4.2;
      fireworksRef.current.push({
        x: cx,
        y: cy,
        px: cx,
        py: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 50 + Math.random() * 28,
        color: palette[Math.floor(Math.random() * palette.length)],
        size: 1.9 + Math.random() * 1.8,
        gravity: 0.042,
        drag: 0.975,
        crackle: pattern === "crackle" || i % 4 === 0,
      });
    }
  };

  // 60/144fps GPU-Sprite-Blitted Particle + Real Ballistic Tết & 30/4 Fireworks Engine (ZERO shadowBlur!)
  useEffect(() => {
    if (!isFestiveTheme || !fxEnabled) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true }) || canvas.getContext("2d");
    if (!ctx) return;

    const atlas = new SpriteAtlasCache();
    const getParticleSprite = (p: Particle): SpriteBitmap => {
      if (p.kind === "snowflake") {
        const detailed = p.size >= 4.5;
        return atlas.getOrCreate(`snow:${p.color}:${detailed ? 1 : 0}`, () =>
          createSnowflakeSprite(p.color, detailed)
        );
      }
      if (p.kind === "mai" || p.kind === "dao" || p.kind === "sakura") {
        return atlas.getOrCreate(`petal:${p.color}`, () => createPetalSprite(p.color));
      }
      if (p.kind === "leaf") {
        return atlas.getOrCreate(`leaf:${p.color}`, () => createMapleLeafSprite(p.color));
      }
      if (p.kind === "heart") {
        return atlas.getOrCreate(`heart:${p.color}`, () => createHeartSprite(p.color));
      }
      if (p.kind === "star") {
        return atlas.getOrCreate(`star:${p.color}`, () => createStarSprite(p.color));
      }
      return atlas.getOrCreate(`orb:${p.color}`, () => createGlowOrbSprite(p.color, 22, true));
    };

    const getSparkSprite = (color: string) =>
      atlas.getOrCreate(`spark:${color}`, () => createGlowOrbSprite(color, 20, true));
    const getFlashSprite = (color: string) =>
      atlas.getOrCreate(`flash:${color}`, () => createGlowOrbSprite(color, 64, false));
    const rocketHeadSprite = atlas.getOrCreate("rocket:gold", () =>
      createGlowOrbSprite("#FFD966", 26, true)
    );

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    // Cap ambient particle canvas DPR at 1.5 (pre-baked HiDPI sprites stay crystal sharp with ~44% less fill-rate!)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const count = getParticleCount(theme, width < 768);
    const particles: Array<Particle & { sprite: SpriteBitmap; drawScale: number }> = Array.from(
      { length: count },
      () => {
        const p = createParticle(theme, width, height, true);
        const sprite = getParticleSprite(p);
        const drawScale =
          p.kind === "sunmote" || p.kind === "spark"
            ? p.size * 5.2
            : p.kind === "snowflake" || p.kind === "star"
              ? p.size * 3.1
              : p.size * 2.6;
        return { ...p, sprite, drawScale };
      }
    );

    // Real Ballistic Fireworks (rockets shoot upward from bottom horizon -> detonate into multi-pattern bursts!)
    const rockets: FireworkRocket[] = [];
    const flashes: FireworkFlash[] = [];
    const fwTimers: number[] = [];

    if (theme === "tet" || theme === "reunification") {
      const palettes =
        theme === "tet"
          ? [
              ["#FFD966", "#FF4D57", "#FFF4C2", "#FFA94D"],
              ["#FFE27A", "#F6B93B", "#FFF8DC", "#FF6B6B"],
              ["#FF5A5F", "#FFD966", "#FF9EB5", "#FFF3C4"],
              ["#FFE066", "#38D9A9", "#FFF4C2", "#FF6B6B"],
            ]
          : [
              ["#FFE066", "#FF4D4F", "#FFF5C2", "#F5B82E"],
              ["#FFD966", "#FF3B30", "#FFF8DC", "#FFA94D"],
            ];
      const patterns: FireworkRocket["pattern"][] = [
        "chrysanthemum",
        "willow",
        "double-ring",
        "crackle",
      ];

      const launchRocket = (side?: "left" | "right") => {
        if (document.hidden) return;
        const useLeft = side ? side === "left" : Math.random() < 0.5;
        const startX = useLeft
          ? width * (0.08 + Math.random() * 0.22)
          : width * (0.7 + Math.random() * 0.22);
        const startY = height * 0.94;
        const targetY = height * (0.14 + Math.random() * 0.24);
        const travel = startY - targetY;
        const vy = -Math.sqrt(2 * 0.14 * travel);
        const vx = useLeft ? 0.4 + Math.random() * 0.9 : -(0.4 + Math.random() * 0.9);
        const palette = palettes[Math.floor(Math.random() * palettes.length)];
        const pattern = patterns[Math.floor(Math.random() * patterns.length)];

        rockets.push({
          x: startX,
          y: startY,
          vx,
          vy,
          targetY,
          color: palette[0],
          palette,
          pattern,
          trail: [],
        });
      };

      fwTimers.push(window.setTimeout(() => launchRocket("left"), 450));
      fwTimers.push(window.setTimeout(() => launchRocket("right"), 1050));
      const iv = window.setInterval(() => {
        if (document.hidden || window.scrollY > 360) return;
        launchRocket();
        if (Math.random() < 0.45) {
          fwTimers.push(window.setTimeout(() => launchRocket(), 420));
        }
      }, 2800);
      fwTimers.push(iv);
    }

    let lastTs = performance.now();

    const render = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      // True delta-time normalization (identical gentle physics on 60Hz, 120Hz, 144Hz, 240Hz!)
      const dt = Math.min(Math.max((now - lastTs) / 16.6667, 0.25), 2.5);
      lastTs = now;

      ctx.clearRect(0, 0, width, height);

      // 1. Hardware-blitted ambient particles (ZERO shadowBlur, lazy setTransform reset!)
      let transformDirty = false;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.wobble += p.wobbleSpeed * dt;
        p.x += (p.vx + Math.sin(p.wobble) * 0.55) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        if (p.vy > 0 && p.y > height + 30) {
          p.y = -20;
          p.x = Math.random() * width;
        } else if (p.vy < 0 && p.y < -30) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 30) p.x = -20;
        if (p.x < -30) p.x = width + 20;

        ctx.globalAlpha = p.alpha;
        const size = p.drawScale;
        const half = size * 0.5;
        if (p.kind === "sunmote" || p.kind === "spark") {
          if (transformDirty) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            transformDirty = false;
          }
          // Axis-aligned orb: fastest possible GPU blit
          ctx.drawImage(p.sprite.canvas, p.x - half, p.y - half, size, size);
        } else {
          const cos = Math.cos(p.angle);
          const sin = Math.sin(p.angle);
          ctx.setTransform(dpr * cos, dpr * sin, -dpr * sin, dpr * cos, dpr * p.x, dpr * p.y);
          ctx.drawImage(p.sprite.canvas, -half, -half, size, size);
          transformDirty = true;
        }
      }
      if (transformDirty) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      // 2. Ascending firework rockets with glowing tapered tails
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.14 * dt;

        ctx.lineCap = "round";
        for (let j = 1; j < r.trail.length; j++) {
          const prog = j / r.trail.length;
          ctx.globalAlpha = prog * 0.78;
          ctx.strokeStyle = prog > 0.7 ? "#FFF8DC" : "#FFD966";
          ctx.lineWidth = prog * 2.4;
          ctx.beginPath();
          ctx.moveTo(r.trail[j - 1].x, r.trail[j - 1].y);
          ctx.lineTo(r.trail[j].x, r.trail[j].y);
          ctx.stroke();
        }

        // Pre-baked glowing rocket head sprite (ZERO shadowBlur!)
        ctx.globalAlpha = 1;
        ctx.drawImage(rocketHeadSprite.canvas, r.x - 13, r.y - 13, 26, 26);

        if (r.vy >= -0.6 || r.y <= r.targetY) {
          flashes.push({
            x: r.x,
            y: r.y,
            radius: 18,
            color: r.color,
            life: 0,
            maxLife: 16,
          });
          triggerSparkBurst(r.x, r.y, r.palette, r.pattern);
          rockets.splice(i, 1);
        }
      }

      // 3. Pre-baked sky-bloom detonation flashes (ZERO per-frame createRadialGradient!)
      for (let i = flashes.length - 1; i >= 0; i--) {
        const fl = flashes[i];
        fl.life += dt;
        const p = fl.life / fl.maxLife;
        if (p >= 1) {
          flashes.splice(i, 1);
          continue;
        }
        const rad = fl.radius + p * 74;
        const sp = getFlashSprite(fl.color);
        ctx.globalAlpha = (1 - p) * 0.42;
        ctx.drawImage(sp.canvas, fl.x - rad, fl.y - rad, rad * 2, rad * 2);
      }

      // 4. Firework / click burst sparks (2-pass GPU batching: Pass 1 streaks -> Pass 2 glow sprites!)
      const sparks = fireworksRef.current;
      if (sparks.length > 0) {
        ctx.lineCap = "round";
        // Pass 1: physics step + O(1) swap-remove + motion streaks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += dt;
          s.px = s.x;
          s.py = s.y;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vy += s.gravity * dt;
          const dragStep = Math.pow(s.drag, dt);
          s.vx *= dragStep;
          s.vy *= dragStep;
          const t = 1 - s.life / s.maxLife;
          if (t <= 0) {
            sparks[i] = sparks[sparks.length - 1];
            sparks.pop();
            continue;
          }
          const flicker = s.crackle && t < 0.45 ? (Math.sin(s.life * 2.1) > 0 ? 1 : 0.25) : 1;
          const alpha = t * 0.92 * flicker;

          ctx.globalAlpha = alpha * 0.82;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(0.85, s.size * t);
          ctx.beginPath();
          ctx.moveTo(s.px, s.py);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        }

        // Pass 2: uninterrupted GPU texture batch for all glowing spark tips!
        for (let i = 0; i < sparks.length; i++) {
          const s = sparks[i];
          const t = 1 - s.life / s.maxLife;
          const flicker = s.crackle && t < 0.45 ? (Math.sin(s.life * 2.1) > 0 ? 1 : 0.25) : 1;
          const sp = getSparkSprite(s.color);
          const orbSize = Math.max(5, s.size * t * 5.2);
          const half = orbSize * 0.5;
          ctx.globalAlpha = t * 0.92 * flicker;
          ctx.drawImage(sp.canvas, s.x - half, s.y - half, orbSize, orbSize);
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!rafId && !document.hidden) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      fwTimers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      atlas.clear();
    };
  }, [theme, isFestiveTheme, fxEnabled]);

  if (!isFestiveTheme) return null;

  const voucherCode = campaign.voucherCode?.trim().toUpperCase() || "MTF10";

  const handleMascotClick = (e: React.MouseEvent) => {
    festiveAudio.playFestiveChime(theme);
    const palette =
      theme === "tet" || theme === "reunification"
        ? ["#FFE066", "#FF4D4F", "#FFF4C2", "#E4B547"]
        : theme === "black-friday"
          ? ["#F5D88A", "#FFFFFF", "#E2E8F0", "#C89B3C"]
          : ["#FFFFFF", "#F5D786", "#E63946", "#A8DADC"];
    triggerSparkBurst(e.clientX, e.clientY, palette);
    setMascotOpen((prev) => !prev);
  };

  const handleCopyVoucher = async () => {
    try {
      savePreferredVoucher(voucherCode);
      await navigator.clipboard.writeText(voucherCode);
      sessionStorage.setItem("mtf_pending_voucher", voucherCode);
      setCopied(true);
      toast.success(
        isEn
          ? `Copied festive code ${voucherCode}`
          : `Đã sao chép mã ưu đãi lễ hội ${voucherCode}`
      );
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      toast.info(voucherCode);
    }
  };

  return (
    <>
      {/* 0. Signature Atmospheric Sky Spectacles (Aurora, Runway Beams, Sky Lanterns, Swallows, Sunbeams, North Star) */}
      {fxEnabled && <SeasonalSkySpectacles theme={theme} />}

      {/* 1. 60/144fps GPU-Sprite-Blitted Particle & Ballistic Fireworks Canvas */}
      {fxEnabled && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ contain: "strict", transform: "translateZ(0)" }}
          className="pointer-events-none fixed inset-0 z-[41]"
        />
      )}

      {/* 1b. Synchronized LED Drone Light Show (Tết: CHÚC MỪNG NĂM MỚI -> HAPPY NEW YEAR -> MINH TIẾN; 30/4: ĐẠI LỄ 30/4 -> TỰ HÀO VIỆT NAM -> MINH TIẾN) */}
      {fxEnabled && (theme === "tet" || theme === "reunification") && (
        <DroneLightShow theme={theme} />
      )}

      {/* 2. Top Draped Fairy Lights (Christmas) & Botanical/Festive Corner Scenography */}
      {fxEnabled && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[36px] z-[42]">
          {theme === "christmas" && (
            <div className="mt-0 w-full">
              <ChristmasFairyLights />
            </div>
          )}
          <div className={`flex items-start justify-between ${theme === "christmas" ? "-mt-3" : "mt-1"}`}>
            <div className="-ml-1">
              <SeasonalCornerVignette theme={theme} side="left" />
            </div>
            <div className="-mr-1">
              <SeasonalCornerVignette theme={theme} side="right" />
            </div>
          </div>
        </div>
      )}

      {/* 3. Flying Santa's Reindeer Sleigh across upper sky (Christmas) */}
      {fxEnabled && theme === "christmas" && <ChristmasReindeerSleigh />}

      {/* 3b. Living Snow Accumulation Diorama: Alpine Chalet roof turning snow-white & Snowman forming progressively (Winter & Christmas) */}
      {fxEnabled && (theme === "winter" || theme === "christmas") && (
        <WinterLivingDiorama theme={theme} />
      )}

      {/* 4. Compact Bottom-Left Audio & Festive Dock (sits cleanly in bottom-left corner; expands on hover) */}
      <div className="fixed bottom-[74px] left-3 z-[65] flex flex-col items-start gap-2.5 md:bottom-4 md:left-4">
        {/* Popover Gift Card when clicking Christmas Bear, Tết Bao Lì Xì, April 30th Medal, or Black Friday VIP Card */}
        {mascotOpen &&
          (theme === "christmas" ||
            theme === "tet" ||
            theme === "reunification" ||
            theme === "black-friday") && (
          <div className="mb-1 w-64 rounded-[3px] border border-bronze/40 bg-surface/95 p-3.5 text-fg shadow-xl backdrop-blur-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
              {theme === "christmas"
                ? isEn
                  ? "Noël Gift Concierge"
                  : "Quà Tặng Giáng Sinh"
                : theme === "tet"
                  ? isEn
                    ? "Tết Lucky Red Envelope"
                    : "Lì Xì Khai Xuân Nhà Mốt"
                  : theme === "reunification"
                    ? isEn
                      ? "April 30th · Saigon Heritage"
                      : "Đặc Quyền Đại Lễ 30/4 – 1/5"
                    : isEn
                      ? "Black Friday · Private Vault"
                      : "Thẻ Đen Black Friday · -20%"}
            </p>
            <p className="mt-1 font-serif text-sm leading-snug text-fg">
              {theme === "christmas"
                ? isEn
                  ? "Wishing you a warm & refined Christmas from Minh Tiến Atelier."
                  : "Chúc quý khách mùa Giáng Sinh an lành cùng đặc quyền từ Minh Tiến."
                : theme === "tet"
                  ? isEn
                    ? "Wishing you prosperity & elegance this Lunar New Year."
                    : "Khai xuân An Khang Thịnh Vượng — Nhận ngay lộc ưu đãi đầu năm."
                  : theme === "reunification"
                    ? isEn
                      ? "Celebrating Vietnam's Reunification Day — enjoy 15% off our Saigon capsule on orders from 399K."
                      : "Chào mừng Đại Lễ 30/4 – 1/5 — giảm ngay 15% toàn bộ bộ sưu tập Sài Gòn cho đơn từ 399K."
                    : isEn
                      ? "Exclusive Private Vault access — enjoy 20% off signature pieces on orders from 500K."
                      : "Đặc quyền tuần lễ Black Friday — giảm ngay 20% các thiết kế biểu tượng cho đơn từ 500K."}
            </p>
            <button
              type="button"
              onClick={handleCopyVoucher}
              className="mt-2.5 flex w-full items-center justify-between rounded-[2px] border border-bronze/45 bg-bronze/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-bronze transition hover:bg-bronze/20"
            >
              <span>{voucherCode}</span>
              <span className="inline-flex items-center gap-1 text-[10px]">
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? (isEn ? "COPIED" : "ĐÃ CHÉP") : isEn ? "COPY" : "LẤY MÃ"}
              </span>
            </button>
          </div>
        )}

        <div className="flex flex-col items-start gap-2">
          {/* Interactive Festive Mascot: Christmas Bear, Tết Envelope, April 30th Star Medal, or VIP Black Card */}
          {fxEnabled &&
            (theme === "christmas" ||
              theme === "tet" ||
              theme === "reunification" ||
              theme === "black-friday") && (
            <button
              type="button"
              onClick={handleMascotClick}
              title={
                theme === "christmas"
                  ? isEn
                    ? "Click the Christmas Bear for a Noël gift!"
                    : "Bấm vào Gấu Bông Noel để nhận quà Giáng Sinh!"
                  : theme === "tet"
                    ? isEn
                      ? "Open your Tết Lucky Envelope!"
                      : "Mở Bao Lì Xì Khai Xuân!"
                    : theme === "reunification"
                      ? isEn
                        ? "Claim your April 30th 15% privilege code!"
                        : "Nhận ngay mã ưu đãi Đại Lễ 30/4 giảm 15%!"
                      : isEn
                        ? "Unlock your Black Friday -20% VIP Vault Pass!"
                        : "Mở Thẻ Đen Black Friday nhận mã giảm 20%!"
              }
              className="group relative flex flex-col items-center transition-transform duration-300 hover:-translate-y-1 active:scale-95"
            >
              {theme === "christmas" ? (
                hasRealBearImg ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/media/campaigns/christmas-bear.webp"
                    alt="Minh Tiến Noël Bear"
                    onError={() => setHasRealBearImg(false)}
                    className="h-20 w-20 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.32)] sm:h-24 sm:w-24"
                  />
                ) : (
                  <ChristmasTeddyMascot className="h-20 w-20 drop-shadow-[0_8px_16px_rgba(0,0,0,0.28)] sm:h-24 sm:w-24" />
                )
              ) : theme === "tet" ? (
                <TetLuckyEnvelopeMascot className="h-20 w-16 drop-shadow-[0_8px_16px_rgba(148,34,28,0.38)] sm:h-24 sm:w-20" />
              ) : theme === "reunification" ? (
                <ReunificationStarMedalMascot className="h-20 w-20 drop-shadow-[0_10px_18px_rgba(128,12,18,0.48)] sm:h-24 sm:w-24" />
              ) : (
                <BlackFridayVipCardMascot className="h-[72px] w-24 drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)] sm:h-20 sm:w-28" />
              )}
              <span className="-mt-1.5 rounded-full border border-bronze/50 bg-surface/95 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-bronze shadow-sm backdrop-blur-md">
                {theme === "christmas"
                  ? isEn
                    ? "Noël Gift"
                    : "Quà Noel"
                  : theme === "tet"
                    ? isEn
                      ? "Lì Xì"
                      : "Mở Lì Xì"
                    : theme === "reunification"
                      ? isEn
                        ? "30/4 -15%"
                        : "Quà 30/4"
                      : isEn
                        ? "VIP -20%"
                        : "Thẻ Đen -20%"}
              </span>
            </button>
          )}

          {/* Compact Circular Speaker Control — collapses to a single speaker icon at rest, expands gently on hover */}
          {(() => {
            const activeTrackMeta = getThemeTrackMeta(theme, customAudio, trackIndex);
            const activeTrackLabel = getThemeAudioLabel(theme, isEn, customAudio, trackIndex);
            const trackCountLabel = playlist.length > 1 ? `${(trackIndex % playlist.length) + 1}/${playlist.length}` : "";
            return (
          <div
            data-testid="festive-audio-dock"
            data-audio-playing={musicPlaying ? "true" : "false"}
            data-audio-src={activeTrackMeta?.src ?? ""}
            data-audio-track-index={String(trackIndex)}
            data-audio-playlist-length={String(playlist.length)}
            className="group/audio flex h-10 items-center rounded-full border border-line-strong bg-surface/95 text-fg shadow-[0_6px_22px_rgba(0,0,0,0.22)] backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-bronze hover:bg-surface"
          >
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={
                musicPlaying
                  ? isEn
                    ? "Mute festive music"
                    : "Tắt âm thanh lễ hội"
                  : isEn
                    ? "Play festive music"
                    : "Bật âm thanh lễ hội"
              }
              title={
                musicPlaying
                  ? isEn
                    ? `Mute · ${activeTrackLabel}`
                    : `Tắt · ${activeTrackLabel}`
                  : isEn
                    ? `Play · ${activeTrackLabel}`
                    : `Bật · ${activeTrackLabel}`
              }
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-fg transition-colors duration-200 hover:text-bronze active:scale-95"
            >
              {musicPlaying ? (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute inset-1.5 rounded-full border border-bronze/45 animate-ping opacity-40"
                  />
                  <Volume2 className="h-[17px] w-[17px] text-bronze" />
                </>
              ) : (
                <VolumeX className="h-[17px] w-[17px] text-fg-secondary transition-colors group-hover/audio:text-bronze" />
              )}
            </button>

            {/* Hover-revealed compact track title, next-track skip & visual FX toggle (zero width at rest) */}
            <div className="flex max-w-0 items-center overflow-hidden opacity-0 transition-[max-width,opacity,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/audio:max-w-[320px] group-hover/audio:pr-2 group-hover/audio:opacity-100 group-focus-within/audio:max-w-[320px] group-focus-within/audio:pr-2 group-focus-within/audio:opacity-100">
              <button
                type="button"
                onClick={toggleMusic}
                className="max-w-[195px] truncate whitespace-nowrap pr-2 font-mono text-[10px] uppercase tracking-[0.12em] text-fg transition-colors hover:text-bronze"
                title={activeTrackLabel}
              >
                {trackCountLabel ? `${trackCountLabel} · ${activeTrackLabel}` : activeTrackLabel}
              </button>
              {playlist.length > 1 && (
                <button
                  type="button"
                  data-testid="festive-audio-next"
                  onClick={handleNextTrack}
                  aria-label={isEn ? "Next track" : "Chuyển bài tiếp theo"}
                  title={isEn ? "Next track in playlist" : "Chuyển sang bài tiếp theo"}
                  className="mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-fg-secondary transition-colors hover:text-bronze active:scale-95"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
              )}
              <span className="mr-1.5 h-3.5 w-px shrink-0 bg-line" aria-hidden="true" />
              <button
                type="button"
                onClick={toggleFx}
                aria-label={fxEnabled ? "Tắt hiệu ứng lễ hội" : "Bật hiệu ứng lễ hội"}
                title={
                  fxEnabled
                    ? isEn
                      ? "Hide festive visuals"
                      : "Ẩn hiệu ứng lễ hội"
                    : isEn
                      ? "Show festive visuals"
                      : "Hiện hiệu ứng lễ hội"
                }
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-fg-secondary transition-colors hover:text-bronze"
              >
                {fxEnabled ? <Sparkles className="h-3.5 w-3.5 text-bronze" /> : <EyeOff className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
            );
          })()}
        </div>
      </div>
    </>
  );
}
