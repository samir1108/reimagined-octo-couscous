/**
 * Widget contract v2.
 *
 * One widget = one gesture, one outcome. Day-part, intensity and family are
 * metadata, never copies of the same widget. The session grammar decides what
 * may follow what; the widget only declares its needs and its aftercare.
 */

export type WidgetFamily =
  | "arrival"
  | "breath"
  | "attention"
  | "body"
  | "emotion"
  | "inquiry"
  | "journal"
  | "wisdom"
  | "devotion"
  | "sound"
  | "relational"
  | "behavior"
  | "integration"
  | "creative"
  | "meta"
  | "signals"
  | "consciousness";

export type WidgetSlot = "arrive" | "attune" | "work" | "release" | "integrate" | "seal";

export type WidgetInteraction =
  | "safety"
  | "check-in"
  | "wheel"
  | "scale"
  | "body-map"
  | "breath"
  | "timer"
  | "counter"
  | "write"
  | "voice"
  | "select"
  | "multi"
  | "inquiry"
  | "ritual"
  | "music"
  | "plan"
  | "signal"
  | "gallery"
  | "meta"
  | "summary"
  | "checklist"
  | "insight";

export type WidgetNeed = "camera" | "mic" | "gps" | "wearable" | "network";

export interface WidgetDef {
  id: string;
  name: string;
  family: WidgetFamily;
  interaction: WidgetInteraction;
  /** One line the guide says while offering it. */
  description: string;
  slots: WidgetSlot[];
  /** 1 gentle, 2 working, 3 demanding. */
  intensity: 1 | 2 | 3;
  /** Default length in seconds. */
  seconds: number;
  requires?: WidgetNeed[];
  /** Widgets that must follow this one so the work does not leak. */
  aftercare?: string[];
  /** True when a renderer exists in the v2 registry. */
  implemented?: boolean;
}

export type WidgetEventType = "start" | "response" | "complete" | "skip" | "seal" | "pause" | "exit";

export interface WidgetEvent {
  widgetId: string;
  type: WidgetEventType;
  at: number;
  payload?: Record<string, unknown>;
}

export interface WidgetProps {
  def: WidgetDef;
  emit: (type: WidgetEventType, payload?: Record<string, unknown>) => void;
  compact?: boolean;
  /** The session's event stream so far — lets summary widgets reflect the real sitting. */
  events?: WidgetEvent[];
}

export const FAMILY_META: Record<WidgetFamily, { label: string; blurb: string; accent: string }> = {
  arrival: { label: "Arrival", blurb: "Land in the room and name what is true.", accent: "bg-sky-400/70" },
  breath: { label: "Breath", blurb: "Change the rhythm, change the state.", accent: "bg-cyan-400/70" },
  attention: { label: "Attention", blurb: "Train the muscle that notices it wandered.", accent: "bg-indigo-400/70" },
  body: { label: "Body", blurb: "Come down from the head into sensation.", accent: "bg-teal-400/70" },
  emotion: { label: "Emotion", blurb: "Name it, locate it, let it move.", accent: "bg-rose-400/70" },
  inquiry: { label: "Inquiry", blurb: "Turn the question until it opens.", accent: "bg-violet-400/70" },
  journal: { label: "Journal", blurb: "One honest line beats a page of performance.", accent: "bg-amber-400/70" },
  wisdom: { label: "Wisdom", blurb: "Receive slowly. Stop at the line that catches you.", accent: "bg-yellow-400/70" },
  devotion: { label: "Devotion", blurb: "Offer, repeat, remember.", accent: "bg-orange-400/70" },
  sound: { label: "Sound", blurb: "Listen until the room gets quiet.", accent: "bg-fuchsia-400/70" },
  relational: { label: "Relational", blurb: "The practice is the space between two people.", accent: "bg-pink-400/70" },
  behavior: { label: "Behavior", blurb: "One small act, done now, without commentary.", accent: "bg-lime-400/70" },
  integration: { label: "Integration", blurb: "Seal the insight or it leaks.", accent: "bg-emerald-400/70" },
  creative: { label: "Creative", blurb: "Make something the mind cannot argue with.", accent: "bg-purple-400/70" },
  meta: { label: "Session", blurb: "Shape the container itself.", accent: "bg-slate-400/70" },
  signals: { label: "Signals", blurb: "What the body already knows.", accent: "bg-blue-400/70" },
  consciousness: { label: "Consciousness", blurb: "The observer noticing the noticing.", accent: "bg-pink-300/70" },
};
