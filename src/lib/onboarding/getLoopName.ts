/**
 * getLoopName — human-readable loop names for the analysis reveal.
 *
 * Reads the canonical LOOP_CATALOG from loopLibraryCatalog.ts (the same
 * source of truth the Mirror questionnaire uses), with a small static map
 * for loop codes that only exist in the knowledge graph. Falls back to the
 * raw code only when nothing else is known.
 */

import { LOOP_CATALOG } from "@/lib/loopLibraryCatalog";

const STATIC_NAMES: Record<string, string> = {
  SPR004: "Spiritual Bypassing",
  SPR002: "Spiritual Superiority",
  SPR013: "Spiritual Identity Attachment",
  AVD119: "Work Escape",
  AVD107: "Substance Numbing",
  AVD118: "Spiritual Escape",
  AVD134: "Toxic Positivity",
  AVD136: "Vulnerability Avoidance",
  AVD146: "Truth Avoidance",
  VAL028: "Identity Through Suffering",
  VAL031: "Reassurance Seeking",
  VAL035: "Overgiving",
  VAL042: "Woundedness Identity",
  VAL023: "Success Anxiety",
  VAL009: "Spiritual Bypassing",
  VAL025: "Comparison Shopping",
  VAL004: "Achievement Treadmill",
  VAL002: "Perfectionism",
  VAL001: "People-Pleasing",
  IDN002: "Wounded Identity",
  IDN010: "Victim Identity",
  IDN005: "Strong Person Trap",
  IDN014: "Success Identity Trap",
  IDN001: "Fixed Identity Lock",
  EMO009: "Something Wrong With Me",
  EMO010: "Loneliness Loop",
  EMO005: "Shame Spiral",
  EMO015: "Toxic Positivity Loop",
  CTL001: "Micromanaging",
  CTL002: "Catastrophizing",
  CTL003: "Overthinking",
  MEN001: "Rumination",
  MEN003: "Analysis Paralysis",
  MEN006: "Inner Monologue Tyranny",
  REL014: "Anxious Attachment",
  BOD001: "Tension Hoarding",
  BOD005: "Somatic Anxiety",
  BOD009: "Exercise Punishment",
  BOD011: "Touch Starvation",
  BHV002: "Revenge Bedtime Procrastination",
  BHV007: "Social Media Reflex",
  HAB001: "Doom Scrolling",
  HAB008: "Screen Before Sleep",
  PRD001: "Busy-ness Addiction",
  MOT001: "Motivation-Dependent",
  MOT011: "Waiting for Perfect Conditions",
  SOC001: "Social Chameleon",
  SOC005: "FOMO Loop",
  AVD001: "Emotional Avoidance",
};

const catalogNames = new Map(LOOP_CATALOG.map((l) => [l.id, l.name]));

export function getLoopName(code: string): string {
  if (!code) return "";
  return catalogNames.get(code) ?? STATIC_NAMES[code] ?? code;
}

export function getLoopNames(codes: string[]): string[] {
  return codes.filter(Boolean).map((c) => getLoopName(c));
}
