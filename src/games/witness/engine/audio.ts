import type { WitnessWorldId } from "../types";

export type WitnessCue = "select" | "success" | "miss" | "hint" | "complete" | "unlock";

interface Tone {
  freq: number;
  dur: number;
  type?: OscillatorType;
  vol?: number;
  delay?: number;
}

const CUES: Record<WitnessCue, Tone[]> = {
  select: [{ freq: 620, dur: 0.07, vol: 0.035 }],
  success: [{ freq: 523, dur: 0.1, vol: 0.04 }, { freq: 784, dur: 0.16, vol: 0.035, delay: 0.07 }],
  miss: [{ freq: 196, dur: 0.16, type: "triangle", vol: 0.035 }],
  hint: [{ freq: 880, dur: 0.07, vol: 0.03 }],
  complete: [
    { freq: 523, dur: 0.12, vol: 0.04 },
    { freq: 659, dur: 0.12, vol: 0.04, delay: 0.09 },
    { freq: 784, dur: 0.22, vol: 0.04, delay: 0.18 },
  ],
  unlock: [{ freq: 392, dur: 0.14, vol: 0.04 }, { freq: 523, dur: 0.22, vol: 0.04, delay: 0.11 }],
};

const WORLD_DRONE: Record<WitnessWorldId, number> = {
  arrival: 110,
  garden: 130.81,
  sea: 98,
  maze: 146.83,
  mirror: 123.47,
  valley: 87.31,
  sanctuary: 164.81,
};

export interface WitnessAudio {
  unlock: () => void;
  cue: (name: WitnessCue) => void;
  setAmbience: (world: WitnessWorldId | null) => void;
  setVolume: (v: number) => void;
  setEnabled: (on: boolean) => void;
  dispose: () => void;
}

export function createWitnessAudio(init: { enabled?: boolean; volume?: number } = {}): WitnessAudio {
  let enabled = init.enabled ?? true;
  let volume = Math.min(1, Math.max(0, init.volume ?? 0.5));
  let ctx: AudioContext | null = null;
  let drone: { osc: OscillatorNode; gain: GainNode } | null = null;
  let droneWorld: WitnessWorldId | null = null;

  const getCtx = (): AudioContext | null => {
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx) ctx = new Ctor();
    return ctx;
  };

  const playTone = (tone: Tone) => {
    const ac = getCtx();
    if (!ac || !enabled) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t0 = ac.currentTime + (tone.delay ?? 0);
    const vol = (tone.vol ?? 0.04) * (0.4 + volume * 0.6);
    osc.type = tone.type ?? "sine";
    osc.frequency.value = tone.freq;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + tone.dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + tone.dur + 0.03);
  };

  const stopDrone = () => {
    if (!drone) return;
    try {
      drone.gain.gain.exponentialRampToValueAtTime(0.0001, (ctx?.currentTime ?? 0) + 0.3);
      drone.osc.stop((ctx?.currentTime ?? 0) + 0.35);
    } catch {
      /* audio optional */
    }
    drone = null;
    droneWorld = null;
  };

  const startDrone = (world: WitnessWorldId) => {
    const ac = getCtx();
    if (!ac || !enabled) return;
    const freq = WORLD_DRONE[world];
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.02 * volume, ac.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    drone = { osc, gain };
    droneWorld = world;
  };

  return {
    unlock() {
      const ac = getCtx();
      if (ac && ac.state === "suspended") void ac.resume();
    },
    cue(name) {
      for (const tone of CUES[name]) playTone(tone);
    },
    setAmbience(world) {
      if (world === droneWorld) return;
      stopDrone();
      if (world) startDrone(world);
    },
    setVolume(v) {
      volume = Math.min(1, Math.max(0, v));
      if (drone && ctx) drone.gain.gain.value = 0.02 * volume;
    },
    setEnabled(on) {
      enabled = on;
      if (!on) stopDrone();
    },
    dispose() {
      stopDrone();
      if (ctx) {
        try {
          void ctx.close();
        } catch {
          /* ignore */
        }
        ctx = null;
      }
    },
  };
}
