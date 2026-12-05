/**
 * Widget lifecycle — the states every practice passes through.
 *
 * Idle states are pure; persistence is local so a reader can pause mid-widget,
 * close the app, and come back to the same phase. Safety always wins.
 */

export type WidgetLifecycle =
  | "offered"
  | "opened"
  | "active"
  | "paused"
  | "resumed"
  | "interrupted"
  | "sealed"
  | "abandoned"
  | "safety";

export type WidgetLifecycleEvent =
  | "open"
  | "activate"
  | "pause"
  | "resume"
  | "interrupt"
  | "restore"
  | "seal"
  | "abandon"
  | "safety"
  | "reset";

export interface WidgetLifecycleState {
  state: WidgetLifecycle;
  since: string;
  phaseReached?: number;
}

const TRANSITIONS: Record<WidgetLifecycle, Partial<Record<WidgetLifecycleEvent, WidgetLifecycle>>> = {
  offered: { open: "opened", safety: "safety", reset: "offered" },
  opened: { activate: "active", pause: "paused", abandon: "abandoned", safety: "safety", reset: "offered" },
  active: { pause: "paused", interrupt: "interrupted", seal: "sealed", abandon: "abandoned", safety: "safety", reset: "offered" },
  paused: { resume: "resumed", abandon: "abandoned", safety: "safety", reset: "offered" },
  resumed: { activate: "active", pause: "paused", seal: "sealed", abandon: "abandoned", safety: "safety", reset: "offered" },
  interrupted: { restore: "resumed", abandon: "abandoned", safety: "safety", reset: "offered" },
  sealed: { reset: "offered" },
  abandoned: { reset: "offered", open: "opened" },
  safety: { reset: "offered" },
};

export function nextLifecycle(state: WidgetLifecycle, event: WidgetLifecycleEvent): WidgetLifecycle {
  return TRANSITIONS[state][event] ?? state;
}

const KEY = "session-shell:lifecycle";

interface StoredLifecycle extends WidgetLifecycleState {
  widgetId: string;
}

export function saveLifecycle(widgetId: string, state: WidgetLifecycle, phaseReached?: number): void {
  if (typeof window === "undefined") return;
  const payload: StoredLifecycle = {
    widgetId,
    state,
    since: new Date().toISOString(),
    phaseReached,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    /* ignore */
  }
}

export function loadLifecycle(widgetId?: string): WidgetLifecycleState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredLifecycle;
    if (widgetId && parsed.widgetId !== widgetId) return null;
    if (!parsed?.state) return null;
    return { state: parsed.state, since: parsed.since, phaseReached: parsed.phaseReached };
  } catch {
    return null;
  }
}

export function clearLifecycle(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}