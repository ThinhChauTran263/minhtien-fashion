"use client";

import type { CampaignAudioConfigDTO, CampaignThemeKey } from "@/components/campaign-provider";

/**
 * IDM-Proof Multi-Track Web Audio Soundtrack Engine (21 Curated Classics + Admin Custom MP3 Support).
 *
 * Streams raw bytes through `/api/ambience?t=<base64url>` (`application/octet-stream`, no `.mp3`/`.ogg`
 * extension in the URL) and decodes + plays them directly inside Web Audio API (`AudioBufferSourceNode`
 * + `GainNode`). This guarantees:
 * 1. ZERO download manager hijacking (IDM / Cốc Cốc / FDM never pop up a download dialog!).
 * 2. Sample-accurate boutique fade-in / fade-out and instant pause/resume offset preservation.
 * 3. Seamless sequential playlist auto-advance (Track 1 -> Track 2 -> Track 3 -> loop) with
 *    automatic fallback to our 10-instrument synthesizer if any codec is unavailable.
 */

export interface FestiveTrackMeta {
  src: string;
  labelVi: string;
  labelEn: string;
  work: string;
  artist: string;
  isCustom?: boolean;
}

export const THEME_AUDIO_PLAYLISTS: Partial<Record<CampaignThemeKey, FestiveTrackMeta[]>> = {
  christmas: [
    {
      src: "/media/audio/christmas.mp3",
      labelVi: "Jingle Bells · Noël",
      labelEn: "Jingle Bells · Noël",
      work: "Jingle Bells",
      artist: "Kevin MacLeod",
    },
    {
      src: "/media/audio/christmas-2.ogg",
      labelVi: "We Wish You a Merry Christmas",
      labelEn: "We Wish You a Merry Christmas",
      work: "We Wish You a Merry Christmas",
      artist: "Kevin MacLeod",
    },
    {
      src: "/media/audio/christmas-3.ogg",
      labelVi: "Silent Night · Đêm Thánh",
      labelEn: "Silent Night",
      work: "Silent Night",
      artist: "Kevin MacLeod",
    },
  ],
  tet: [
    {
      src: "/media/audio/tet.ogg",
      labelVi: "Cung Hỷ Cung Hỷ · Tết",
      labelEn: "Gong Xi Gong Xi · Tết",
      work: "Gong Xi Gong Xi (Chúc Tết)",
      artist: "Chen Gexin & Yao Lee",
    },
    {
      src: "/media/audio/tet-2.mp3",
      labelVi: "Auld Lang Syne · Giao Thừa",
      labelEn: "Auld Lang Syne · New Year",
      work: "Auld Lang Syne",
      artist: "USAF Heritage Band",
    },
  ],
  reunification: [
    {
      src: "/media/audio/reunification-2.mp3",
      labelVi: "Ode to Joy · Khúc Khải Hoàn",
      labelEn: "Beethoven · Ode to Joy",
      work: "Ode to Joy (Symphony No. 9)",
      artist: "Ludwig van Beethoven",
    },
    {
      src: "/media/audio/reunification.ogg",
      labelVi: "Radetzky March · 30/4",
      labelEn: "Radetzky March · Apr 30",
      work: "Radetzky March",
      artist: "Johann Strauss Sr.",
    },
  ],
  "black-friday": [
    {
      src: "/media/audio/black-friday.mp3",
      labelVi: "Acid Trumpet · Runway",
      labelEn: "Acid Trumpet · Runway",
      work: "Acid Trumpet",
      artist: "Kevin MacLeod",
    },
    {
      src: "/media/audio/black-friday-2.mp3",
      labelVi: "Vibe Ace · Paris Lounge",
      labelEn: "Vibe Ace · Paris Lounge",
      work: "Vibe Ace",
      artist: "Kevin MacLeod",
    },
  ],
  valentine: [
    {
      src: "/media/audio/valentine-2.ogg",
      labelVi: "Für Elise · Valentine",
      labelEn: "Beethoven · Für Elise",
      work: "Für Elise",
      artist: "Ludwig van Beethoven",
    },
    {
      src: "/media/audio/valentine.ogg",
      labelVi: "Clair de Lune · Ánh Trăng",
      labelEn: "Debussy · Clair de Lune",
      work: "Clair de Lune",
      artist: "Claude Debussy",
    },
  ],
  "womens-day": [
    {
      src: "/media/audio/womens-day.mp3",
      labelVi: "Canon in D · 8/3",
      labelEn: "Canon in D · March 8",
      work: "Canon in D Major",
      artist: "Johann Pachelbel · Kevin MacLeod",
    },
    {
      src: "/media/audio/womens-day-2.ogg",
      labelVi: "Blue Danube · Dòng Sông Xanh",
      labelEn: "Strauss · Blue Danube",
      work: "The Blue Danube Waltz",
      artist: "Johann Strauss II",
    },
  ],
  spring: [
    {
      src: "/media/audio/spring.ogg",
      labelVi: "Vivaldi · Mùa Xuân",
      labelEn: "Vivaldi · Spring",
      work: "The Four Seasons: Spring",
      artist: "Antonio Vivaldi · John Harrison",
    },
    {
      src: "/media/audio/spring-2.ogg",
      labelVi: "Grieg · Morning Mood",
      labelEn: "Grieg · Morning Mood",
      work: "Morning Mood (Peer Gynt)",
      artist: "Edvard Grieg",
    },
  ],
  summer: [
    {
      src: "/media/audio/summer.mp3",
      labelVi: "Bossa Nova · Mùa Hạ",
      labelEn: "Bossa Nova · Summer",
      work: "BossaBossa",
      artist: "Kevin MacLeod",
    },
    {
      src: "/media/audio/summer-2.ogg",
      labelVi: "Vivaldi · Mùa Hạ",
      labelEn: "Vivaldi · Summer",
      work: "The Four Seasons: Summer",
      artist: "Antonio Vivaldi · John Harrison",
    },
  ],
  autumn: [
    {
      src: "/media/audio/autumn.ogg",
      labelVi: "Chopin · Nocturne Thu",
      labelEn: "Chopin · Nocturne Op. 9",
      work: "Nocturne Op. 9 No. 2",
      artist: "Frédéric Chopin",
    },
    {
      src: "/media/audio/autumn-2.ogg",
      labelVi: "Vivaldi · Mùa Thu",
      labelEn: "Vivaldi · Autumn",
      work: "The Four Seasons: Autumn",
      artist: "Antonio Vivaldi · John Harrison",
    },
  ],
  winter: [
    {
      src: "/media/audio/winter.ogg",
      labelVi: "Vivaldi · Mùa Đông",
      labelEn: "Vivaldi · Winter",
      work: "The Four Seasons: Winter",
      artist: "Antonio Vivaldi · USAF Band",
    },
    {
      src: "/media/audio/winter-2.ogg",
      labelVi: "Nutcracker · Sugar Plum",
      labelEn: "Tchaikovsky · Sugar Plum",
      work: "Dance of the Sugar Plum Fairy",
      artist: "Pyotr Ilyich Tchaikovsky",
    },
  ],
};

/** Encodes `/media/audio/...` or `/uploads/audio/...` into an opaque base64url token with zero media extensions */
export function toOpaqueAmbienceUrl(src: string): string {
  if (typeof window === "undefined") return src;
  try {
    const bytes = new TextEncoder().encode(src);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const b64url = window.btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    return `/api/ambience?t=${b64url}`;
  } catch {
    return src;
  }
}

export function resolveThemePlaylist(
  theme: CampaignThemeKey,
  customAudio?: CampaignAudioConfigDTO | null
): FestiveTrackMeta[] {
  const defaults = THEME_AUDIO_PLAYLISTS[theme] ?? [];
  const customTracks: FestiveTrackMeta[] = (customAudio?.tracks ?? [])
    .filter((t) => Boolean(t?.url && t?.title))
    .map((t) => ({
      src: t.url,
      labelVi: t.title,
      labelEn: t.title,
      work: t.title,
      artist: "Minh Tiến Custom",
      isCustom: true,
    }));

  if (customTracks.length === 0) return defaults;
  if (customAudio?.mode === "replace") return customTracks;
  if (customAudio?.mode === "prepend") return [...customTracks, ...defaults];
  return [...defaults, ...customTracks];
}

export function getThemeTrackMeta(
  theme: CampaignThemeKey,
  customAudio?: CampaignAudioConfigDTO | null,
  trackIndex = 0
): FestiveTrackMeta | null {
  const list = resolveThemePlaylist(theme, customAudio);
  if (!list.length) return null;
  return list[((trackIndex % list.length) + list.length) % list.length];
}

export function getThemeAudioLabel(
  theme: CampaignThemeKey,
  isEn: boolean,
  customAudio?: CampaignAudioConfigDTO | null,
  trackIndex = 0
): string {
  const track = getThemeTrackMeta(theme, customAudio, trackIndex);
  if (track) return isEn ? track.labelEn : track.labelVi;
  return isEn ? "Atelier Ambience" : "Nhạc Nhà Mốt";
}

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
  freq: number;
  beats: number;
  chord?: number[];
  perc?: "sleigh" | "woodblock" | "timpani" | "hihat" | "rimshot" | "wind";
}

const N: Record<string, number> = {
  A2: 110.0, B2: 123.47, C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51,
};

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
];

const TET_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 0.5, chord: [N.A3, N.E4], perc: "woodblock" },
  { freq: N.E5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 1, chord: [N.C4, N.G4], perc: "woodblock" },
  { freq: N.C5, beats: 1 },
  { freq: N.D5, beats: 0.5, chord: [N.G3, N.D4] },
  { freq: N.D5, beats: 0.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.D5, beats: 1, chord: [N.E3, N.B3], perc: "woodblock" },
  { freq: N.A4, beats: 1 },
];

const REUNIFICATION_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 1, chord: [N.C3, N.G3, N.C4], perc: "timpani" },
  { freq: N.E5, beats: 1 },
  { freq: N.F5, beats: 1, chord: [N.F3, N.C4] },
  { freq: N.G5, beats: 1 },
  { freq: N.G5, beats: 1, chord: [N.G3, N.B3], perc: "timpani" },
  { freq: N.F5, beats: 1 },
  { freq: N.E5, beats: 1, chord: [N.C3, N.G3] },
  { freq: N.D5, beats: 1 },
];

const BLACK_FRIDAY_MELODY: NoteStep[] = [
  { freq: N.C3, beats: 0.5, chord: [N.C4, N.Eb4], perc: "hihat" },
  { freq: N.G3, beats: 0.5 },
  { freq: N.C4, beats: 0.5, perc: "hihat" },
  { freq: N.Eb4, beats: 0.5 },
  { freq: N.C3, beats: 0.5, chord: [N.G3, N.Bb3], perc: "hihat" },
  { freq: N.G3, beats: 0.5 },
  { freq: N.D4, beats: 0.5, perc: "hihat" },
  { freq: N.Bb3, beats: 0.5 },
];

const VALENTINE_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 2, chord: [N.C3, N.G3, N.B3, N.E4] },
  { freq: N.G5, beats: 1 },
  { freq: N.F5, beats: 1.5, chord: [N.A2, N.E3, N.G3, N.C4] },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 2, chord: [N.F3, N.A3, N.C4, N.E4] },
];

const WOMENS_DAY_MELODY: NoteStep[] = [
  { freq: N.F4, beats: 0.5, chord: [N.F3] },
  { freq: N.A4, beats: 0.5 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.A5, beats: 1.5, chord: [N.C4] },
  { freq: N.G5, beats: 0.5 },
  { freq: N.F5, beats: 2, chord: [N.D3, N.A3] },
];

const SPRING_FLUTE_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 1.5, chord: [N.C4, N.G4] },
  { freq: N.G5, beats: 0.5 },
  { freq: N.A5, beats: 1, chord: [N.A3, N.E4] },
  { freq: N.B5, beats: 1 },
  { freq: N.A5, beats: 1.5, chord: [N.F3, N.C4] },
  { freq: N.G5, beats: 0.5 },
  { freq: N.E5, beats: 2, chord: [N.C4, N.G4] },
];

const SUMMER_BOSSA_MELODY: NoteStep[] = [
  { freq: N.B4, beats: 0.75, chord: [N.C3, N.E3, N.G3, N.B3], perc: "rimshot" },
  { freq: N.D5, beats: 0.75 },
  { freq: N.E5, beats: 1.5, chord: [N.C3, N.E3, N.B3], perc: "rimshot" },
  { freq: N.G5, beats: 1, chord: [N.A2, N.G3, N.B3] },
];

const AUTUMN_PIANO_MELODY: NoteStep[] = [
  { freq: N.E5, beats: 2, chord: [N.A2, N.E3, N.C4] },
  { freq: N.C5, beats: 1 },
  { freq: N.B4, beats: 1, chord: [N.E3, N.B3] },
  { freq: N.A4, beats: 2, chord: [N.F3, N.C4, N.E4] },
];

const WINTER_ICE_MELODY: NoteStep[] = [
  { freq: N.E6, beats: 1.5, chord: [N.A3, N.E4], perc: "wind" },
  { freq: N.D6, beats: 0.5 },
  { freq: N.C6, beats: 2, chord: [N.F3, N.C4] },
  { freq: N.B5, beats: 1, chord: [N.G3, N.D4] },
];

const TARGET_VOLUME = 0.42;

export interface PlaybackSnapshot {
  playing: boolean;
  mode: "idle" | "file" | "synth";
  theme: CampaignThemeKey;
  trackIndex: number;
  playlistLength: number;
  track: FestiveTrackMeta | null;
}

type PlaybackListener = (state: PlaybackSnapshot) => void;

class FestiveAudioPlayer {
  private bufferCache = new Map<string, AudioBuffer>();
  private inflightLoads = new Map<string, Promise<AudioBuffer>>();
  private activeSource: AudioBufferSourceNode | null = null;
  private activeGain: GainNode | null = null;
  private activeSrcUrl: string | null = null;
  private activeStartedAt = 0;
  private activeOffset = 0;
  private pausedOffsets = new Map<string, number>();

  private previewSource: AudioBufferSourceNode | null = null;
  private previewGain: GainNode | null = null;

  private playToken = 0;
  private playbackMode: "idle" | "file" | "synth" = "idle";

  private currentTheme: CampaignThemeKey = "classic";
  private currentCustomAudio: CampaignAudioConfigDTO | null = null;
  private playlist: FestiveTrackMeta[] = [];
  private trackIndex = 0;
  private listeners = new Set<PlaybackListener>();

  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timer: number | null = null;
  private playing = false;
  private stepIdx = 0;

  subscribe(listener: PlaybackListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  getSnapshot(): PlaybackSnapshot {
    return {
      playing: this.playing,
      mode: this.playbackMode,
      theme: this.currentTheme,
      trackIndex: this.trackIndex,
      playlistLength: this.playlist.length,
      track: this.playlist[this.trackIndex] ?? null,
    };
  }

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

  /** Fetch opaque `application/octet-stream` bytes & decode into a cached Web Audio AudioBuffer (100% IDM-proof!) */
  private async loadDecodedBuffer(src: string, ctx: AudioContext): Promise<AudioBuffer> {
    const cached = this.bufferCache.get(src);
    if (cached) return cached;

    const pending = this.inflightLoads.get(src);
    if (pending) return pending;

    const promise = (async () => {
      const opaqueUrl = toOpaqueAmbienceUrl(src);
      const res = await fetch(opaqueUrl, { cache: "force-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const ab = await res.arrayBuffer();
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      this.bufferCache.set(src, decoded);
      return decoded;
    })();

    this.inflightLoads.set(src, promise);
    try {
      return await promise;
    } finally {
      this.inflightLoads.delete(src);
    }
  }

  private stopActiveBufferSource(immediate: boolean, saveOffset: boolean) {
    const src = this.activeSource;
    const gain = this.activeGain;
    const ctx = this.ctx;
    const url = this.activeSrcUrl;

    if (saveOffset && src && ctx && url) {
      const elapsed = Math.max(0, ctx.currentTime - this.activeStartedAt);
      const dur = src.buffer?.duration || 0;
      if (dur > 1) {
        this.pausedOffsets.set(url, (this.activeOffset + elapsed) % dur);
      }
    }

    this.activeSource = null;
    this.activeGain = null;
    this.activeSrcUrl = null;

    if (!src) return;
    src.onended = null;

    if (immediate || !gain || !ctx) {
      try {
        src.stop();
      } catch {
        // already stopped
      }
      src.disconnect();
      gain?.disconnect();
      return;
    }

    const now = ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.22);
      src.stop(now + 0.24);
    } catch {
      try {
        src.stop();
      } catch {
        // ignore
      }
    }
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
        return { notes: TET_MELODY, bpm: 122, instrument: "dan-tranh" };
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

  private clearSynthTimer() {
    if (this.timer !== null && typeof window !== "undefined") {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private startSynthFallback(theme: CampaignThemeKey, token: number) {
    if (!this.playing || token !== this.playToken) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playbackMode = "synth";
    this.currentTheme = theme;
    this.stepIdx = 0;
    this.emit();
    this.scheduleNext();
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
        osc.type = "sine";
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(volume * 0.18, now);
        filter.frequency.setValueAtTime(2200, now);
        attack = 0.012;
        release = Math.max(durationSec * 1.3, 0.45);
        break;
      case "harp":
        osc.type = "triangle";
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(volume * 0.2, now);
        filter.frequency.setValueAtTime(4200, now);
        attack = 0.006;
        release = Math.max(durationSec * 1.5, 0.6);
        break;
      case "flute":
        osc.type = "sine";
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(volume * 0.08, now);
        filter.frequency.setValueAtTime(2600, now);
        attack = 0.075;
        release = Math.max(durationSec * 1.05, 0.35);
        break;
      case "felt-piano":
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

  /** Admin modal inline preview using the exact same IDM-proof Web Audio pipeline */
  async previewTrack(url: string, onEnded?: () => void, onError?: () => void) {
    this.stopPreview();
    const ctx = this.ensureContext();
    if (!ctx) {
      onError?.();
      return;
    }
    try {
      if (ctx.state === "suspended") await ctx.resume();
      const buffer = await this.loadDecodedBuffer(url, ctx);
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.25);
      source.connect(gain);
      gain.connect(ctx.destination);
      source.onended = () => {
        if (this.previewSource === source) {
          this.previewSource = null;
          this.previewGain = null;
          onEnded?.();
        }
      };
      this.previewSource = source;
      this.previewGain = gain;
      source.start(0);
    } catch {
      onError?.();
    }
  }

  stopPreview() {
    const src = this.previewSource;
    const gain = this.previewGain;
    this.previewSource = null;
    this.previewGain = null;
    if (!src) return;
    src.onended = null;
    try {
      src.stop();
    } catch {
      // ignore
    }
    src.disconnect();
    gain?.disconnect();
  }

  private playTrackAt(index: number, resetTime: boolean, failedCount = 0) {
    const token = ++this.playToken;
    this.stopActiveBufferSource(true, false);
    this.clearSynthTimer();

    const list = this.playlist;
    const ctx = this.ensureContext();
    if (!list.length || !ctx || failedCount >= list.length) {
      this.startSynthFallback(this.currentTheme, token);
      return;
    }

    const safeIdx = ((index % list.length) + list.length) % list.length;
    this.trackIndex = safeIdx;
    const track = list[safeIdx];
    this.emit();

    const resumeOffset = resetTime ? 0 : this.pausedOffsets.get(track.src) ?? 0;

    this.loadDecodedBuffer(track.src, ctx)
      .then((buffer) => {
        if (token !== this.playToken || !this.playing) return;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        source.loop = list.length <= 1;

        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(TARGET_VOLUME, now + 0.65);

        source.connect(gain);
        gain.connect(ctx.destination);

        const safeOffset = buffer.duration > 1 ? resumeOffset % buffer.duration : 0;
        this.activeSource = source;
        this.activeGain = gain;
        this.activeSrcUrl = track.src;
        this.activeStartedAt = now;
        this.activeOffset = safeOffset;
        this.playbackMode = "file";

        source.onended = () => {
          if (token !== this.playToken || !this.playing || this.activeSource !== source) return;
          this.pausedOffsets.delete(track.src);
          if (this.playlist.length > 1) {
            this.playTrackAt(this.trackIndex + 1, true, 0);
          }
        };

        source.start(0, safeOffset);
        this.emit();
      })
      .catch(() => {
        if (token !== this.playToken || !this.playing) return;
        if (list.length > 1 && failedCount + 1 < list.length) {
          this.playTrackAt(safeIdx + 1, true, failedCount + 1);
        } else {
          this.startSynthFallback(this.currentTheme, token);
        }
      });
  }

  start(theme: CampaignThemeKey, customAudio?: CampaignAudioConfigDTO | null) {
    const nextPlaylist = resolveThemePlaylist(theme, customAudio);
    const sameContext =
      this.currentTheme === theme &&
      this.playlist.length === nextPlaylist.length &&
      this.playlist.every((t, idx) => t.src === nextPlaylist[idx]?.src);

    this.currentTheme = theme;
    this.currentCustomAudio = customAudio ?? null;
    this.playlist = nextPlaylist;
    this.playing = true;

    const startIdx = sameContext ? this.trackIndex : 0;
    this.playTrackAt(startIdx, !sameContext, 0);
  }

  nextTrack(theme?: CampaignThemeKey, customAudio?: CampaignAudioConfigDTO | null) {
    if (theme) {
      const nextPlaylist = resolveThemePlaylist(theme, customAudio ?? this.currentCustomAudio);
      if (this.currentTheme !== theme || this.playlist.length !== nextPlaylist.length) {
        this.currentTheme = theme;
        this.currentCustomAudio = customAudio ?? null;
        this.playlist = nextPlaylist;
      }
    }
    if (!this.playlist.length) return;
    this.playing = true;
    this.playTrackAt(this.trackIndex + 1, true, 0);
  }

  private scheduleNext() {
    if (!this.playing || this.playbackMode !== "synth" || !this.ctx) return;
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
    this.playToken++;
    this.playing = false;
    this.playbackMode = "idle";
    this.clearSynthTimer();
    this.stopActiveBufferSource(false, true);
    this.emit();
  }

  isPlaying() {
    return this.playing;
  }

  getPlaybackState() {
    return {
      ...this.getSnapshot(),
      src: this.activeSrcUrl,
      cachedCount: this.bufferCache.size,
      ctxState: this.ctx?.state ?? "uninitialized",
    };
  }
}

export const festiveAudio = new FestiveAudioPlayer();
