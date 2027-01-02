export const MAX_DT = 0.05;

export function clampDt(dt: number, max = MAX_DT): number {
  if (!Number.isFinite(dt) || dt < 0) return 0;
  return Math.min(dt, max);
}

export interface Ticker {
  start: () => void;
  stop: () => void;
  isRunning: () => boolean;
}

export function createTicker(
  onFrame: (dt: number, elapsed: number) => void,
  opts: { maxDt?: number } = {},
): Ticker {
  const maxDt = opts.maxDt ?? MAX_DT;
  let raf: number | null = null;
  let last = 0;
  let elapsed = 0;
  let running = false;

  const schedule = (cb: FrameRequestCallback): number => {
    if (typeof requestAnimationFrame === "function") return requestAnimationFrame(cb);
    return window.setTimeout(() => cb(performance.now()), 16) as unknown as number;
  };

  const cancel = (id: number) => {
    if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(id);
    else window.clearTimeout(id);
  };

  const frame = (now: number) => {
    if (!running) return;
    const dt = clampDt((now - last) / 1000, maxDt);
    last = now;
    elapsed += dt;
    onFrame(dt, elapsed);
    if (running) raf = schedule(frame);
  };

  return {
    start() {
      if (running) return;
      running = true;
      last = typeof performance !== "undefined" ? performance.now() : Date.now();
      raf = schedule(frame);
    },
    stop() {
      running = false;
      if (raf !== null) cancel(raf);
      raf = null;
    },
    isRunning: () => running,
  };
}
