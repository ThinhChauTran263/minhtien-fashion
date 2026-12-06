"use client";

import { useCallback, useSyncExternalStore } from "react";

let audioEnabled = false;
let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastGlideAt = 0;

interface AmbientNodes {
  masterGain: GainNode;
  oscillators: OscillatorNode[];
  filter: BiquadFilterNode;
}
let ambient: AmbientNodes | null = null;

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((fn) => fn());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return audioEnabled;
}

function getServerSnapshot() {
  return false;
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) {
      audioCtx = new Ctor();
    }
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  try {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
      return noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  } catch {
    return null;
  }
}

export function setAtelierAudioEnabled(next: boolean): void {
  if (audioEnabled === next) return;
  audioEnabled = next;
  if (next) {
    getContext();
  } else {
    stopCinemaAmbient();
  }
  emitChange();
}

export function useAtelierAudio() {
  const enabled = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setEnabled = useCallback((next: boolean) => {
    setAtelierAudioEnabled(next);
  }, []);

  const toggle = useCallback(() => {
    setAtelierAudioEnabled(!audioEnabled);
  }, []);

  return { enabled, setEnabled, toggle };
}

/**
 * Whisper-soft satin-brass ring & wood rail glide (~90ms, gain <= 0.055),
 * throttled to >= 65ms so rapid pointer sweeps stay musical.
 */
export function playHangerGlide(): void {
  if (!audioEnabled || typeof window === "undefined") return;
  const nowMs = performance.now();
  if (nowMs - lastGlideAt < 65) return;
  lastGlideAt = nowMs;

  const ctx = getContext();
  if (!ctx) return;

  try {
    const t = ctx.currentTime;

    // Subtle brass ring chime
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1780, t);
    osc.frequency.exponentialRampToValueAtTime(1240, t + 0.075);

    oscGain.gain.setValueAtTime(0.0001, t);
    oscGain.gain.linearRampToValueAtTime(0.032, t + 0.008);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);

    // Subtle wood-rail slide texture
    const buf = getNoiseBuffer(ctx);
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, t);
      filter.Q.setValueAtTime(2.2, t);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, t);
      nGain.gain.linearRampToValueAtTime(0.022, t + 0.015);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(t);
      src.stop(t + 0.095);
    }
  } catch {
    // Ignore audio errors
  }
}

/**
 * Soft bandpass-filtered textile rustle when lifting a garment (~140ms, gain <= 0.05).
 */
export function playFabricLift(): void {
  if (!audioEnabled || typeof window === "undefined") return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const buf = getNoiseBuffer(ctx);
    if (!buf) return;

    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(780, t);
    filter.frequency.linearRampToValueAtTime(1120, t + 0.09);
    filter.Q.setValueAtTime(1.4, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.048, t + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.145);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.15);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Gentle damped brass hook settle click when returning a garment (~75ms, gain <= 0.05).
 */
export function playHangerReturn(): void {
  if (!audioEnabled || typeof window === "undefined") return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(920, t);
    osc.frequency.exponentialRampToValueAtTime(540, t + 0.065);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.042, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Ultra-subtle filtered D-minor9 screening-room pad (gain: 0.03, 600ms fade in).
 * Plays only when atelier audio is enabled.
 */
export function startCinemaAmbient(): void {
  if (!audioEnabled || typeof window === "undefined") return;
  if (ambient) return;

  const ctx = getContext();
  if (!ctx) return;

  try {
    const t = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, t);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, t);
    masterGain.gain.linearRampToValueAtTime(0.03, t + 0.6);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // D3, A3, E4, F4 (warm chamber D-minor9 voicing)
    const freqs = [146.83, 220.0, 329.63, 349.23];
    const oscillators: OscillatorNode[] = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, t);
      voiceGain.gain.setValueAtTime(idx === 0 ? 0.36 : 0.2, t);
      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start(t);
      return osc;
    });

    ambient = { masterGain, oscillators, filter };
  } catch {
    ambient = null;
  }
}

/**
 * Smoothly fades out and stops the screening-room harmonic pad.
 */
export function stopCinemaAmbient(): void {
  if (!ambient) return;
  const current = ambient;
  ambient = null;

  try {
    const ctx = audioCtx;
    if (!ctx) {
      current.oscillators.forEach((o) => {
        try {
          o.stop();
        } catch {
          /* ignore */
        }
      });
      return;
    }

    const t = ctx.currentTime;
    current.masterGain.gain.cancelScheduledValues(t);
    current.masterGain.gain.setValueAtTime(
      Math.max(0.0001, current.masterGain.gain.value),
      t
    );
    current.masterGain.gain.linearRampToValueAtTime(0.0001, t + 0.35);

    window.setTimeout(() => {
      current.oscillators.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          /* ignore */
        }
      });
      try {
        current.filter.disconnect();
        current.masterGain.disconnect();
      } catch {
        /* ignore */
      }
    }, 380);
  } catch {
    /* ignore */
  }
}
