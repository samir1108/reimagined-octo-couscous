/**
 * engineProfile.ts — feeds the onboarding Starting Mirror into the engines.
 *
 * The mirror is stored in localStorage (`starting_mirror_<userId>`) right after
 * onboarding and in `user_consciousness_profile.assessment_data.starting_mirror`.
 * This module turns it into engine inputs: intent hint, yoga path, preferred
 * universe domains, life domain, mode, minutes, depth, energy, tone, values,
 * loop domains, archetype, energy peak and dosha.
 */

import type { CoreLoopId } from "@/lib/framework/loops";
import { domainsForLifeDomain } from "@/lib/session/universe/lifeDomains";
import type { LifeDomainId, ModeId, SessionDomainId, YogaPathId } from "@/lib/session/universe/types";
import type { StartingMirrorProfile } from "./startingMirror";

const LOOP_DOMAIN: Record<CoreLoopId, SessionDomainId> = {
  origin: "integration",
  worth: "identity",
  safety: "regulation",
  power: "regulation",
  connection: "relationship",
  identity: "identity",
  compulsion: "habits",
};

const VALID_MODES: ModeId[] = ["guided", "interactive", "journal", "contemplative"];

export interface OnboardingEngineProfile {
  userId: string;
  /** Free-text-ish intent built from intention, values, life focus, loop, why-now. */
  intentHint: string | null;
  yogaPath: YogaPathId | null;
  preferDomains: SessionDomainId[];
  loopDomains: SessionDomainId[];
  lifeDomain: LifeDomainId | null;
  mode: ModeId | null;
  minutes: number | null;
  /** Starting band 0–10, for depth/dose. */
  level: number | null;
  energy: "low" | "medium" | "high";
  tone: string | null;
  values: string[];
  archetype: string | null;
  energyPeak: string | null;
  dosha: string | null;
}

export function onboardingEngineProfileFromMirror(
  mirror: StartingMirrorProfile,
  userId: string,
): OnboardingEngineProfile {
  // Life domain: active domains, highest rated first; fallback to focus label lookup.
  const activeDomains = mirror.lifeDomains.domains.filter((d) => d.active);
  const sortedActive = [...activeDomains].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const lifeCandidate = sortedActive[0]?.id ?? mirror.lifeDomains.domains.find((d) => d.active)?.id ?? null;
  const lifeDomain =
    lifeCandidate && domainsForLifeDomain(lifeCandidate).length > 0 ? (lifeCandidate as LifeDomainId) : null;

  const loopDomains = mirror.loops.core.map((loop) => LOOP_DOMAIN[loop.id]);
  const fromLife = lifeDomain ? domainsForLifeDomain(lifeDomain).slice(0, 4) : [];
  const preferDomains = Array.from(new Set<SessionDomainId>([...fromLife, ...loopDomains]));

  const rawMode = mirror.preferences.mode;
  const mode = rawMode && (VALID_MODES as string[]).includes(rawMode) ? (rawMode as ModeId) : null;

  const psych = mirror.psychBand.value;
  const energy: "low" | "medium" | "high" = psych < 3 ? "low" : psych > 7 ? "high" : "medium";

  const intentHintParts = [
    mirror.preferences.intention,
    mirror.preferences.values.join(" "),
    mirror.lifeDomains.focus,
    mirror.loops.core[0]?.label,
    mirror.preferences.whyNow,
  ].filter((part): part is string => Boolean(part && part.trim()));
  const intentHint = intentHintParts.length > 0 ? intentHintParts.join(" ").slice(0, 240) : null;

  const band = mirror.vLevel.band;
  const level = Number.isFinite(band) ? Math.max(0, Math.min(10, band)) : null;

  return {
    userId,
    intentHint,
    yogaPath: mirror.archetype.pathAffinity[0]?.path ?? null,
    preferDomains,
    loopDomains,
    lifeDomain,
    mode,
    minutes: mirror.preferences.minutes,
    level,
    energy,
    tone: mirror.preferences.tone,
    values: mirror.preferences.values,
    archetype: mirror.archetype.primary.slug,
    energyPeak: mirror.preferences.energyPeak,
    dosha: mirror.dosha?.dominant ?? null,
  };
}

const STORAGE_KEY = (userId: string) => `starting_mirror_${userId}`;

/** Read the mirror saved at the end of onboarding (same device). */
export function readStoredStartingMirror(userId: string | null | undefined): StartingMirrorProfile | null {
  if (!userId || typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StartingMirrorProfile> | null;
    if (!parsed || !parsed.archetype || !parsed.lifeDomains || !parsed.vLevel) return null;
    return parsed as StartingMirrorProfile;
  } catch {
    return null;
  }
}

export function loadOnboardingEngineProfile(userId: string | null | undefined): OnboardingEngineProfile | null {
  const mirror = readStoredStartingMirror(userId);
  if (!mirror || !userId) return null;
  try {
    return onboardingEngineProfileFromMirror(mirror, userId);
  } catch {
    return null;
  }
}
