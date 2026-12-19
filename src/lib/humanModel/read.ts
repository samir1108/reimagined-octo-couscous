/**
 * READ — build the model from what the app already knows.
 * ─────────────────────────────────────────────────────
 * Reuses the need engine's evidence reader (knowledge nodes, sessions, loops,
 * constellation, consciousness profile) so there is one collection path.
 */

import { readNeedSignals } from "@/lib/needEngine";
import { supabase } from "@/lib/supabase";
import { computeHumanModel } from "@/lib/human/humanModel";
import { loadTwin } from "@/lib/intelligence/twinStore";
import { buildHumanModel } from "./build";
import { livingModelToHumanModel } from "./fromLiving";
import { loadHumanModelSnapshot, saveHumanModelSnapshot } from "./snapshot";
import type { HumanModel } from "./types";

export interface ReadHumanModelOptions {
  now?: Date;
  /** Rebuild from raw signals, discarding session deltas. */
  force?: boolean;
}

export async function readHumanModel(
  userId: string | null | undefined,
  opts: ReadHumanModelOptions = {},
): Promise<HumanModel> {
  if (!userId) {
    return buildHumanModel({ userId: "anonymous", now: opts.now });
  }

  const now = opts.now ?? new Date();
  const prior = opts.force ? null : await loadHumanModelSnapshot(userId);

  // E11 — the 100-dimension Living Human Model over the Twin is canonical.
  // When the Twin can support at least one dimension, project it onto the
  // twelve layers so HumanModelPage and LifePlan read the same source as the
  // brain. The older signal builder below is the fallback for an empty Twin.
  try {
    const twin = await loadTwin(supabase, userId);
    const living = computeHumanModel(twin, now.toISOString());
    if (living.measured > 0) {
      const projected = livingModelToHumanModel(living, {
        userId,
        now,
        previous: prior ?? undefined,
      });
      await saveHumanModelSnapshot(projected);
      return projected;
    }
  } catch {
    /* Twin unreadable — fall through to the legacy snapshot/signals */
  }

  if (prior) return prior;

  const signals = await readNeedSignals(userId);
  const sessionCount = Object.values(signals.concepts).reduce(
    (sum, evidence) => sum + evidence.exposureCount,
    0,
  );
  const derivedLevels = Object.fromEntries(
    Object.entries(signals.concepts).map(([concept, evidence]) => [
      concept,
      Math.round(evidence.familiarity * 5),
    ]),
  );

  const model = buildHumanModel({
    userId,
    dimensionBands: signals.dimensionBands,
    overallBand: signals.overallBand,
    capabilityLevels: { ...derivedLevels, ...signals.capabilityLevels },
    activeLoops: signals.activeLoops,
    sessionCount,
    now: opts.now,
  });

  await saveHumanModelSnapshot(model);
  return model;
}
