"use client";

/**
 * HiDPI Offscreen Canvas Sprite Atlas
 *
 * Pre-renders every glowing particle, snowflake, petal, maple leaf, heart, 5-point star,
 * firework spark, sky-bloom flash, and LED drone ONCE onto compact offscreen bitmaps.
 *
 * Runtime 60/144fps loops replace per-particle `ctx.shadowBlur`, `createRadialGradient()`,
 * and repeated vector path stroking with hardware-accelerated `ctx.drawImage()` blits —
 * eliminating thousands of per-frame Gaussian blur passes with 100% identical visual craft.
 */

export interface SpriteBitmap {
  canvas: HTMLCanvasElement;
  logicalSize: number; // CSS px diameter (sprite is centered at logicalSize / 2)
}

const SPRITE_SCALE = 2; // Crisp HiDPI pre-render regardless of screen DPR

function makeSprite(logicalSize: number, draw: (ctx: CanvasRenderingContext2D, half: number) => void): SpriteBitmap {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(logicalSize * SPRITE_SCALE);
  canvas.height = Math.ceil(logicalSize * SPRITE_SCALE);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(SPRITE_SCALE, SPRITE_SCALE);
    draw(ctx, logicalSize / 2);
  }
  return { canvas, logicalSize };
}

/** Pre-baked glowing crystalline 6-branch snowflake sprite (zero runtime shadowBlur!) */
export function createSnowflakeSprite(color: string, detailed: boolean): SpriteBitmap {
  return makeSprite(34, (ctx, c) => {
    // Soft ambient frost halo baked into bitmap
    const halo = ctx.createRadialGradient(c, c, 1, c, c, 15);
    halo.addColorStop(0, "rgba(255,255,255,0.42)");
    halo.addColorStop(0.55, "rgba(255,255,255,0.12)");
    halo.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(c, c, 15, 0, Math.PI * 2);
    ctx.fill();

    const r = 10.5;
    ctx.translate(c, c);
    ctx.strokeStyle = color;
    ctx.lineWidth = detailed ? 1.5 : 1.3;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      if (detailed) {
        const bx = Math.cos(a) * r * 0.62;
        const by = Math.sin(a) * r * 0.62;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.6) * r * 0.28, by + Math.sin(a + 0.6) * r * 0.28);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.6) * r * 0.28, by + Math.sin(a - 0.6) * r * 0.28);
      }
    }
    ctx.stroke();
  });
}

/** Pre-baked blossom petal (Hoa Mai / Hoa Đào / Sakura) */
export function createPetalSprite(color: string): SpriteBitmap {
  return makeSprite(26, (ctx, c) => {
    const r = 9.5;
    ctx.translate(c, c);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.9, -r * 0.5, r * 0.75, r * 0.7, 0, r);
    ctx.bezierCurveTo(-r * 0.75, r * 0.7, -r * 0.9, -r * 0.5, 0, -r);
    ctx.fill();
  });
}

/** Pre-baked autumn maple leaf sprite */
export function createMapleLeafSprite(color: string): SpriteBitmap {
  return makeSprite(30, (ctx, c) => {
    const r = 10;
    ctx.translate(c, c);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.15);
    ctx.lineTo(r * 0.28, -r * 0.45);
    ctx.lineTo(r * 0.95, -r * 0.65);
    ctx.lineTo(r * 0.52, -r * 0.05);
    ctx.lineTo(r * 1.05, r * 0.45);
    ctx.lineTo(r * 0.3, r * 0.42);
    ctx.lineTo(0, r * 1.1);
    ctx.lineTo(-r * 0.3, r * 0.42);
    ctx.lineTo(-r * 1.05, r * 0.45);
    ctx.lineTo(-r * 0.52, -r * 0.05);
    ctx.lineTo(-r * 0.95, -r * 0.65);
    ctx.lineTo(-r * 0.28, -r * 0.45);
    ctx.closePath();
    ctx.fill();
  });
}

/** Pre-baked Valentine heart sprite */
export function createHeartSprite(color: string): SpriteBitmap {
  return makeSprite(28, (ctx, c) => {
    const r = 9.5;
    ctx.translate(c, c);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.38);
    ctx.bezierCurveTo(-r, -r * 0.35, -r * 0.65, -r * 1.1, 0, -r * 0.45);
    ctx.bezierCurveTo(r * 0.65, -r * 1.1, r, -r * 0.35, 0, r * 0.38);
    ctx.fill();
  });
}

/** Pre-baked glowing 5-point golden star sprite */
export function createStarSprite(color: string): SpriteBitmap {
  return makeSprite(32, (ctx, c) => {
    const halo = ctx.createRadialGradient(c, c, 1, c, c, 14);
    halo.addColorStop(0, "rgba(255,224,102,0.52)");
    halo.addColorStop(0.55, "rgba(255,224,102,0.14)");
    halo.addColorStop(1, "rgba(255,224,102,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(c, c, 14, 0, Math.PI * 2);
    ctx.fill();

    const r = 9.5;
    ctx.translate(c, c);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.42;
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
  });
}

/** Pre-baked glowing radial orb / spark / LED drone / sky flash sprite */
export function createGlowOrbSprite(color: string, logicalSize = 24, hotCore = true): SpriteBitmap {
  return makeSprite(logicalSize, (ctx, c) => {
    const r = c - 1;
    const grad = ctx.createRadialGradient(c, c, 0, c, c, r);
    if (hotCore) {
      grad.addColorStop(0, "#FFFDF5");
      grad.addColorStop(0.26, color);
      grad.addColorStop(0.55, `${color}66`);
      grad.addColorStop(1, `${color}00`);
    } else {
      grad.addColorStop(0, color);
      grad.addColorStop(0.45, `${color}55`);
      grad.addColorStop(1, `${color}00`);
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Simple cached lookup table per Canvas instance */
export class SpriteAtlasCache {
  private map = new Map<string, SpriteBitmap>();

  getOrCreate(key: string, factory: () => SpriteBitmap): SpriteBitmap {
    let sp = this.map.get(key);
    if (!sp) {
      sp = factory();
      this.map.set(key, sp);
    }
    return sp;
  }

  clear() {
    this.map.clear();
  }
}
