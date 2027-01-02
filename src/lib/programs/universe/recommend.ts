/**
 * Recommendations for the Program Universe — deterministic and profile-aware.
 *
 * The reader should never face 10,000 programs alone:
 *   · a program of the day (stable for the calendar day)
 *   · suggestions from their language, occupation and country
 */

import {
  decodeUniverseProgram,
  UNIVERSE_COUNTRIES,
  UNIVERSE_LANGUAGES,
  UNIVERSE_PROFESSIONS,
  UNIVERSE_ROWS,
  type UniverseProgram,
} from ".";

function dateHash(dateStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i += 1) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** The same program for everyone on the same calendar day. */
export function programOfTheDay(date: Date = new Date()): UniverseProgram | null {
  const key = date.toISOString().slice(0, 10);
  const idx = dateHash(key) % UNIVERSE_ROWS.length;
  return decodeUniverseProgram(idx);
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ");
}

/** Map a free-form occupation string (e.g. "Software Engineer") to a profession id. */
export function mapOccupationToProfession(occupation: string | null | undefined): string | null {
  if (!occupation) return null;
  const q = norm(occupation).trim();
  if (!q) return null;
  // Common job phrases that do not have a one-to-one id.
  if (/software|developer|programmer|coder|devops/.test(q)) return "software-developer";
  if (/doctor|physician|surgeon/.test(q)) return "doctor";
  if (/police|constable|investigator/.test(q)) return "police-officer";
  if (/(social worker|ngo)/.test(q)) return "social-worker";
  if (/(homemaker|housewife|househusband|stay at home)/.test(q)) return "homemaker";
  const tokens = q.split(" ").filter((t) => t.length >= 3);
  // Exact id / label first
  for (const [id, label] of UNIVERSE_PROFESSIONS) {
    if (q === norm(id) || q === norm(label)) return id;
  }
  // Token overlap — "senior software engineer" → software-developer via "software"
  let best: { id: string; score: number } | null = null;
  for (const [id, label] of UNIVERSE_PROFESSIONS) {
    const hay = `${norm(id)} ${norm(label)}`;
    let score = 0;
    for (const t of tokens) {
      if (hay.includes(t)) score += 1;
      else if (hay.split(" ").some((w) => w.startsWith(t.slice(0, 4)))) score += 0.5;
    }
    if (score > 0 && (!best || score > best.score)) best = { id, score };
  }
  return best?.id ?? null;
}

/** Map an app language code to a universe language code (first two chars). */
export function mapLanguageToUniverse(code: string | null | undefined): string | null {
  if (!code) return null;
  const c = code.toLowerCase().slice(0, 2);
  return UNIVERSE_LANGUAGES.some((l) => l[0] === c) ? c : null;
}

/** Map a country name or ISO code to a universe country code. */
export function mapCountryToUniverse(country: string | null | undefined): string | null {
  if (!country) return null;
  const q = norm(country);
  for (const [code, name] of UNIVERSE_COUNTRIES) {
    if (norm(code) === q || norm(name) === q) return code;
  }
  for (const [code, name] of UNIVERSE_COUNTRIES) {
    if (norm(name).includes(q) || q.includes(norm(name))) return code;
  }
  return null;
}

export interface RecommenderProfile {
  language?: string | null;
  occupation?: string | null;
  country?: string | null;
}

/**
 * Return up to `limit` programs for this profile, relaxing the constraints
 * step by step so there is always something real to suggest.
 */
export function recommendPrograms(profile: RecommenderProfile, limit = 3): UniverseProgram[] {
  const language = mapLanguageToUniverse(profile.language);
  const profession = mapOccupationToProfession(profile.occupation);
  const country = mapCountryToUniverse(profile.country);

  const score = (i: number): number => {
    const row = UNIVERSE_ROWS[i];
    let s = 0;
    if (profession && UNIVERSE_PROFESSIONS[row.profession][0] === profession) s += 4;
    if (language && UNIVERSE_LANGUAGES[row.language][0] === language) s += 2;
    if (country && UNIVERSE_COUNTRIES.some(([c]) => c === country)) {
      // Region rows carry the country code on UNIVERSE_REGIONS; check via decode is heavy,
      // so we accept the country match with a cross-check on the decoded program below.
    }
    return s;
  };

  const ranked: Array<{ index: number; score: number }> = [];
  for (let i = 0; i < UNIVERSE_ROWS.length; i += 1) {
    const s = score(i);
    if (s > 0) ranked.push({ index: i, score: s });
  }
  ranked.sort((a, b) => b.score - a.score || a.index - b.index);

  const picked: UniverseProgram[] = [];
  const seen = new Set<number>();
  const push = (index: number) => {
    if (seen.has(index)) return;
    const p = decodeUniverseProgram(index);
    if (!p) return;
    seen.add(index);
    picked.push(p);
  };

  // Country preference (exact country code on decoded program) gets priority.
  for (const r of ranked) {
    if (picked.length >= limit) break;
    const p = decodeUniverseProgram(r.index);
    if (p && country && p.countryCode === country) push(r.index);
  }
  for (const r of ranked) {
    if (picked.length >= limit) break;
    push(r.index);
  }
  // Fallback: the day's program + neighbours so the strip is never empty.
  if (picked.length === 0) {
    const day = programOfTheDay();
    if (day) picked.push(day);
  }
  return picked.slice(0, limit);
}
