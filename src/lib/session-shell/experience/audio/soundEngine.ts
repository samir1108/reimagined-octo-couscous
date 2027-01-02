/**
 * Cinematic sound engine.
 *
 * Small, self-contained Web Audio cues for the experience flow. The audio
 * context is only created/resumed from a user gesture, master volume starts
 * low, every cue fades in and out (no clicks/pops), and mute is remembered.
 * Nothing here is required for meaning — sound is optional.
 */

export type CinematicCue =
  | "home-drone"
  | "hold-rise"
  | "ready-bell"
  | "chapter-note"
  | "breath-swell"
  | "stillness-air"
  | "step-chime"
  | "summary-chord";

export interface CueSpec {
  frequencies: number[];
  duration: number;
  gain: number;
  type: OscillatorType;
}

export const CINEMATIC_CUES: Record<CinematicCue, CueSpec> = {
  "home-drone": { frequencies: [110, 165], duration: 6, gain: 0.035, type: "sine" },
  "hold-rise": { frequencies: [220, 330], duration: 3, gain: 0.05, type: "sine" },
  "ready-bell": { frequencies: [660, 1320], duration: 1.4, gain: 0.08, type: "sine" },
  "chapter-note": { frequencies: [392], duration: 0.8, gain: 0.05, type: "sine" },
  "breath-swell": { frequencies: [196, 294], duration: 2.4, gain: 0.04, type: "sine" },
  "stillness-air": { frequencies: [82], duration: 3.2, gain: 0.018, type: "sine" },
  "step-chime": { frequencies: [523, 784], duration: 1.0, gain: 0.06, type: "sine" },
  "summary-chord": { frequencies: [261.63, 329.63, 392], duration: 2.4, gain: 0.06, type: "sine" },
};

const MUTE_KEY = "cinematic-sound-muted";

export function readCinematicMuted(): boolean {
  try {
    if (typeof window === "undefined") return true;
    return window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return true;
  }
}

export function writeCinematicMuted(muted: boolean): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    }
  } catch {
    /* storage may be blocked */
  }
}

export class CinematicSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private mutedValue: boolean = readCinematicMuted();

  get muted(): boolean {
    return this.mutedValue;
  }

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      // Master volume starts low.
      this.master.gain.value = this.mutedValue ? 0 : 0.16;
      this.master.connect(this.ctx.destination);
      return this.ctx;
    } catch {
      this.ctx = null;
      this.master = null;
      return null;
    }
  }

  /** Call from a user gesture only. On touch, call after the finger lifts. */
  unlock(): void {
    const ctx = this.ensure();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
  }

  setMuted(muted: boolean): void {
    this.mutedValue = muted;
    writeCinematicMuted(muted);
    if (this.master && this.ctx) {
      try {
        this.master.gain.setTargetAtTime(muted ? 0 : 0.16, this.ctx.currentTime, 0.12);
      } catch {
        /* ignore */
      }
    }
  }

  playCue(cue: CinematicCue): void {
    if (this.mutedValue) return;
    const spec = CINEMATIC_CUES[cue];
    if (!spec) return;
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    for (const frequency of spec.frequencies) {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = spec.type;
        osc.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(spec.gain, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + spec.duration);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        osc.stop(now + spec.duration + 0.05);
      } catch {
        /* a single cue failing must never break the sitting */
      }
    }
  }

  /** Stop everything and release the context when leaving the flow. */
  dispose(): void {
    if (this.master && this.ctx) {
      try {
        this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
      } catch {
        /* ignore */
      }
    }
    const ctx = this.ctx;
    this.ctx = null;
    this.master = null;
    if (ctx) {
      window.setTimeout(() => {
        try {
          void ctx.close();
        } catch {
          /* ignore */
        }
      }, 300);
    }
  }
}

export const cinematicSound = new CinematicSoundEngine();
