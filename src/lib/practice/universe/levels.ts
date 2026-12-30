import type { PracticeLevel } from "./types";

export type PracticeLevelName =
  | "Discovery"
  | "Awareness"
  | "Development"
  | "Regulation"
  | "Integration"
  | "Mastery";

export interface PracticeLevelDef {
  level: PracticeLevel;
  name: PracticeLevelName;
  capability: string;
  description: string;
}

export const LEVEL_LADDER: readonly PracticeLevelDef[] = [
  {
    level: "L0",
    name: "Discovery",
    capability: "Understand what the practice is.",
    description: "First contact with the domain: learn what it is and try one simple step.",
  },
  {
    level: "L1",
    name: "Awareness",
    capability: "Notice the practice in experience.",
    description: "Recognise the domain as it appears in daily life without forcing change.",
  },
  {
    level: "L2",
    name: "Development",
    capability: "Practise intentionally.",
    description: "Actively build the capability through structured, repeated practice.",
  },
  {
    level: "L3",
    name: "Regulation",
    capability: "Control and sustain the capability.",
    description: "Hold the capability steady under pressure, distraction and difficulty.",
  },
  {
    level: "L4",
    name: "Integration",
    capability: "Integrate into daily life.",
    description: "Bring the capability into ordinary situations, relationships and work.",
  },
  {
    level: "L5",
    name: "Mastery",
    capability: "Apply independently and consistently.",
    description:
      "Demonstrate proficiency in this domain independently over time. L5 is domain-specific and not a global grade.",
  },
];

const LEVEL_BY_KEY = new Map(LEVEL_LADDER.map((def) => [def.level, def]));

export function getLevelDef(level: PracticeLevel): PracticeLevelDef {
  const def = LEVEL_BY_KEY.get(level);
  if (!def) throw new Error(`Unknown practice level: ${level}`);
  return def;
}

export function levelName(level: PracticeLevel): PracticeLevelName {
  return getLevelDef(level).name;
}

export function levelIndex(level: PracticeLevel): number {
  return LEVEL_LADDER.findIndex((def) => def.level === level);
}

export function nextLevelOf(level: PracticeLevel): PracticeLevel | null {
  const index = levelIndex(level);
  const next = LEVEL_LADDER[index + 1];
  return next ? next.level : null;
}
