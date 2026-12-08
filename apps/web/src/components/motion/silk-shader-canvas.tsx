"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";

interface SilkShaderCanvasProps {
  className?: string;
  /** Intensity multiplier for monochrome silk satin highlights (default 1.0). */
  intensity?: number;
}

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_intensity;
uniform float u_lightMode;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = rot * p * 1.95;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(u_resolution, vec2(1.0));
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 pointerOffset = (u_pointer - 0.5) * vec2(aspect, 1.0);
  float t = u_time * 0.11;

  vec2 q = vec2(
    fbm(p * 1.45 + vec2(0.0, t * 0.6) + pointerOffset * 0.2),
    fbm(p * 1.45 + vec2(3.7, -t * 0.48) - pointerOffset * 0.15)
  );

  float fold = fbm(p * 1.8 + 1.95 * q + vec2(t * 0.28, -t * 0.2));
  float ridge = pow(clamp(1.0 - abs(fold - 0.52) * 3.5, 0.0, 1.0), 2.6);
  float sheen = smoothstep(0.35, 0.88, fold);

  float pointerDist = length(p - pointerOffset * 0.68);
  float pointerGlow = exp(-pointerDist * 2.8) * 0.24;

  // Dual-Theme Haute Couture Silk Satin:
  // Dark: deep velvet noir -> limestone silk sheen
  // Light: sunlit ivory gallery silk -> warm champagne bronze folds
  vec3 darkBase = vec3(0.039, 0.039, 0.043);    // #0A0A0B
  vec3 darkSatin = vec3(0.078, 0.078, 0.086);   // #141416
  vec3 darkTaupe = vec3(0.45, 0.43, 0.40);
  vec3 darkCrest = vec3(0.96, 0.95, 0.92);

  vec3 darkCol = mix(darkBase, darkSatin, sheen * 0.85);
  darkCol += darkTaupe * ridge * 0.22 * u_intensity;
  darkCol += darkCrest * pow(ridge, 2.2) * 0.16 * u_intensity;
  darkCol += darkCrest * pointerGlow * ridge * u_intensity;
  float vigDark = smoothstep(1.38, 0.2, length((uv - 0.5) * vec2(1.1, 1.0)));
  darkCol = mix(darkBase, darkCol, vigDark);

  vec3 lightBase = vec3(0.969, 0.961, 0.941);   // #F7F5F0 warm limestone
  vec3 lightSatin = vec3(0.937, 0.925, 0.898);  // #EFECE5 champagne fold
  vec3 lightBronze = vec3(0.76, 0.71, 0.61);    // soft bronze ridge
  vec3 lightPearl = vec3(1.0, 0.996, 0.988);    // ivory silk highlight

  vec3 lightCol = mix(lightBase, lightSatin, sheen * 0.65);
  lightCol = mix(lightCol, lightBronze, ridge * 0.14 * u_intensity);
  lightCol = mix(lightCol, lightPearl, pow(ridge, 2.0) * 0.42 * u_intensity);
  lightCol = mix(lightCol, lightPearl, clamp(pointerGlow * ridge * 1.4, 0.0, 0.35));

  vec3 col = mix(darkCol, lightCol, u_lightMode);

  float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.008;
  col = clamp(col + grain, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * WebGL2 drifting monochrome obsidian-ivory silk satin ripples.
 * Auto-pauses when offscreen via IntersectionObserver and falls back cleanly under
 * `prefers-reduced-motion` or when WebGL2 is unavailable.
 */
export function SilkShaderCanvas({ className, intensity = 1 }: SilkShaderCanvasProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lightModeRef = useRef(1);
  const [mounted, setMounted] = useState(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";
  lightModeRef.current = isDark ? 0 : 1;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      setFallback(true);
      return;
    }

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      setFallback(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFallback(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setFallback(true);
      return;
    }

    const positionLoc = gl.getAttribLocation(program, "a_position");
    const resolutionLoc = gl.getUniformLocation(program, "u_resolution");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const pointerLoc = gl.getUniformLocation(program, "u_pointer");
    const intensityLoc = gl.getUniformLocation(program, "u_intensity");
    const lightModeLoc = gl.getUniformLocation(program, "u_lightMode");

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    let width = 1;
    let height = 1;
    let cachedRect = container.getBoundingClientRect();
    let rectDirty = false;
    const resize = () => {
      cachedRect = container.getBoundingClientRect();
      rectDirty = false;
      // Soft satin folds are low-frequency gradients: 0.85x scale upscales smoothly via GPU bilinear filter (~5x less fragment shader cost!)
      const dpr = Math.min(window.devicePixelRatio || 1, 0.85);
      width = Math.max(1, Math.floor(cachedRect.width * dpr));
      height = Math.max(1, Math.floor(cachedRect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    };
    resize();

    const markRectDirty = () => {
      rectDirty = true;
    };
    window.addEventListener("scroll", markRectDirty, { passive: true });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const targetPointer = { x: 0.5, y: 0.5 };
    const currentPointer = { x: 0.5, y: 0.5 };
    let isInView = true;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !isInView) return;
      if (rectDirty) {
        cachedRect = container.getBoundingClientRect();
        rectDirty = false;
      }
      if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
      targetPointer.x = Math.min(1, Math.max(0, (e.clientX - cachedRect.left) / cachedRect.width));
      targetPointer.y = Math.min(1, Math.max(0, 1 - (e.clientY - cachedRect.top) / cachedRect.height));
    };

    const canTrackPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (canTrackPointer) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
    }

    let isTabVisible = !document.hidden;
    let rafId = 0;
    let startTime = performance.now();
    let lastFrameTs = startTime;
    let elapsedOffset = 0;

    const renderFrame = (now: number) => {
      if (!isInView || !isTabVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min(Math.max((now - lastFrameTs) / 16.6667, 0.25), 2.5);
      lastFrameTs = now;
      const lerpFactor = 1 - Math.pow(0.95, dt);
      currentPointer.x += (targetPointer.x - currentPointer.x) * lerpFactor;
      currentPointer.y += (targetPointer.y - currentPointer.y) * lerpFactor;

      const t = (now - startTime + elapsedOffset) * 0.001;
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(resolutionLoc, width, height);
      gl.uniform1f(timeLoc, t);
      gl.uniform2f(pointerLoc, currentPointer.x, currentPointer.y);
      gl.uniform1f(intensityLoc, intensity);
      gl.uniform1f(lightModeLoc, lightModeRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!rafId && isInView && isTabVisible && !motionQuery.matches) {
        startTime = performance.now();
        lastFrameTs = startTime;
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        elapsedOffset += performance.now() - startTime;
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? false;
        if (isInView) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onMotionChange = () => {
      if (motionQuery.matches) {
        stopLoop();
        setFallback(true);
      } else {
        setFallback(false);
        startLoop();
      }
    };
    motionQuery.addEventListener("change", onMotionChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("scroll", markRectDirty);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
      if (canTrackPointer) {
        window.removeEventListener("pointermove", handlePointerMove);
      }
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, [intensity]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-glisse-backdrop=""
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden bg-elevated",
        className
      )}
    >
      {fallback ? (
        <div
          className="h-full w-full"
          style={{
            background: isDark
              ? "radial-gradient(ellipse 75% 60% at 72% 24%, rgba(247, 245, 240, 0.07), transparent 62%), radial-gradient(ellipse 65% 55% at 22% 78%, rgba(184, 180, 172, 0.05), transparent 60%), linear-gradient(160deg, #0A0A0B 0%, #111113 55%, #0A0A0B 100%)"
              : "radial-gradient(ellipse 75% 60% at 72% 24%, rgba(140, 120, 83, 0.08), transparent 62%), radial-gradient(ellipse 65% 55% at 22% 78%, rgba(168, 148, 110, 0.06), transparent 60%), linear-gradient(160deg, #FAF9F6 0%, #F7F5F0 55%, #EFECE5 100%)",
          }}
        />
      ) : (
        <canvas ref={canvasRef} className="block h-full w-full" />
      )}
    </div>
  );
}
