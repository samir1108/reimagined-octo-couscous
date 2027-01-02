import type {
  Beat,
  CinematicFramework,
  CinematicStepKind,
  Mood,
  TimeSlot,
  TransitionName,
} from "../types";
import { seed } from "./seed";
import { threshold } from "./threshold";
import { mirror } from "./mirror";
import { river } from "./river";
import { descent } from "./descent";
import { night } from "./night";
import { fire } from "./fire";
import { mountain } from "./mountain";
import { voidFramework } from "./void";
import { mandala } from "./mandala";

/** Registry order is the final tie-breaker in the composer. */
export const CINEMATIC_FRAMEWORKS: CinematicFramework[] = [
  seed,
  threshold,
  mirror,
  river,
  descent,
  night,
  fire,
  mountain,
  voidFramework,
  mandala,
];

const MOODS: Mood[] = ["steady", "restless", "tired", "heavy", "stuck"];
const SLOTS: TimeSlot[] = ["morning", "day", "evening", "night"];
const KINDS: CinematicStepKind[] = ["stillness", "breath", "body", "inquiry", "release", "intention", "movement"];
const BEATS: Beat[] = ["arrive", "rise", "peak", "release"];
const TRANSITIONS: TransitionName[] = [
  "morph",
  "portal",
  "dive",
  "dissolve",
  "liquid",
  "ignite",
  "materialize",
  "spiral",
  "fade",
];

export interface FrameworkValidation {
  valid: boolean;
  errors: string[];
}

/** Validates one framework definition. Adding a framework needs no engine change. */
export function validateFramework(framework: CinematicFramework): FrameworkValidation {
  const errors: string[] = [];

  if (!framework.id?.trim()) errors.push("id is required");
  if (!framework.name?.trim()) errors.push("name is required");
  if (!framework.sessionTitles?.length) errors.push("at least one session title is required");

  if (!framework.fits?.length) errors.push("at least one mood fit is required");
  else for (const mood of framework.fits) if (!MOODS.includes(mood)) errors.push(`unknown mood: ${mood}`);

  if (!framework.slots?.length) errors.push("at least one time slot is required");
  else for (const slot of framework.slots) if (!SLOTS.includes(slot)) errors.push(`unknown slot: ${slot}`);

  if (!(framework.hue >= 0 && framework.hue <= 360)) errors.push("hue must be between 0 and 360");
  if (!TRANSITIONS.includes(framework.transition)) errors.push(`unknown transition: ${framework.transition}`);

  if (!framework.steps?.length) errors.push("at least one step is required");
  else {
    framework.steps.forEach((step, index) => {
      if (!KINDS.includes(step.kind)) errors.push(`step ${index + 1}: unknown kind ${step.kind}`);
      if (!BEATS.includes(step.beat)) errors.push(`step ${index + 1}: unknown beat ${step.beat}`);
      if (!(step.minutes > 0)) errors.push(`step ${index + 1}: minutes must be positive`);
      if (!step.title?.trim()) errors.push(`step ${index + 1}: title is required`);
      if (!step.line?.trim()) errors.push(`step ${index + 1}: line is required`);
    });
  }

  return { valid: errors.length === 0, errors };
}

/** Validates the whole registry, including duplicate ids. */
export function validateFrameworkRegistry(
  frameworks: CinematicFramework[] = CINEMATIC_FRAMEWORKS,
): FrameworkValidation {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const framework of frameworks) {
    if (seen.has(framework.id)) errors.push(`duplicate framework id: ${framework.id}`);
    seen.add(framework.id);
    const result = validateFramework(framework);
    if (!result.valid) errors.push(...result.errors.map((error) => `${framework.id}: ${error}`));
  }
  return { valid: errors.length === 0, errors };
}

export { seed, threshold, mirror, river, descent, night, fire, mountain, mandala };
export { voidFramework as void };
