/**
 * yogaPaths.ts — the four classical yogic paths and the eleven 7-day parts,
 * wired into the session universe.
 *
 * The app already authored both:
 *   - 4 classical paths: Karma, Bhakti, Jnana, Raja (src/data/handbook/paths.ts)
 *   - 11 "parts" (7-day programs): 5 showroom programs + 6 extra
 * (src/data/showroomPrograms.ts, showroomProgramsExtra.ts)
 *
 * Until now they were public reading only; sessions composed from a single
 * guess of "observation" or "bhakti". This maps every path to the universe
 * domains that train it and every part (program) to 7 real universe sessions,
 * so the composer can draw from all four paths, not one.
 */

import { PATHS } from "@/data/handbook/paths";
import { SHOWROOM_PROGRAMS } from "@/data/showroomPrograms";
import { SESSION_DOMAINS, getSessionDomain } from "./taxonomy";
import { getContext, getDepth, getMode } from "./variants";
import type { ContextId, DepthId, ModeId, SessionDomainId, YogaPathId } from "./types";

export const YOGA_PATH_IDS: YogaPathId[] = ["karma", "bhakti", "jnana", "raja"];

export interface YogaPathDefinition {
  id: YogaPathId;
  name: string;
  sanskrit: string;
  essence: string;
  oneSutra: { text: string; source: string };
  /** Universe domains that train this path. */
  domains: SessionDomainId[];
  /** Level names (L0..L6) from the handbook, as the path's inner structure. */
  levelNames: string[];
}

const PATH_DOMAINS: Record<YogaPathId, SessionDomainId[]> = {
  karma: ["discipline", "habits", "purpose", "integration", "communication", "relationship", "stress"],
  bhakti: ["compassion", "yogic", "emotion", "relationship", "self_inquiry", "integration"],
  jnana: ["self_inquiry", "beliefs", "identity", "thought", "observation", "memory", "purpose"],
  raja: ["attention", "focus", "breath", "body", "sleep", "stress", "yogic", "regulation", "energy"],
};

export const YOGA_PATHS: YogaPathDefinition[] = YOGA_PATH_IDS.map((id) => {
  const source = PATHS.find((p) => p.slug === id);
  const domains = PATH_DOMAINS[id];
  return {
    id,
    name: source?.name ?? `${id[0].toUpperCase()}${id.slice(1)} Yoga`,
    sanskrit: source?.sanskrit ?? "",
    essence: source?.essence ?? "",
    oneSutra: source?.oneSutra ?? { text: "", source: "" },
    domains,
    levelNames: (source?.levels ?? []).map((level) => `${level.level}: ${level.name}`),
  };
});

const pathById = new Map<YogaPathId, YogaPathDefinition>(YOGA_PATHS.map((p) => [p.id, p]));

export function getYogaPath(id: YogaPathId | string): YogaPathDefinition | undefined {
  return pathById.get(id as YogaPathId);
}

/** Paths that train a given universe domain (a domain may serve more than one). */
export function yogaPathsForDomain(domain: SessionDomainId): YogaPathId[] {
  return YOGA_PATH_IDS.filter((id) => PATH_DOMAINS[id].includes(domain));
}

/** All universe domains that any of the four paths can speak through. */
export function yogaPathDomains(): SessionDomainId[] {
  const out = new Set<SessionDomainId>();
  for (const id of YOGA_PATH_IDS) for (const domain of PATH_DOMAINS[id]) out.add(domain);
  return [...out];
}

const PATH_KEYWORDS: Record<YogaPathId, string[]> = {
  karma: ["action", "work", "service", "duty", "effort", "do", "karma", "responsib", "purpose", "discipline"],
  bhakti: ["love", "devotion", "surrender", "gratitude", "heart", "faith", "bhakti", "prayer", "compassion"],
  jnana: ["inquiry", "who am i", "truth", "belief", "knowledge", "jnana", "know", "understand", "identity", "self"],
  raja: ["focus", "attention", "breath", "meditat", "raja", "calm", "concentrat", "body", "sleep", "steady"],
};

/** The reader's words → the four paths they point at. */
export function yogaPathsForIntent(intent: string | null | undefined): YogaPathId[] {
  const text = (intent ?? "").toLowerCase();
  if (!text.trim()) return [];
  const out: YogaPathId[] = [];
  for (const id of YOGA_PATH_IDS) {
    if (PATH_KEYWORDS[id].some((k) => text.includes(k))) out.push(id);
  }
  return out;
}

/** Mapping of the eleven 7-day showroom programs to a yogic path. */
export const PART_PATH: Record<string, YogaPathId> = {
  "decision-making-with-krishna": "karma",
  "the-onion-who-am-i": "jnana",
  "stop-the-reactor": "raja",
  "watch-your-thoughts": "raja",
  "willpower-reforged": "karma",
  "heart-open-with-meera": "bhakti",
  "inner-witness-with-ramana": "jnana",
  "burnout-reset-with-patanjali": "raja",
  "letting-go-with-lao-tzu": "bhakti",
  "three-brains-protocol": "raja",
  "stillness-with-dogen": "raja",
};

export interface YogaPartDay {
  day: number;
  title: string;
  universeDomain: SessionDomainId;
  universeBaseId: string;
  variantId: string;
}

export interface YogaPart {
  /** Part index 1..11. */
  index: number;
  slug: string;
  title: string;
  guru: string;
  subtitle: string;
  promise: string;
  path: YogaPathId;
  days: YogaPartDay[];
}

// The 11 gurus' 7-day parts: the 5 core showroom programs + the 6 extra ones
// (SHOWROOM_PROGRAMS also spreads hundreds of audience variants — those are
// not the eleven parts).
const ALL_PROGRAMS = SHOWROOM_PROGRAMS.filter((program) => program.slug in PART_PATH);

/**
 * The eleven parts: each 7-day showroom program mapped to 7 universe sessions
 * inside its path's domains. Deterministic and safe to call repeatedly.
 */
export function yogaParts(): YogaPart[] {
  const parts: YogaPart[] = [];
  ALL_PROGRAMS.forEach((program, programIndex) => {
    const path = PART_PATH[program.slug] ?? "raja";
    const domains = PATH_DOMAINS[path];
    const index = programIndex + 1;
    const days: YogaPartDay[] = program.days.map((day, dayIndex) => {
      const domainId = domains[(dayIndex + programIndex) % domains.length];
      const domain = getSessionDomain(domainId);
      const code = domain?.code ?? "OBS";
      const baseNumber = ((programIndex * 7 + dayIndex) % 40) + 1;
      const baseId = `CS-${code}-${String(baseNumber).padStart(3, "0")}`;
      const context: ContextId =
        path === "karma" ? "work" : path === "bhakti" ? "family" : path === "jnana" ? "disappointment" : "digital";
      const depth: DepthId = dayIndex < 3 ? "guided" : "intermediate";
      const mode: ModeId = path === "jnana" ? "journal" : "guided";
      const variantId = `${baseId}-${getContext(context)?.code ?? "wk"}-${getDepth(depth)?.code ?? "g"}-${getMode(mode)?.code ?? "gu"}`;
      return { day: day.day ?? dayIndex + 1, title: day.title, universeDomain: domainId, universeBaseId: baseId, variantId };
    });
    parts.push({
      index,
      slug: program.slug,
      title: program.title,
      guru: program.guru,
      subtitle: program.subtitle,
      promise: program.promise,
      path,
      days,
    });
  });
  return parts;
}

export function yogaPathOfPart(slug: string): YogaPathId | undefined {
  return PART_PATH[slug];
}

/** Parts that belong to a path (e.g. all Karma parts). */
export function yogaPartsForPath(path: YogaPathId): YogaPart[] {
  return yogaParts().filter((part) => part.path === path);
}

/** Every universe domain any path can speak through must exist in taxonomy. */
export function yogaPathCoverage(): Array<{ path: YogaPathId; domains: number; parts: number }> {
  const valid = new Set<string>(SESSION_DOMAINS.map((d) => d.id));
  const parts = yogaParts();
  return YOGA_PATH_IDS.map((path) => ({
    path,
    domains: PATH_DOMAINS[path].filter((d) => valid.has(d)).length,
    parts: parts.filter((part) => part.path === path).length,
  }));
}
