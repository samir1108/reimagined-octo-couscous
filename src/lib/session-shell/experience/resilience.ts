import type { CinematicFramework, ComposeContext, ComposedSession } from "./types";
import { composeSession } from "./composer/compose";
import { CINEMATIC_FRAMEWORKS } from "./frameworks";
import { saveExperience, type SaveExperienceInput, type SaveExperienceResult } from "./data/experienceRepository";
import { enqueueExperienceSave, scheduleExperienceRetry } from "./data/outbox";

export interface PersistExperienceResult extends SaveExperienceResult {
  queued: boolean;
}

/**
 * Saving never blocks the experience. A failed or throwing write is queued in
 * the local outbox and retried with backoff; the caller shows "Not saved yet".
 */
export async function persistExperience(
  input: SaveExperienceInput,
  save: (input: SaveExperienceInput) => Promise<SaveExperienceResult> = saveExperience,
): Promise<PersistExperienceResult> {
  try {
    const result = await save(input);
    if (result.ok) return { ...result, queued: false };
    enqueueExperienceSave(input);
    scheduleExperienceRetry();
    return { ...result, queued: true };
  } catch {
    enqueueExperienceSave(input);
    scheduleExperienceRetry();
    return { ok: false, id: input.id ?? "", queued: true };
  }
}

/**
 * Composition is fully local and deterministic (works offline). Any unexpected
 * throw collapses to null so the screen can offer the manual practice list
 * instead of failing the whole flow.
 */
export function safeCompose(
  context: ComposeContext,
  frameworks: CinematicFramework[] = CINEMATIC_FRAMEWORKS,
): ComposedSession | null {
  try {
    return composeSession(context, frameworks);
  } catch {
    try {
      return composeSession(
        { ...context, excludedFrameworkIds: [], mood: null },
        frameworks,
      );
    } catch {
      return null;
    }
  }
}
