"use client";

import type { CampaignThemeKey } from "@/components/campaign-provider";

/**
 * Polyphonic Web Audio API Festive Music Box & Atelier Chime Synthesizer.
 * Zero external MP3 dependencies — plays reliably offline & in production:
 * - christmas: "Jingle Bells" + "We Wish You a Merry Christmas" (celesta + sleigh bells)
 * - tet: Vietnamese Pentatonic Spring Melody ("Giai điệu Ngày Xuân" — đàn tranh timbre)
 * - valentine: Romantic Parisian Celesta Waltz
 * - womens-day / spring: Delicate Botanical Harp Arpeggio
 * - summer / autumn / winter / black-friday: Refined Ambient Salon Chords
 */

interface NoteStep {
  freq: number; // Hz (0 = rest)
  beats: number;
  harmony?: number; // optional bass/harmony Hz
  bell?: boolean; // optional sleigh-bell shimmer
}

// MIDI-accurate note frequencies
const N: Record<string, number> = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5,
  G3: 196.0, A3: 220.0, B3: 246.94, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61,
};

// "Jingle Bells" chorus + "We Wish You a Merry Christmas" phrase
const CHRISTMAS_MELODY: NoteStep[] = [
  // Jin-gle bells, jin-gle bells, jin-gle all the way
  { freq: N.E5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2, harmony: N.G3, bell: true },
  { freq: N.E5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2, harmony: N.G3, bell: true },
  { freq: N.E5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.G5, beats: 1 },
  { freq: N.C5, beats: 1.5, harmony: N.E4 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 4, harmony: N.C4, bell: true },
  // Oh what fun it is to ride in a one-horse o-pen sleigh
  { freq: N.F5, beats: 1, harmony: N.F4, bell: true },
  { freq: N.F5, beats: 1 },
  { freq: N.F5, beats: 1.5, harmony: N.C4 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.F5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 1, harmony: N.G3 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.E5, beats: 1, harmony: N.D4, bell: true },
  { freq: N.D5, beats: 1 },
  { freq: N.D5, beats: 1, harmony: N.G3 },
  { freq: N.E5, beats: 1 },
  { freq: N.D5, beats: 2, harmony: N.G3, bell: true },
  { freq: N.G5, beats: 2, harmony: N.B3 },
  // Second half ending cleanly on C5
  { freq: N.E5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2, harmony: N.G3, bell: true },
  { freq: N.E5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2, harmony: N.G3, bell: true },
  { freq: N.E5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.G5, beats: 1 },
  { freq: N.C5, beats: 1.5, harmony: N.E4 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 3, harmony: N.C4, bell: true },
  { freq: 0, beats: 1 },
  { freq: N.F5, beats: 1, harmony: N.F4, bell: true },
  { freq: N.F5, beats: 1 },
  { freq: N.F5, beats: 1.5 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.F5, beats: 1, harmony: N.C4 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 1 },
  { freq: N.G5, beats: 1, harmony: N.G3, bell: true },
  { freq: N.G5, beats: 1 },
  { freq: N.F5, beats: 1 },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 4, harmony: N.C4, bell: true },
];

// Joyful Vietnamese Pentatonic Spring Melody (C D E G A — Đàn Tranh style)
const TET_MELODY: NoteStep[] = [
  { freq: N.G5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.A5, beats: 0.5 },
  { freq: N.G5, beats: 0.5 },
  { freq: N.E5, beats: 1, harmony: N.G3 },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 1.5, harmony: N.C4, bell: true },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 2, harmony: N.G3 },
  { freq: N.G5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.E5, beats: 1 },
  { freq: N.G5, beats: 1, harmony: N.G3 },
  { freq: N.A5, beats: 1 },
  { freq: N.C6, beats: 2, harmony: N.C4, bell: true },
  { freq: N.A5, beats: 1 },
  { freq: N.G5, beats: 1 },
  { freq: N.E5, beats: 1, harmony: N.A3, bell: true },
  { freq: N.G5, beats: 1 },
  { freq: N.A5, beats: 1.5, harmony: N.D4 },
  { freq: N.G5, beats: 0.5 },
  { freq: N.E5, beats: 1, harmony: N.G3 },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 2, harmony: N.C4, bell: true },
  { freq: N.D5, beats: 1, harmony: N.G3 },
  { freq: N.E5, beats: 1 },
  { freq: N.G5, beats: 1, harmony: N.E4 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.C5, beats: 3, harmony: N.C4, bell: true },
  { freq: 0, beats: 1 },
];

// Uplifting Ceremonial Vietnamese Heritage Fanfare for April 30th (Đại Lễ 30/4)
const REUNIFICATION_MELODY: NoteStep[] = [
  { freq: N.C5, beats: 1, harmony: N.C4, bell: true },
  { freq: N.E5, beats: 1 },
  { freq: N.G5, beats: 1.5, harmony: N.E4, bell: true },
  { freq: N.A5, beats: 0.5 },
  { freq: N.G5, beats: 2, harmony: N.C4 },
  { freq: N.E5, beats: 1, harmony: N.G3 },
  { freq: N.G5, beats: 1 },
  { freq: N.C6, beats: 2, harmony: N.C4, bell: true },
  { freq: N.A5, beats: 1, harmony: N.F3 },
  { freq: N.G5, beats: 1 },
  { freq: N.E5, beats: 1.5, harmony: N.C4 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 2, harmony: N.G3, bell: true },
  { freq: N.D5, beats: 1, harmony: N.G3 },
  { freq: N.E5, beats: 1 },
  { freq: N.G5, beats: 1, harmony: N.E4 },
  { freq: N.A5, beats: 1 },
  { freq: N.C6, beats: 3, harmony: N.C4, bell: true },
  { freq: 0, beats: 1 },
];

// Romantic Parisian Waltz for Valentine
const VALENTINE_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 2, harmony: N.C4 },
  { freq: N.G5, beats: 1 },
  { freq: N.F5, beats: 1.5, harmony: N.A3 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 2, harmony: N.F3 },
  { freq: N.E5, beats: 1 },
  { freq: N.D5, beats: 3, harmony: N.G3 },
  { freq: N.G5, beats: 2, harmony: N.E4 },
  { freq: N.A5, beats: 1 },
  { freq: N.G5, beats: 1.5, harmony: N.C4 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.E5, beats: 1 },
  { freq: N.D5, beats: 2, harmony: N.G3 },
  { freq: N.E5, beats: 1 },
  { freq: N.C5, beats: 3, harmony: N.C4 },
];

// Gentle Botanical Harp for Spring / Women's Day / Other Seasons
const SPRING_HARP_MELODY: NoteStep[] = [
  { freq: N.C5, beats: 1, harmony: N.C4 },
  { freq: N.E5, beats: 1 },
  { freq: N.G5, beats: 1, harmony: N.E4 },
  { freq: N.B5, beats: 1 },
  { freq: N.A5, beats: 1.5, harmony: N.F3 },
  { freq: N.G5, beats: 0.5 },
  { freq: N.E5, beats: 2, harmony: N.C4 },
  { freq: N.D5, beats: 1, harmony: N.G3 },
  { freq: N.F5, beats: 1 },
  { freq: N.A5, beats: 1 },
  { freq: N.G5, beats: 1, harmony: N.E4 },
  { freq: N.E5, beats: 2, harmony: N.C4 },
  { freq: N.C5, beats: 2, harmony: N.C4 },
];

class FestiveAudioPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private playing = false;
  private currentTheme: CampaignThemeKey = "classic";
  private stepIdx = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getScore(theme: CampaignThemeKey): { notes: NoteStep[]; bpm: number; plucked: boolean } {
    if (theme === "christmas") return { notes: CHRISTMAS_MELODY, bpm: 138, plucked: false };
    if (theme === "tet") return { notes: TET_MELODY, bpm: 124, plucked: true };
    if (theme === "reunification") return { notes: REUNIFICATION_MELODY, bpm: 118, plucked: false };
    if (theme === "valentine") return { notes: VALENTINE_MELODY, bpm: 104, plucked: false };
    return { notes: SPRING_HARP_MELODY, bpm: 108, plucked: true };
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    durationSec: number,
    volume: number,
    plucked: boolean
  ) {
    if (!freq || freq <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = plucked ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now);

    // Subtle music-box / đàn tranh harmonic sparkle
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * (plucked ? 2 : 3), now);
    overGain.gain.setValueAtTime(volume * 0.22, now);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(durationSec * 0.6, 0.35));

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(durationSec * 1.15, 0.28));

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(durationSec * 1.2, 0.35));
    overtone.stop(now + Math.max(durationSec * 1.2, 0.35));
  }

  private playBellShimmer(ctx: AudioContext) {
    const now = ctx.currentTime;
    const freqs = [2637, 3136, 3951];
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.012, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }

  /** Play a joyful 3-note chime when clicking the Christmas Bear or Tết Bao Lì Xì */
  playFestiveChime(theme: CampaignThemeKey) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes =
      theme === "tet" || theme === "reunification"
        ? [N.C5, N.E5, N.G5, N.C6]
        : theme === "christmas"
          ? [N.E5, N.G5, N.C6]
          : [N.E5, N.G5, N.B5];
    notes.forEach((f, idx) => {
      window.setTimeout(() => {
        if (!this.ctx) return;
        this.playTone(this.ctx, f, 0.45, 0.075, theme === "tet");
        if (idx === notes.length - 1) this.playBellShimmer(this.ctx);
      }, idx * 85);
    });
  }

  start(theme: CampaignThemeKey) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.currentTheme = theme;
    this.playing = true;
    this.stepIdx = 0;
    this.scheduleNext();
  }

  private scheduleNext() {
    if (!this.playing || !this.ctx) return;
    const { notes, bpm, plucked } = this.getScore(this.currentTheme);
    const step = notes[this.stepIdx % notes.length];
    const beatSec = 60 / bpm;
    const durSec = step.beats * beatSec;

    if (step.freq > 0) {
      this.playTone(this.ctx, step.freq, durSec, 0.068, plucked);
    }
    if (step.harmony) {
      this.playTone(this.ctx, step.harmony, durSec * 1.4, 0.032, false);
    }
    if (step.bell) {
      this.playBellShimmer(this.ctx);
    }

    this.stepIdx = (this.stepIdx + 1) % notes.length;
    this.timer = window.setTimeout(() => this.scheduleNext(), Math.round(durSec * 1000));
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  isPlaying() {
    return this.playing;
  }
}

export const festiveAudio = new FestiveAudioPlayer();
