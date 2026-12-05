/**
 * Conscious Ambient — procedural Web Audio engine.
 *
 * Every soundscape is synthesised live: filtered noise beds, detuned pads,
 * bell clusters and percussive bursts. No samples, no assets.
 *
 * The engine can adopt the app's shared AudioContext (from SoundContext) so
 * ambience and UI sounds live in one graph, or create its own when mounted
 * standalone. Playback starts silent and only opens after a user choice.
 */

import { clamp, rand } from "./ambientUtils";

type NoiseType = "white" | "pink" | "brown";

/* ── bus: one soundscape's worth of nodes, torn down as a unit ──────────── */

export class Bus {
  AE: AmbientAudioEngine;
  ctx: AudioContext;
  out: GainNode;
  send: GainNode;
  srcs: AudioScheduledSourceNode[] = [];
  loopHandle: number | null = null;
  dead = false;
  on: Record<string, (payload?: any) => void> = {};

  constructor(AE: AmbientAudioEngine) {
    this.AE = AE;
    const c = (this.ctx = AE.ctx!);
    this.out = c.createGain();
    this.out.gain.value = 0;
    this.send = c.createGain();
    this.send.gain.value = 0.3;
    this.out.connect(AE.master!);
    this.out.connect(this.send);
    this.send.connect(AE.verb!);
  }

  /** Scene → audio event bridge (thunder, ripples, network pings). */
  fire(name: string, payload?: any) {
    const fn = this.on[name];
    if (fn) {
      try {
        fn(payload);
      } catch {
        /* a scene's ear failing must never take the sitting down */
      }
    }
  }

  noise(type: NoiseType) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.AE.buf[type];
    s.loop = true;
    s.start(0, Math.random() * 4);
    this.srcs.push(s);
    return s;
  }

  osc(type: OscillatorType, f: number) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.start();
    this.srcs.push(o);
    return o;
  }

  lfo(f: number, depth: number, param: AudioParam) {
    const o = this.osc("sine", f);
    const g = this.ctx.createGain();
    g.gain.value = depth;
    o.connect(g);
    g.connect(param);
    return o;
  }

  /** filtered noise bed: returns {s,f,g} */
  fn(type: NoiseType, ft: BiquadFilterType, freq: number, q: number, gain: number, dest?: AudioNode) {
    const c = this.ctx;
    const s = this.noise(type);
    const f = c.createBiquadFilter();
    const g = c.createGain();
    f.type = ft;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.value = gain;
    s.connect(f);
    f.connect(g);
    g.connect(dest || this.out);
    return { s, f, g };
  }

  filt(ft: BiquadFilterType, freq: number, q = 0.7) {
    const f = this.ctx.createBiquadFilter();
    f.type = ft;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }

  gain(v: number) {
    const g = this.ctx.createGain();
    g.gain.value = v;
    return g;
  }

  _pan(node: AudioNode, pan: number, dest?: AudioNode) {
    const c = this.ctx;
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = clamp(pan, -1, 1);
      node.connect(p);
      p.connect(dest || this.out);
    } else {
      node.connect(dest || this.out);
    }
  }

  tone(
    f: number,
    { type = "sine", v = 0.1, a = 0.01, d = 1.5, pan = 0, det = 0, delay = 0 }: {
      type?: OscillatorType; v?: number; a?: number; d?: number;
      pan?: number; det?: number; delay?: number;
    } = {},
  ) {
    const c = this.ctx;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = f;
    if (det) o.detune.value = det;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    o.connect(g);
    this._pan(g, pan);
    o.start(t);
    o.stop(t + a + d + 0.1);
  }

  bell(f: number, { v = 0.06, d = 5, pan = 0, delay = 0 }: { v?: number; d?: number; pan?: number; delay?: number } = {}) {
    const P: Array<[number, number, number]> = [
      [1, 1, 1], [2.01, 0.45, 0.7], [2.76, 0.32, 0.45], [4.17, 0.16, 0.3], [5.43, 0.08, 0.2],
    ];
    for (const [r, a, dd] of P) this.tone(f * r, { v: v * a, a: 0.004, d: d * dd, pan, delay });
  }

  bowl(f: number, { v = 0.07, pan = 0 }: { v?: number; pan?: number } = {}) {
    const P: Array<[number, number, number]> = [
      [1, 1, 16], [2.756, 0.55, 10], [5.404, 0.28, 6], [8.93, 0.1, 3],
    ];
    for (const [r, a, dd] of P) {
      this.tone(f * r, { v: v * a, a: 0.6, d: dd, pan });
      this.tone(f * r * 1.004, { v: v * a * 0.7, a: 0.8, d: dd * 0.9, pan: -pan });
    }
  }

  chirp(f0: number, f1: number, dur: number, v = 0.04, pan = 0, delay = 0) {
    const c = this.ctx;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    this._pan(g, pan);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  burst(
    type: NoiseType,
    { ft = "bandpass", f = 2000, fe = null, q = 1, v = 0.2, a = 0.002, d = 0.05, delay = 0, pan = 0 }: {
      ft?: BiquadFilterType; f?: number; fe?: number | null; q?: number;
      v?: number; a?: number; d?: number; delay?: number; pan?: number;
    } = {},
  ) {
    const c = this.ctx;
    const t = c.currentTime + delay;
    const s = c.createBufferSource();
    const fl = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.AE.buf[type];
    fl.type = ft;
    fl.frequency.setValueAtTime(f, t);
    if (fe) fl.frequency.exponentialRampToValueAtTime(fe, t + a + d);
    fl.Q.value = q;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    s.connect(fl);
    fl.connect(g);
    this._pan(g, pan);
    s.start(t, Math.random() * 4);
    s.stop(t + a + d + 0.1);
  }

  /** randomised repeat loop: fires soon, then every `rand(a,b)` ms. */
  every(fn: () => void, a: number, b: number) {
    const loop = () => {
      if (this.dead) return;
      try {
        fn();
      } catch {
        /* keep the loop alive no matter what a single tick does */
      }
      this.loopHandle = window.setTimeout(loop, rand(a, b));
    };
    this.loopHandle = window.setTimeout(loop, rand(a * 0.25, b * 0.5));
  }

  dispose(t = 1.5) {
    if (this.dead) return;
    this.dead = true;
    if (this.loopHandle != null) clearTimeout(this.loopHandle);
    this.loopHandle = null;
    this.on = {};
    const c = this.ctx;
    const n = c.currentTime;
    try {
      this.out.gain.cancelScheduledValues(n);
      this.out.gain.setValueAtTime(this.out.gain.value, n);
      this.out.gain.linearRampToValueAtTime(0, n + t);
    } catch {
      /* context may already be closed */
    }
    window.setTimeout(() => {
      this.srcs.forEach((s) => {
        try {
          s.stop();
        } catch {
          /* already stopped */
        }
      });
      try {
        this.out.disconnect();
        this.send.disconnect();
      } catch {
        /* already disconnected */
      }
    }, t * 1000 + 250);
  }
}

/* ── engine: one per mount, shared by scene switches ─────────────────────── */

export class AmbientAudioEngine {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  comp: DynamicsCompressorNode | null = null;
  an: AnalyserNode | null = null;
  verb: ConvolverNode | null = null;
  fd: Uint8Array | null = null;
  buf: Record<string, AudioBuffer> = {};
  cur: Bus | null = null;
  muted = true;
  vol = 0.6;
  private ownsCtx = false;

  /** Adopt the app's shared context when offered; otherwise create one. */
  ensure(external?: AudioContext | null): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    if (external) {
      this.ctx = external;
      this.ownsCtx = false;
    } else {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor({ latencyHint: "playback" });
      this.ownsCtx = true;
    }
    const c = this.ctx;
    this.master = c.createGain();
    this.master.gain.value = 0;
    this.comp = c.createDynamicsCompressor();
    this.comp.threshold.value = -20;
    this.comp.knee.value = 24;
    this.comp.ratio.value = 3.5;
    this.comp.attack.value = 0.02;
    this.comp.release.value = 0.35;
    this.an = c.createAnalyser();
    this.an.fftSize = 256;
    this.an.smoothingTimeConstant = 0.86;
    this.fd = new Uint8Array(this.an.frequencyBinCount);
    this.master.connect(this.comp);
    this.comp.connect(this.an);
    this.comp.connect(c.destination);
    this.verb = c.createConvolver();
    this.verb.buffer = this.impulse(4.6, 2.3);
    const vg = c.createGain();
    vg.gain.value = 0.85;
    this.verb.connect(vg);
    vg.connect(this.master);
    (["white", "pink", "brown"] as NoiseType[]).forEach((t) => {
      this.buf[t] = this.mkNoise(t);
    });
    return this.ctx;
  }

  private impulse(sec: number, decay: number) {
    const c = this.ctx!;
    const r = c.sampleRate;
    const n = (r * sec) | 0;
    const b = c.createBuffer(2, n, r);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay);
    }
    return b;
  }

  private mkNoise(type: NoiseType) {
    const c = this.ctx!;
    const sr = c.sampleRate;
    const N = (sr * 5) | 0;
    const F = (sr * 0.4) | 0;
    const raw = new Float32Array(N + F);
    if (type === "white") {
      for (let i = 0; i < raw.length; i++) raw[i] = Math.random() * 2 - 1;
    } else if (type === "pink") {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < raw.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
    } else {
      let l = 0;
      for (let i = 0; i < raw.length; i++) {
        const w = Math.random() * 2 - 1;
        l = (l + 0.02 * w) / 1.02;
        raw[i] = l * 3.5;
      }
    }
    const buf = c.createBuffer(1, N, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < N; i++) d[i] = raw[i];
    for (let i = 0; i < F; i++) {
      const k = i / F;
      d[i] = raw[i] * k + raw[N + i] * (1 - k);
    }
    return buf;
  }

  setVol() {
    if (!this.ready()) return;
    const target = this.muted ? 0 : this.vol * this.vol * 1.15;
    this.master!.gain.setTargetAtTime(target, this.ctx!.currentTime, 0.18);
  }

  /** Swap the live soundscape, crossfading the old one out. */
  play(fn: (bus: Bus) => void) {
    if (!this.ensure()) return;
    if (this.cur) this.cur.dispose(1.8);
    const b = new Bus(this);
    this.cur = b;
    try {
      fn(b);
    } catch (e) {
      console.error("Ambient scene audio failed:", e);
    }
    const t = this.ctx!.currentTime;
    b.out.gain.setValueAtTime(0, t);
    b.out.gain.linearRampToValueAtTime(1, t + 2.6);
  }

  ready() {
    return !!this.ctx && !!this.master;
  }

  /** Low-band level 0..1, used for audio-reactive visuals. */
  level() {
    if (!this.ready() || this.ctx!.state !== "running" || !this.an || !this.fd) return 0;
    this.an.getByteFrequencyData(this.fd);
    let s = 0;
    for (let i = 0; i < 24; i++) s += this.fd[i];
    return clamp(s / 24 / 255 * 3.2, 0, 1);
  }

  /** Silence, stop the current bus and (when owned) close the context. */
  dispose() {
    this.cur?.dispose(1.2);
    this.cur = null;
    if (this.ctx && this.master) {
      try {
        this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      } catch {
        /* context already closed */
      }
    }
    if (this.ownsCtx && this.ctx) {
      const ctx = this.ctx;
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 1600);
    }
    this.ctx = null;
    this.master = null;
    this.verb = null;
    this.an = null;
  }
}

/* ── scene → audio event bridge ─────────────────────────────────────────── */

let activeEngine: AmbientAudioEngine | null = null;

export function setActiveAmbientEngine(engine: AmbientAudioEngine | null) {
  activeEngine = engine;
}

/**
 * Fire a named event into the live soundscape (`thunder`, `drop`, `ping`).
 * Silently ignored when audio is muted or the scene has no handler.
 */
export function fireAmbientEvent(name: string, payload?: any) {
  const bus = activeEngine?.cur;
  if (!bus || bus.dead) return;
  bus.fire(name, payload);
}