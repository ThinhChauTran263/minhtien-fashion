"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import {
  useCampaignTransition,
  type CampaignThemeKey,
} from "@/components/campaign-provider";
import { GallopingReindeerSleighSvg } from "@/components/motion/festive-artwork";
import { festiveAudio } from "@/lib/festive-audio";

interface ThemeTransitionStyle {
  backdrop: string;
  doorBg: string;
  accent: string;
  kickerVi: string;
  kickerEn: string;
  titleVi: string;
  titleEn: string;
  subtitleVi: string;
  subtitleEn: string;
  labelVi: string;
  labelEn: string;
  variant: "split-doors" | "silk-veil";
  particleKind:
    | "tet-blossom-fw"
    | "christmas-blizzard"
    | "reunification-stars-fw"
    | "vault-sparks"
    | "valentine-hearts"
    | "camellia-petals"
    | "spring-sakura"
    | "summer-sun"
    | "autumn-leaves"
    | "winter-snow"
    | "classic-gold-dust";
}

const TRANSITION_STYLES: Record<CampaignThemeKey, ThemeTransitionStyle> = {
  tet: {
    backdrop:
      "radial-gradient(ellipse at 50% 42%, rgba(138,19,24,0.96) 0%, rgba(74,9,14,0.97) 58%, rgba(30,4,7,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #6E1016 0%, #44090D 52%, #240407 100%)",
    accent: "#F5CF6B",
    kickerVi: "KHAI XUÂN NHÀ MỐT · CHUYỂN GIAO DIỆN",
    kickerEn: "LUNAR NEW YEAR · LIVE THEME SHIFT",
    titleVi: "Tết Nguyên Đán",
    titleEn: "Lunar New Year",
    subtitleVi: "Hoa Mai · Hoa Đào · Pháo Hoa An Khang",
    subtitleEn: "Golden Apricot · Blossom & Heritage Fireworks",
    labelVi: "Tết Nguyên Đán",
    labelEn: "Tết",
    variant: "split-doors",
    particleKind: "tet-blossom-fw",
  },
  christmas: {
    backdrop:
      "radial-gradient(ellipse at 50% 42%, rgba(16,58,42,0.96) 0%, rgba(10,34,25,0.97) 58%, rgba(5,16,12,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #123D2C 0%, #0A241A 52%, #05120D 100%)",
    accent: "#F4D78B",
    kickerVi: "ATELIER OF DREAMS · CHUYỂN GIAO DIỆN",
    kickerEn: "ATELIER OF DREAMS · LIVE THEME SHIFT",
    titleVi: "Mùa Lễ Hội Giáng Sinh",
    titleEn: "Noël · Christmas Edition",
    subtitleVi: "Đàn Tuần Lộc · Bão Tuyết Vàng Champagne",
    subtitleEn: "Galloping Reindeer · Champagne Snowfall",
    labelVi: "Giáng Sinh",
    labelEn: "Christmas",
    variant: "silk-veil",
    particleKind: "christmas-blizzard",
  },
  reunification: {
    backdrop:
      "radial-gradient(ellipse at 50% 42%, rgba(132,16,24,0.96) 0%, rgba(58,10,16,0.97) 58%, rgba(18,7,14,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #7D1018 0%, #460910 55%, #1A060C 100%)",
    accent: "#FFE066",
    kickerVi: "TỰ HÀO THỐNG NHẤT · CHUYỂN GIAO DIỆN",
    kickerEn: "SAIGON HERITAGE · LIVE THEME SHIFT",
    titleVi: "Đại Lễ 30/4 – 1/5",
    titleEn: "Reunification Day · Apr 30",
    subtitleVi: "Pháo Hoa Sài Gòn · Sao Vàng Rực Rỡ",
    subtitleEn: "Saigon Fireworks · Rising Golden Stars",
    labelVi: "Đại Lễ 30/4",
    labelEn: "April 30th",
    variant: "split-doors",
    particleKind: "reunification-stars-fw",
  },
  "black-friday": {
    backdrop:
      "radial-gradient(ellipse at 50% 45%, rgba(26,24,22,0.98) 0%, rgba(10,10,12,0.99) 62%, rgba(4,4,6,0.99) 100%)",
    doorBg: "linear-gradient(180deg, #161517 0%, #0B0B0D 52%, #050507 100%)",
    accent: "#E5C168",
    kickerVi: "PRIVATE VAULT -20% · CHUYỂN GIAO DIỆN",
    kickerEn: "PRIVATE VAULT -20% · LIVE THEME SHIFT",
    titleVi: "Black Friday Noir",
    titleEn: "Black Friday Vault",
    subtitleVi: "Mở Khóa Kho Lưu Trữ Đặc Quyền",
    subtitleEn: "Unlocking Limited Archive Access",
    labelVi: "Black Friday",
    labelEn: "Black Friday",
    variant: "split-doors",
    particleKind: "vault-sparks",
  },
  valentine: {
    backdrop:
      "radial-gradient(ellipse at 50% 42%, rgba(92,20,44,0.96) 0%, rgba(48,11,24,0.97) 60%, rgba(20,5,11,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #5C142C 0%, #310A18 58%, #16040B 100%)",
    accent: "#F7A8BE",
    kickerVi: "L'AMOUR EN ATELIER · CHUYỂN GIAO DIỆN",
    kickerEn: "L'AMOUR EN ATELIER · LIVE THEME SHIFT",
    titleVi: "Valentine 14/2",
    titleEn: "Valentine's Day",
    subtitleVi: "Cánh Hồng Nhung · Nhịp Đập Lãng Mạn",
    subtitleEn: "Velvet Rose Petals · Parisian Romance",
    labelVi: "Valentine 14/2",
    labelEn: "Valentine",
    variant: "silk-veil",
    particleKind: "valentine-hearts",
  },
  "womens-day": {
    backdrop:
      "radial-gradient(ellipse at 50% 42%, rgba(94,42,58,0.95) 0%, rgba(54,22,34,0.97) 60%, rgba(24,10,16,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #5E2A3A 0%, #371622 58%, #1B0A11 100%)",
    accent: "#F8C8D4",
    kickerVi: "GIFT CONCIERGE · CHUYỂN GIAO DIỆN",
    kickerEn: "MARCH 8TH EDITION · LIVE THEME SHIFT",
    titleVi: "Quốc Tế Phụ Nữ 8/3",
    titleEn: "International Women's Day",
    subtitleVi: "Cánh Hoa Trà Phấn Hồng · Quà Tặng Tinh Tế",
    subtitleEn: "Blush Camellia Petals · Bespoke Gifting",
    labelVi: "Quốc Tế Phụ Nữ 8/3",
    labelEn: "March 8th",
    variant: "silk-veil",
    particleKind: "camellia-petals",
  },
  spring: {
    backdrop:
      "radial-gradient(ellipse at 50% 42%, rgba(36,56,42,0.95) 0%, rgba(20,34,24,0.97) 60%, rgba(10,18,13,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #24382A 0%, #142218 58%, #0A120D 100%)",
    accent: "#FAD7E0",
    kickerVi: "SPRING ATELIER · CHUYỂN GIAO DIỆN",
    kickerEn: "SPRING ATELIER · LIVE THEME SHIFT",
    titleVi: "Bộ Sưu Tập Mùa Xuân",
    titleEn: "Spring Collection",
    subtitleVi: "Làn Gió Anh Đào · Chất Liệu Thoáng Nhẹ",
    subtitleEn: "Sakura Breeze · Light Tailoring",
    labelVi: "Mùa Xuân",
    labelEn: "Spring",
    variant: "silk-veil",
    particleKind: "spring-sakura",
  },
  summer: {
    backdrop:
      "radial-gradient(ellipse at 50% 42%, rgba(98,64,28,0.95) 0%, rgba(56,36,16,0.97) 60%, rgba(24,15,7,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #62401C 0%, #382410 58%, #180F07 100%)",
    accent: "#FFE49E",
    kickerVi: "RIVIERA SUMMER · CHUYỂN GIAO DIỆN",
    kickerEn: "RIVIERA SUMMER · LIVE THEME SHIFT",
    titleVi: "Chiến Dịch Mùa Hạ",
    titleEn: "Riviera Summer",
    subtitleVi: "Ánh Nắng Địa Trung Hải · Lanh Bỉ & AirCool",
    subtitleEn: "Mediterranean Sun · Belgian Linen",
    labelVi: "Mùa Hạ",
    labelEn: "Summer",
    variant: "silk-veil",
    particleKind: "summer-sun",
  },
  autumn: {
    backdrop:
      "radial-gradient(ellipse at 50% 42%, rgba(78,38,18,0.96) 0%, rgba(44,21,10,0.97) 60%, rgba(19,9,5,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #4E2612 0%, #2C150A 58%, #130905 100%)",
    accent: "#F0B76A",
    kickerVi: "ARCHITECTURAL TAILORING · CHUYỂN GIAO DIỆN",
    kickerEn: "AUTUMN TAILORING · LIVE THEME SHIFT",
    titleVi: "Bộ Sưu Tập Mùa Thu",
    titleEn: "Autumn Collection",
    subtitleVi: "Cơn Gió Lá Phong · Sắc Nâu Đồng Ấm Áp",
    subtitleEn: "Amber Maple Gust · Warm Bronze Palette",
    labelVi: "Mùa Thu",
    labelEn: "Autumn",
    variant: "silk-veil",
    particleKind: "autumn-leaves",
  },
  winter: {
    backdrop:
      "radial-gradient(ellipse at 50% 42%, rgba(22,38,58,0.96) 0%, rgba(12,22,36,0.97) 60%, rgba(6,11,19,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #16263A 0%, #0C1624 58%, #060B13 100%)",
    accent: "#D3E7FA",
    kickerVi: "WINTER CAPSULE · CHUYỂN GIAO DIỆN",
    kickerEn: "WINTER CAPSULE · LIVE THEME SHIFT",
    titleVi: "Ấn Phẩm Mùa Đông",
    titleEn: "Winter Capsule",
    subtitleVi: "Lốc Tuyết Alpine · Heavyweight & Outerwear",
    subtitleEn: "Alpine Snow Squall · Heavyweight Craft",
    labelVi: "Mùa Đông",
    labelEn: "Winter",
    variant: "silk-veil",
    particleKind: "winter-snow",
  },
  classic: {
    backdrop:
      "radial-gradient(ellipse at 50% 45%, rgba(26,24,22,0.96) 0%, rgba(14,13,12,0.97) 62%, rgba(8,8,8,0.98) 100%)",
    doorBg: "linear-gradient(180deg, #1C1A18 0%, #11100F 55%, #090808 100%)",
    accent: "#D4B886",
    kickerVi: "MINH TIẾN ATELIER · CHUYỂN GIAO DIỆN",
    kickerEn: "MINH TIẾN ATELIER · LIVE THEME SHIFT",
    titleVi: "Maison Classic",
    titleEn: "Maison Classic",
    subtitleVi: "Trở Về Phòng Trưng Bày Nguyên Bản",
    subtitleEn: "Returning to Timeless Gallery",
    labelVi: "Maison Classic",
    labelEn: "Classic",
    variant: "split-doors",
    particleKind: "classic-gold-dust",
  },
};

interface MorphParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  spin: number;
  alpha: number;
  color: string;
  shape: "petal" | "flake" | "star" | "heart" | "leaf" | "spark";
  life?: number;
  maxLife?: number;
}

function drawPetal(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 0.9, -r * 0.5, r * 0.75, r * 0.7, 0, r);
  ctx.bezierCurveTo(-r * 0.75, r * 0.7, -r * 0.9, -r * 0.5, 0, -r);
  ctx.fill();
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.42;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.35);
  ctx.bezierCurveTo(-r, -r * 0.35, -r * 0.65, -r * 1.1, 0, -r * 0.45);
  ctx.bezierCurveTo(r * 0.65, -r * 1.1, r, -r * 0.35, 0, r * 0.35);
  ctx.fill();
}

function drawLeaf(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.15);
  ctx.lineTo(r * 0.3, -r * 0.45);
  ctx.lineTo(r * 0.95, -r * 0.6);
  ctx.lineTo(r * 0.5, -r * 0.05);
  ctx.lineTo(r * 1.0, r * 0.45);
  ctx.lineTo(r * 0.28, r * 0.4);
  ctx.lineTo(0, r * 1.05);
  ctx.lineTo(-r * 0.28, r * 0.4);
  ctx.lineTo(-r * 1.0, r * 0.45);
  ctx.lineTo(-r * 0.5, -r * 0.05);
  ctx.lineTo(-r * 0.95, -r * 0.6);
  ctx.lineTo(-r * 0.3, -r * 0.45);
  ctx.closePath();
  ctx.fill();
}

function drawFlake(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.stroke();
}

/**
 * Full-screen destination-themed cinematic morph overlay when Admin switches active
 * campaign theme live (zero page reload for connected shoppers!).
 */
export function CampaignTransitionOverlay() {
  const transition = useCampaignTransition();
  const locale = useLocale();
  const isEn = locale === "en";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastChimeIdRef = useRef<number>(0);
  const [entered, setEntered] = useState(false);

  // Animate cleanly from open/transparent -> closed/opaque on mount of each new transition
  useEffect(() => {
    if (!transition) {
      setEntered(false);
      return;
    }
    setEntered(false);
    let r2 = 0;
    const r1 = window.requestAnimationFrame(() => {
      r2 = window.requestAnimationFrame(() => {
        setEntered(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(r1);
      window.cancelAnimationFrame(r2);
    };
  }, [transition?.id]);

  // Play subtle destination-themed chime if shopper already enabled festive audio
  useEffect(() => {
    if (!transition) return;
    if (lastChimeIdRef.current !== transition.id && festiveAudio.isPlaying()) {
      lastChimeIdRef.current = transition.id;
      festiveAudio.playFestiveChime(transition.toTheme);
    }
  }, [transition]);

  // 60fps Destination-Themed Particle & Fireworks Swirl Canvas
  useEffect(() => {
    if (!transition) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const style = TRANSITION_STYLES[transition.toTheme];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles: MorphParticle[] = [];
    const spawnFirework = (cx: number, cy: number, colors: string[]) => {
      for (let i = 0; i < 36; i++) {
        const ang = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.18;
        const spd = 2.4 + Math.random() * 5.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2.2 + Math.random() * 2.8,
          rot: 0,
          spin: 0,
          alpha: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          shape: "spark",
          life: 0,
          maxLife: 48 + Math.random() * 26,
        });
      }
    };

    const count = 88;
    for (let i = 0; i < count; i++) {
      const k = style.particleKind;
      if (k === "tet-blossom-fw") {
        const isMai = Math.random() < 0.62;
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 2.6 + Math.random() * 3.8,
          vy: -1.4 + Math.random() * 3.2,
          size: 6 + Math.random() * 7.5,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.12,
          alpha: 0.72 + Math.random() * 0.28,
          color: isMai ? (Math.random() < 0.5 ? "#FFD75E" : "#F6B93B") : "#F79BB5",
          shape: "petal",
        });
      } else if (k === "christmas-blizzard" || k === "winter-snow") {
        const isGold = k === "christmas-blizzard" && Math.random() < 0.34;
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 3.4 + Math.random() * 4.5,
          vy: 1.2 + Math.random() * 2.4,
          size: 3.5 + Math.random() * 6.5,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.08,
          alpha: 0.65 + Math.random() * 0.35,
          color: isGold ? "#F6D98B" : Math.random() < 0.4 ? "#CFE6FA" : "#FFFFFF",
          shape: "flake",
        });
      } else if (k === "reunification-stars-fw") {
        particles.push({
          x: Math.random() * w,
          y: h * (0.2 + Math.random() * 0.8),
          vx: (Math.random() - 0.5) * 2.2,
          vy: -2.2 - Math.random() * 3.2,
          size: 5 + Math.random() * 6.5,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.09,
          alpha: 0.75 + Math.random() * 0.25,
          color: Math.random() < 0.75 ? "#FFE066" : "#FFF3C4",
          shape: "star",
        });
      } else if (k === "valentine-hearts") {
        const isHeart = Math.random() < 0.65;
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 2.0,
          vy: -1.8 - Math.random() * 2.6,
          size: 6 + Math.random() * 7.5,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.06,
          alpha: 0.65 + Math.random() * 0.32,
          color: Math.random() < 0.5 ? "#FF5C8A" : "#F8B4C8",
          shape: isHeart ? "heart" : "petal",
        });
      } else if (k === "camellia-petals" || k === "spring-sakura") {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 2.8 + Math.random() * 3.4,
          vy: 0.6 + Math.random() * 2.0,
          size: 5.5 + Math.random() * 6.5,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.1,
          alpha: 0.68 + Math.random() * 0.28,
          color:
            k === "spring-sakura"
              ? Math.random() < 0.25
                ? "#93C48B"
                : "#FBD2DE"
              : Math.random() < 0.5
                ? "#F7C5D0"
                : "#FFE4EB",
          shape: "petal",
        });
      } else if (k === "autumn-leaves") {
        const cols = ["#D95D24", "#E69138", "#B43718", "#F0B64B", "#C74F1E"];
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 3.6 + Math.random() * 4.4,
          vy: 1.0 + Math.random() * 2.2,
          size: 7 + Math.random() * 8,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.13,
          alpha: 0.76 + Math.random() * 0.24,
          color: cols[Math.floor(Math.random() * cols.length)],
          shape: "leaf",
        });
      } else {
        // vault-sparks, summer-sun, classic-gold-dust
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 2.6,
          vy: -1.4 - Math.random() * 2.2,
          size: 2.0 + Math.random() * 3.4,
          rot: 0,
          spin: 0,
          alpha: 0.55 + Math.random() * 0.42,
          color:
            k === "summer-sun"
              ? "#FFE799"
              : k === "vault-sparks"
                ? Math.random() < 0.5
                  ? "#F4D37B"
                  : "#E2E8F0"
                : "#E5CFA3",
          shape: "spark",
        });
      }
    }

    // Launch celebratory firework bursts on Tết & Đại Lễ 30/4!
    let fwTimers: number[] = [];
    if (style.particleKind === "tet-blossom-fw" || style.particleKind === "reunification-stars-fw") {
      const palette =
        style.particleKind === "tet-blossom-fw"
          ? ["#FFD966", "#FF5A5F", "#FFF3C4", "#FFA94D"]
          : ["#FFE066", "#FF4D4F", "#FFF5C2", "#F5B82E"];
      spawnFirework(w * 0.24, h * 0.28, palette);
      spawnFirework(w * 0.76, h * 0.26, palette);
      fwTimers = [
        window.setTimeout(() => spawnFirework(w * 0.5, h * 0.22, palette), 360),
        window.setTimeout(() => spawnFirework(w * 0.3, h * 0.65, palette), 720),
        window.setTimeout(() => spawnFirework(w * 0.72, h * 0.62, palette), 880),
      ];
    }

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.spin;

        if (p.maxLife !== undefined && p.life !== undefined) {
          p.life += 1;
          p.vy += 0.045;
          p.vx *= 0.98;
          p.vy *= 0.98;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
        } else {
          if (p.x > w + 30) p.x = -24;
          if (p.x < -30) p.x = w + 24;
          if (p.y > h + 30) p.y = -24;
          if (p.y < -30) p.y = h + 24;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;

        if (p.shape === "petal") {
          drawPetal(ctx, p.size);
        } else if (p.shape === "flake") {
          ctx.lineWidth = 1.4;
          ctx.shadowColor = "rgba(255,255,255,0.65)";
          ctx.shadowBlur = 5;
          drawFlake(ctx, p.size);
        } else if (p.shape === "star") {
          ctx.shadowColor = "rgba(255,224,102,0.65)";
          ctx.shadowBlur = 8;
          drawStar(ctx, p.size);
        } else if (p.shape === "heart") {
          drawHeart(ctx, p.size);
        } else if (p.shape === "leaf") {
          drawLeaf(ctx, p.size);
        } else {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      fwTimers.forEach((t) => window.clearTimeout(t));
    };
  }, [transition?.id, transition?.toTheme]);

  if (!transition) return null;

  const toStyle = TRANSITION_STYLES[transition.toTheme];
  const fromStyle = TRANSITION_STYLES[transition.fromTheme];
  const isSplit = toStyle.variant === "split-doors";
  const isExit = transition.phase === "exit";
  const isClosed = entered && !isExit;

  return (
    <div
      data-testid="campaign-live-transition"
      data-from-theme={transition.fromTheme}
      data-to-theme={transition.toTheme}
      data-phase={transition.phase}
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    >
      {/* Backdrop layer — either Split Luxury Doors (Tết / 30-4 / Black Friday / Classic) or Silk Veil */}
      {isSplit ? (
        <>
          <div
            className="absolute inset-y-0 left-0 w-1/2 border-r transition-transform duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              background: toStyle.doorBg,
              borderColor: `${toStyle.accent}55`,
              transform: isClosed ? "translate3d(0, 0, 0)" : "translate3d(-102%, 0, 0)",
            }}
          />
          <div
            className="absolute inset-y-0 right-0 w-1/2 border-l transition-transform duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              background: toStyle.doorBg,
              borderColor: `${toStyle.accent}55`,
              transform: isClosed ? "translate3d(0, 0, 0)" : "translate3d(102%, 0, 0)",
            }}
          />
          {/* Razor-sharp golden scanline seam on Black Friday & Imperial doors */}
          <div
            className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 transition-opacity duration-500"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${toStyle.accent} 50%, transparent 100%)`,
              opacity: transition.phase === "peak" ? 0.9 : 0,
            }}
          />
        </>
      ) : (
        <div
          className="absolute inset-0 backdrop-blur-md transition-opacity duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            background: toStyle.backdrop,
            opacity: isClosed ? 0.96 : 0,
          }}
        />
      )}

      {/* 60fps Destination-Specific Canvas Particles & Fireworks */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 transition-opacity duration-500"
        style={{ opacity: isClosed ? 1 : 0 }}
      />

      {/* Special Christmas Live Morph Feature: Galloping Reindeer Team racing across center screen! */}
      {transition.toTheme === "christmas" && (
        <div
          className="absolute top-[24%] left-0 transition-transform duration-[1900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform:
              transition.phase === "enter"
                ? "translate3d(-25vw, 18px, 0) rotate(-4deg)"
                : transition.phase === "peak"
                  ? "translate3d(36vw, -10px, 0) rotate(1deg)"
                  : "translate3d(118vw, -26px, 0) rotate(-6deg)",
          }}
        >
          <GallopingReindeerSleighSvg className="h-20 w-80 sm:h-24 sm:w-[420px]" />
        </div>
      )}

      {/* Center Luxury Editorial Crest announcing the live transition */}
      <div
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          opacity: isClosed ? 1 : 0,
          transform: isClosed ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, -14px, 0) scale(0.96)",
        }}
      >
        <div
          className="mb-3 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] backdrop-blur-md"
          style={{
            borderColor: `${toStyle.accent}55`,
            backgroundColor: "rgba(0,0,0,0.28)",
            color: toStyle.accent,
          }}
        >
          <span>{isEn ? fromStyle.labelEn : fromStyle.labelVi}</span>
          <span aria-hidden="true">→</span>
          <span className="font-semibold">{isEn ? toStyle.labelEn : toStyle.labelVi}</span>
        </div>

        <p
          className="font-mono text-[10px] uppercase tracking-[0.28em] sm:text-[11px]"
          style={{ color: toStyle.accent }}
        >
          {isEn ? toStyle.kickerEn : toStyle.kickerVi}
        </p>

        <h2 className="mt-2 font-display text-3xl font-medium tracking-[0.04em] text-[#FAF7F0] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] sm:text-5xl">
          {isEn ? toStyle.titleEn : toStyle.titleVi}
        </h2>

        <div
          className="my-3.5 h-px w-24"
          style={{
            background: `linear-gradient(90deg, transparent, ${toStyle.accent}, transparent)`,
          }}
        />

        <p className="max-w-md text-xs tracking-[0.06em] text-[#EFE7D8]/90 sm:text-sm">
          {isEn ? toStyle.subtitleEn : toStyle.subtitleVi}
        </p>
      </div>
    </div>
  );
}
