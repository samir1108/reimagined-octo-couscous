/**
 * stageTone — pure colour/transition mapping for the V3 sitting stage.
 *
 * Kept out of components so the stage files stay fast-refresh friendly.
 * The room is graded by step kind (cinematicPalette); the widget is lit by
 * its family aura (FAMILY_AURA). This module joins the two into one tone.
 */
import type { StepKind } from "@/lib/session-shell/types";
import { cinematicPalette } from "../cinematicTheme";
import { FAMILY_AURA, familyAura } from "../widgets-v2/familyAuras";

/** Legacy WidgetFamily (widgets/types.ts) → V2 aura family key. */
export const LEGACY_FAMILY_AURA: Record<string, string> = {
  stillness: "attention",
  breath: "breath",
  body: "body",
  heart: "emotion",
  mind: "inquiry",
  shadow: "inquiry",
  devotion: "devotion",
  sound: "sound",
  movement: "body",
  energy: "attention",
  nature: "wisdom",
  focus: "attention",
  sleep: "attention",
  integration: "integration",
  relational: "relational",
  challenge: "behavior",
};

/** Cinematic transition preset per step kind (see CinematicTransition). */
export const KIND_TRANSITION: Record<StepKind, string> = {
  "wisdom-read": "dissolve",
  scripture: "dissolve",
  breathwork: "liquid",
  journal: "materialize",
  "micro-act": "ignite",
  reflection: "fade",
  "guide-chat": "fade",
  practice: "morph",
  "temple-chat": "dissolve",
  witness: "fade",
  silent_sit: "fade",
  body_scan: "morph",
  gratitude: "materialize",
  loving_kindness: "liquid",
  forgiveness: "liquid",
  movement: "dive",
  walking: "dive",
  yoga_asana: "morph",
  sound_bath: "spiral",
  mantra: "spiral",
  visualization: "portal",
  affirmation: "materialize",
  contemplation: "dissolve",
  noticing: "fade",
  stretching: "morph",
  tai_chi: "liquid",
  balance: "morph",
  free_write: "materialize",
  plan: "materialize",
};

export function auraKeyForFamily(family?: string | null): string {
  if (!family) return "meta";
  if (Object.prototype.hasOwnProperty.call(FAMILY_AURA, family)) return family;
  return LEGACY_FAMILY_AURA[family] ?? "meta";
}

export interface StageTone {
  /** Primary accent for the step kind, hex. */
  accent: string;
  /** Accent at 60% for brackets and hairlines. */
  soft: string;
  /** Accent at 14% for washes. */
  wash: string;
  /** Deep base for gradients. */
  deep: string;
  /** Radial bloom for the widget's family. */
  glow: string;
  /** Family dot background class. */
  dot: string;
  /** Family tint text class. */
  tint: string;
  /** Family aura key actually used. */
  aura: string;
}

export function stageTone(kind?: StepKind, family?: string | null): StageTone {
  const palette = cinematicPalette(kind);
  const aura = auraKeyForFamily(family);
  const entry = familyAura(aura);
  return {
    accent: palette.a,
    soft: `${palette.a}99`,
    wash: `${palette.a}24`,
    deep: palette.deep,
    glow: entry.glow,
    dot: entry.dot,
    tint: entry.tint,
    aura,
  };
}

export function transitionForKind(kind?: StepKind): string {
  return (kind && KIND_TRANSITION[kind]) || "fade";
}
