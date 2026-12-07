"use client";

import type { CampaignThemeKey } from "@/components/campaign-provider";

/**
 * Polyphonic Multi-Timbre Web Audio API Synthesizer — 10 Unique Musical Identities!
 * Every single holiday & season plays its own distinct instrument timbre, chord palette & melody:
 * - christmas     : "Jingle Bells" — Sparkling Celesta + real filtered metallic Sleigh Bells
 * - tet           : Vietnamese Pentatonic Spring Melody — Đàn Tranh plucked zither + woodblock
 * - reunification : Saigon Ceremonial Fanfare — Warm detuned Brass + soft Timpani pulse
 * - black-friday  : Saint Laurent Paris Runway — Deep Analog Sub-Bass Synth + Minimalist Hi-Hat
 * - valentine     : Parisian Café 3/4 Waltz — Warm Rhodes / Accordion major-7th chords
 * - womens-day    : March 8th Serenade — Sparkling Concert Harp arpeggios in F-major
 * - spring        : Morning Garden — Breathy Bamboo Flute (Sáo Trúc) + gentle chime
 * - summer        : Riviera Lounge — Syncopated Bossa Nova Rhodes + soft rimshot groove
 * - autumn        : Golden Hour Nocturne — Intimate damped Felt Piano in A-minor
 * - winter        : Alpine Frost — Crystalline High Ice-Bells + gentle filtered snow-breeze pad
 */

type InstrumentKind =
  | "celesta"
  | "dan-tranh"
  | "brass"
  | "runway-synth"
  | "rhodes"
  | "harp"
  | "flute"
  | "bossa-rhodes"
  | "felt-piano"
  | "ice-bell";

interface NoteStep {
  freq: number; // Lead Hz (0 = rest)
  beats: number;
  chord?: number[]; // Optional accompanying harmony / bass notes
  perc?: "sleigh" | "woodblock" | "timpani" | "hihat" | "rimshot" | "wind";
}

// MIDI-accurate pitch table (C2..E6)
const N: Record<string, number> = {
  A2: 110.0, B2: 123.47, C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51,
};

// 1. CHRISTMAS — "Jingle Bells" with sparkling Sleigh Bells
const CHRISTMAS_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 1, chord: [N.C4, N.G4], perc: "sleigh" },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2, chord: [N.G3, N.C4], perc: "sleigh" },
  { freq: N.E5, beats: 1, chord: [N.C4, N.G4], perc: "sleigh" },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2, chord: [N.G3, N.C4], perc: "sleigh" },
  { freq: N.E5, beats: 1, chord: [N.C4, N.G4], perc: "sleigh" },
  { freq: N.G5, beats: 1 },
  { freq: N.C5, beats: 1.5, chord: [N.E4, N.G4] },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 4, chord: [N.C4, N.G4], perc: "sleigh" },
  { freq: N.F5, beats: 1, chord: [N.F3, N.A4], perc: "sleigh" },
  { freq: N.F5, beats: 1 },
  { freq: N.F5, beats: 1.5, chord: [N.C4, N.F4] },
  { freq: N.F5, beats: 0.5 },
  { freq: N.F5, beats: 1, chord: [N.C4, N.G4], perc: "sleigh" },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 1, chord: [N.G3, N.C4] },
  { freq: N.E5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.G5, beats: 1, chord: [N.G3, N.B4], perc: "sleigh" },
  { freq: N.G5, beats: 1 },
  { freq: N.F5, beats: 1 },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 4, chord: [N.C4, N.E4, N.G4], perc: "sleigh" },
];

// 2. TẾT NGUYÊN ĐÁN — Vietnamese Pentatonic Đàn Tranh + Woodblock
const TET_MELODY: NoteStep[] = [
  { freq: N.G5, beats: 1, chord: [N.C4, N.G4], perc: "woodblock" },
  { freq: N.A5, beats: 0.5 },
  { freq: N.G5, beats: 0.5 },
  { freq: N.E5, beats: 1, chord: [N.G3, N.D4] },
  { freq: N.D5, beats: 1, perc: "woodblock" },
  { freq: N.C5, beats: 1.5, chord: [N.C4, N.G4] },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 2, chord: [N.G3, N.E4], perc: "woodblock" },
  { freq: N.G5, beats: 1, chord: [N.C4, N.G4] },
  { freq: N.E5, beats: 1, perc: "woodblock" },
  { freq: N.G5, beats: 1, chord: [N.A3, N.E4] },
  { freq: N.A5, beats: 1 },
  { freq: N.C6, beats: 2, chord: [N.C4, N.G4], perc: "woodblock" },
  { freq: N.A5, beats: 1 },
  { freq: N.G5, beats: 1, perc: "woodblock" },
  { freq: N.E5, beats: 1, chord: [N.A3, N.E4] },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 3, chord: [N.C4, N.G4], perc: "woodblock" },
  { freq: 0, beats: 1 },
];

// 3. ĐẠI LỄ 30/4 — Majestic Warm Brass Fanfare + Timpani
const REUNIFICATION_MELODY: NoteStep[] = [
  { freq: N.C5, beats: 0.75, chord: [N.C3, N.G3, N.E4], perc: "timpani" },
  { freq: N.C5, beats: 0.25 },
  { freq: N.E5, beats: 1, chord: [N.C3, N.G3] },
  { freq: N.G5, beats: 2, chord: [N.C3, N.E4, N.G4], perc: "timpani" },
  { freq: N.A5, beats: 1, chord: [N.F3, N.C4] },
  { freq: N.G5, beats: 1 },
  { freq: N.E5, beats: 2, chord: [N.C3, N.G3, N.C4], perc: "timpani" },
  { freq: N.D5, beats: 1, chord: [N.G3, N.B3] },
  { freq: N.E5, beats: 0.5 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.G5, beats: 1.5, chord: [N.E3, N.G3, N.C4], perc: "timpani" },
  { freq: N.A5, beats: 0.5 },
  { freq: N.B5, beats: 1, chord: [N.G3, N.D4] },
  { freq: N.C6, beats: 3, chord: [N.C3, N.G3, N.E4], perc: "timpani" },
  { freq: 0, beats: 1 },
];

// 4. BLACK FRIDAY — Dark Parisian Runway Deep Synth Pulse + Minimalist Hi-Hat
const BLACK_FRIDAY_MELODY: NoteStep[] = [
  { freq: N.C3, beats: 0.5, chord: [N.C4, N.Eb4], perc: "hihat" },
  { freq: N.G3, beats: 0.5 },
  { freq: N.C4, beats: 0.5, perc: "hihat" },
  { freq: N.Eb4, beats: 0.5 },
  { freq: N.C3, beats: 0.5, chord: [N.G3, N.Bb3], perc: "hihat" },
  { freq: N.G3, beats: 0.5 },
  { freq: N.D4, beats: 0.5, perc: "hihat" },
  { freq: N.Bb3, beats: 0.5 },
  { freq: N.Ab3, beats: 0.5, chord: [N.C4, N.Eb4], perc: "hihat" },
  { freq: N.Eb3, beats: 0.5 },
  { freq: N.C4, beats: 0.5, perc: "hihat" },
  { freq: N.G4, beats: 0.5 },
  { freq: N.G3, beats: 0.5, chord: [N.B3, N.D4], perc: "hihat" },
  { freq: N.D3, beats: 0.5 },
  { freq: N.B3, beats: 0.5, perc: "hihat" },
  { freq: N.F4, beats: 0.5 },
];

// 5. VALENTINE — Romantic 3/4 Parisian Jazz Waltz (Warm Rhodes)
const VALENTINE_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 2, chord: [N.C3, N.G3, N.B3, N.E4] },
  { freq: N.G5, beats: 1 },
  { freq: N.F5, beats: 1.5, chord: [N.A2, N.E3, N.G3, N.C4] },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 2, chord: [N.F3, N.A3, N.C4, N.E4] },
  { freq: N.E5, beats: 1 },
  { freq: N.D5, beats: 3, chord: [N.G3, N.B3, N.D4, N.F4] },
  { freq: N.G5, beats: 2, chord: [N.E3, N.B3, N.D4, N.G4] },
  { freq: N.A5, beats: 1 },
  { freq: N.G5, beats: 1.5, chord: [N.A2, N.E3, N.G3, N.C4] },
  { freq: N.F5, beats: 0.5 },
  { freq: N.E5, beats: 1 },
  { freq: N.D5, beats: 2, chord: [N.D3, N.A3, N.C4, N.F4] },
  { freq: N.B4, beats: 1 },
  { freq: N.C5, beats: 3, chord: [N.C3, N.G3, N.B3, N.E4] },
];

// 6. WOMEN'S DAY 8/3 — Luminous Concert Harp Serenade in F Major
const WOMENS_DAY_MELODY: NoteStep[] = [
  { freq: N.F4, beats: 0.5, chord: [N.F3] },
  { freq: N.A4, beats: 0.5 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.A5, beats: 1.5, chord: [N.C4] },
  { freq: N.G5, beats: 0.5 },
  { freq: N.F5, beats: 2, chord: [N.D3, N.A3] },
  { freq: N.Bb4, beats: 0.5, chord: [N.Bb3] },
  { freq: N.D5, beats: 0.5 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.A5, beats: 0.5 },
  { freq: N.G5, beats: 1.5, chord: [N.C3, N.G3] },
  { freq: N.E5, beats: 0.5 },
  { freq: N.F5, beats: 2, chord: [N.F3, N.C4] },
];

// 7. SPRING — Breathy Bamboo Flute (Sáo Trúc) Morning Garden
const SPRING_FLUTE_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 1.5, chord: [N.C4, N.G4] },
  { freq: N.G5, beats: 0.5 },
  { freq: N.A5, beats: 1, chord: [N.A3, N.E4] },
  { freq: N.B5, beats: 1 },
  { freq: N.A5, beats: 1.5, chord: [N.F3, N.C4] },
  { freq: N.G5, beats: 0.5 },
  { freq: N.E5, beats: 2, chord: [N.C4, N.G4] },
  { freq: N.D5, beats: 1, chord: [N.G3, N.D4] },
  { freq: N.E5, beats: 1 },
  { freq: N.G5, beats: 2, chord: [N.E3, N.B3] },
  { freq: N.E5, beats: 1, chord: [N.A3, N.E4] },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 2, chord: [N.C4, N.G4] },
];

// 8. SUMMER — Riviera Mediterranean Bossa Nova Lounge (Syncopated Rhodes + Rimshot)
const SUMMER_BOSSA_MELODY: NoteStep[] = [
  { freq: N.B4, beats: 0.75, chord: [N.C3, N.E3, N.G3, N.B3], perc: "rimshot" },
  { freq: N.D5, beats: 0.75 },
  { freq: N.E5, beats: 1.5, chord: [N.C3, N.E3, N.B3], perc: "rimshot" },
  { freq: N.G5, beats: 1, chord: [N.A2, N.G3, N.B3] },
  { freq: N.Fs5, beats: 0.75, chord: [N.D3, N.A3, N.C4], perc: "rimshot" },
  { freq: N.E5, beats: 0.75 },
  { freq: N.D5, beats: 1.5, chord: [N.G3, N.B3, N.F4], perc: "rimshot" },
  { freq: N.B4, beats: 1 },
  { freq: N.C5, beats: 0.75, chord: [N.F3, N.A3, N.E4], perc: "rimshot" },
  { freq: N.E5, beats: 0.75 },
  { freq: N.D5, beats: 1.5, chord: [N.G3, N.B3, N.E4], perc: "rimshot" },
  { freq: N.C5, beats: 1, chord: [N.C3, N.G3, N.B3] },
];

// 9. AUTUMN — Melancholic Felt Piano Nocturne in A Minor
const AUTUMN_PIANO_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 2, chord: [N.A2, N.E3, N.C4] },
  { freq: N.C5, beats: 1 },
  { freq: N.B4, beats: 1, chord: [N.E3, N.B3] },
  { freq: N.A4, beats: 2, chord: [N.F3, N.C4, N.E4] },
  { freq: N.G4, beats: 1 },
  { freq: N.A4, beats: 1 },
  { freq: N.B4, beats: 2, chord: [N.D3, N.A3, N.F4] },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 1, chord: [N.E3, N.G3, N.B3] },
  { freq: N.B4, beats: 2, chord: [N.E3, N.Ab3, N.E4] },
  { freq: N.A4, beats: 2, chord: [N.A2, N.E3, N.C4] },
];

// 10. WINTER — Crystalline High Ice-Bells + Soft Alpine Snow Breeze
const WINTER_ICE_MELODY: NoteStep[] = [
  { freq: N.E6, beats: 1.5, chord: [N.A3, N.E4], perc: "wind" },
  { freq: N.D6, beats: 0.5 },
  { freq: N.C6, beats: 2, chord: [N.F3, N.C4] },
  { freq: N.B5, beats: 1, chord: [N.G3, N.D4] },
  { freq: N.C6, beats: 1 },
  { freq: N.E6, beats: 2, chord: [N.C3, N.G3], perc: "wind" },
  { freq: N.D6, beats: 1.5, chord: [N.D3, N.A3] },
  { freq: N.C6, beats: 0.5 },
  { freq: N.B5, beats: 2, chord: [N.E3, N.B3] },
  { freq: N.A5, beats: 4, chord: [N.A3, N.E4, N.A4], perc: "wind" },
];

class FestiveAudioPlayer {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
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
    if (!this.noiseBuffer && this.ctx) {
      const len = this.ctx.sampleRate * 1.5;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  private getScore(theme: CampaignThemeKey): {
    notes: NoteStep[];
    bpm: number;
    instrument: InstrumentKind;
  } {
    switch (theme) {
      case "christmas":
        return { notes: CHRISTMAS_MELODY, bpm: 138, instrument: "celesta" };
      case "tet":
        return { notes: TET_MELODY, bpm: 124, instrument: "dan-tranh" };
      case "reunification":
        return { notes: REUNIFICATION_MELODY, bpm: 112, instrument: "brass" };
      case "black-friday":
        return { notes: BLACK_FRIDAY_MELODY, bpm: 116, instrument: "runway-synth" };
      case "valentine":
        return { notes: VALENTINE_MELODY, bpm: 102, instrument: "rhodes" };
      case "womens-day":
        return { notes: WOMENS_DAY_MELODY, bpm: 114, instrument: "harp" };
      case "spring":
        return { notes: SPRING_FLUTE_MELODY, bpm: 98, instrument: "flute" };
      case "summer":
        return { notes: SUMMER_BOSSA_MELODY, bpm: 108, instrument: "bossa-rhodes" };
      case "autumn":
        return { notes: AUTUMN_PIANO_MELODY, bpm: 78, instrument: "felt-piano" };
      case "winter":
        return { notes: WINTER_ICE_MELODY, bpm: 84, instrument: "ice-bell" };
      default:
        return { notes: AUTUMN_PIANO_MELODY, bpm: 88, instrument: "felt-piano" };
    }
  }

  private playInstrumentNote(
    ctx: AudioContext,
    freq: number,
    durationSec: number,
    volume: number,
    instrument: InstrumentKind
  ) {
    if (!freq || freq <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    filter.type = "lowpass";
    let attack = 0.015;
    let release = Math.max(durationSec * 1.15, 0.3);

    switch (instrument) {
      case "celesta":
        osc.type = "sine";
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(freq * 3, now);
        overGain.gain.setValueAtTime(volume * 0.25, now);
        filter.frequency.setValueAtTime(6000, now);
        break;
      case "dan-tranh":
        // Crisp Vietnamese plucked zither with quick bright overtone decay + micro pitch-grace
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq * 0.985, now);
        osc.frequency.exponentialRampToValueAtTime(freq, now + 0.035);
        osc2.type = "sawtooth";
        osc2.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(volume * 0.16, now);
        filter.frequency.setValueAtTime(3600, now);
        filter.frequency.exponentialRampToValueAtTime(1200, now + 0.32);
        attack = 0.005;
        release = Math.max(durationSec * 1.25, 0.42);
        break;
      case "brass":
        // Warm ceremonial brass fanfare (dual detuned sawtooth through warm 1.5kHz filter)
        osc.type = "sawtooth";
        osc2.type = "sawtooth";
        osc2.frequency.setValueAtTime(freq * 1.004, now);
        overGain.gain.setValueAtTime(volume * 0.45, now);
        filter.frequency.setValueAtTime(750, now);
        filter.frequency.linearRampToValueAtTime(1850, now + 0.11);
        filter.frequency.exponentialRampToValueAtTime(1100, now + release);
        attack = 0.045;
        volume *= 0.65;
        break;
      case "runway-synth":
        // Deep Paris fashion week sub-bass pulse
        osc.type = "sawtooth";
        osc2.type = "square";
        osc2.frequency.setValueAtTime(freq * 0.5, now);
        overGain.gain.setValueAtTime(volume * 0.32, now);
        filter.frequency.setValueAtTime(1350, now);
        filter.frequency.exponentialRampToValueAtTime(280, now + Math.min(durationSec * 0.9, 0.28));
        filter.Q.setValueAtTime(3.2, now);
        attack = 0.006;
        release = Math.max(durationSec * 0.95, 0.18);
        volume *= 0.72;
        break;
      case "rhodes":
      case "bossa-rhodes":
        // Warm mellow electric Rhodes tine
        osc.type = "sine";
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(volume * 0.18, now);
        filter.frequency.setValueAtTime(2200, now);
        attack = 0.012;
        release = Math.max(durationSec * 1.3, 0.45);
        break;
      case "harp":
        // Delicate plucked concert harp
        osc.type = "triangle";
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(volume * 0.2, now);
        filter.frequency.setValueAtTime(4200, now);
        attack = 0.006;
        release = Math.max(durationSec * 1.5, 0.6);
        break;
      case "flute":
        // Soft breathy bamboo flute with gentle vibrato
        osc.type = "sine";
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(volume * 0.08, now);
        filter.frequency.setValueAtTime(2600, now);
        attack = 0.075;
        release = Math.max(durationSec * 1.05, 0.35);
        break;
      case "felt-piano":
        // Intimate warm damped felt piano
        osc.type = "triangle";
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(volume * 0.1, now);
        filter.frequency.setValueAtTime(1250, now);
        filter.frequency.exponentialRampToValueAtTime(480, now + Math.max(durationSec * 1.2, 0.6));
        attack = 0.018;
        release = Math.max(durationSec * 1.35, 0.7);
        break;
      case "ice-bell":
        // Shimmering crystalline glass bells (non-integer glassy overtone)
        osc.type = "sine";
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(freq * 2.756, now);
        overGain.gain.setValueAtTime(volume * 0.14, now);
        filter.frequency.setValueAtTime(7500, now);
        attack = 0.008;
        release = Math.max(durationSec * 1.5, 0.75);
        volume *= 0.72;
        break;
    }

    if (instrument !== "dan-tranh") {
      osc.frequency.setValueAtTime(freq, now);
    }

    overGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(release * 0.65, 0.42));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + release);

    osc.connect(filter);
    osc2.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + release + 0.05);
    osc2.stop(now + release + 0.05);
  }

  private playPercussion(ctx: AudioContext, perc: NonNullable<NoteStep["perc"]>) {
    const now = ctx.currentTime;

    if (perc === "sleigh") {
      // Sparkling high metallic sleigh-bell jingle
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(8400, now);
        bp.Q.setValueAtTime(4.5, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.032, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.16);
      }
      for (const f of [3136, 4186]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.009, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now);
        o.stop(now + 0.2);
      }
      return;
    }

    if (perc === "woodblock") {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(880, now);
      o.frequency.exponentialRampToValueAtTime(620, now + 0.045);
      g.gain.setValueAtTime(0.035, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.07);
      return;
    }

    if (perc === "timpani") {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(110, now);
      o.frequency.exponentialRampToValueAtTime(65, now + 0.28);
      g.gain.setValueAtTime(0.075, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.36);
      return;
    }

    if (perc === "hihat" || perc === "rimshot") {
      if (!this.noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = perc === "hihat" ? "highpass" : "bandpass";
      hp.frequency.setValueAtTime(perc === "hihat" ? 7200 : 1850, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(perc === "hihat" ? 0.02 : 0.028, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      src.connect(hp);
      hp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.055);
      return;
    }

    if (perc === "wind" && this.noiseBuffer) {
      // Soft ethereal alpine snow breeze swell
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(520, now);
      bp.frequency.linearRampToValueAtTime(920, now + 0.65);
      bp.frequency.linearRampToValueAtTime(480, now + 1.3);
      bp.Q.setValueAtTime(2.5, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.016, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 1.4);
    }
  }

  /** Play a themed celebratory chime when clicking holiday mascots */
  playFestiveChime(theme: CampaignThemeKey) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const { instrument } = this.getScore(theme);
    const notes =
      theme === "tet" || theme === "reunification"
        ? [N.C5, N.E5, N.G5, N.C6]
        : theme === "black-friday"
          ? [N.C4, N.Eb4, N.G4, N.C5]
          : [N.E5, N.G5, N.C6];
    notes.forEach((f, idx) => {
      window.setTimeout(() => {
        if (!this.ctx) return;
        this.playInstrumentNote(this.ctx, f, 0.42, 0.072, instrument);
        if (idx === notes.length - 1 && theme === "christmas") {
          this.playPercussion(this.ctx, "sleigh");
        }
      }, idx * 80);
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
    const { notes, bpm, instrument } = this.getScore(this.currentTheme);
    const step = notes[this.stepIdx % notes.length];
    const beatSec = 60 / bpm;
    const durSec = step.beats * beatSec;

    if (step.freq > 0) {
      this.playInstrumentNote(this.ctx, step.freq, durSec, 0.068, instrument);
    }
    if (step.chord && step.chord.length > 0) {
      const chordVol = Math.min(0.024, 0.055 / step.chord.length);
      for (const cf of step.chord) {
        this.playInstrumentNote(
          this.ctx,
          cf,
          durSec * 1.35,
          chordVol,
          instrument === "runway-synth" ? "runway-synth" : instrument === "brass" ? "brass" : "felt-piano"
        );
      }
    }
    if (step.perc) {
      this.playPercussion(this.ctx, step.perc);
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
