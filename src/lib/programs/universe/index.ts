/**
 * Program Universe — the 10,000-program catalog.
 *
 * Programs are generated deterministically from the axes (see `./axes`), so the
 * catalog is reproducible bit-for-bit and needs no data file at build time.
 * A program is lightweight; its sessions (1–100) and steps (1–N each) are built
 * on demand.
 */

import { ALL_ATOMS } from "../atoms";
import type { Atom, AtomCategory, ProgramPhase } from "../types";
import type { StepKind } from "@/lib/session-shell/types";
import {
  COUNTRY_LANGUAGES,
  PROFESSION_AGES,
  PROFESSION_VARNA,
  STATE_LANGUAGE,
  UNIVERSE_AGE_BANDS,
  UNIVERSE_KARMA_LEVELS,
  UNIVERSE_LANGUAGES,
  UNIVERSE_PATHS,
  UNIVERSE_PROFESSIONS,
  UNIVERSE_REGIONS,
  UNIVERSE_TRADITIONS,
  UNIVERSE_VARNA,
} from "./axes";

export const PROGRAM_UNIVERSE_TOTAL = 10000;

export interface UniverseRow {
  id: string;
  index: number;
  path: number;
  tradition: number;
  level: number;
  profession: number;
  varna: number;
  region: number;
  language: number;
  age: number;
  sessions: number;
}

export interface UniverseProgram {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  description: string;
  path: string;
  pathLabel: string;
  tradition: string;
  traditionLabel: string;
  karmaLevel: number;
  karmaLevelName: string;
  karmaLevelIntent: string;
  profession: string;
  professionLabel: string;
  varna: string;
  varnaLabel: string;
  countryCode: string;
  country: string;
  state: string;
  language: string;
  languageLabel: string;
  ageBand: string;
  ageLabel: string;
  sessionCount: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  domain: string;
  icon: string;
  coverGradient: string;
  tags: string[];
}

export interface UniverseSession {
  index: number;
  phase: ProgramPhase;
  intent: string;
  atoms: string[];
  targetMinutes: number;
}

export interface UniverseSessionStep {
  kind: StepKind;
  title: string;
  prompt: string;
  script: string[];
  durationSeconds: number;
  est_minutes: number;
  whyForYou: string;
  keystone: boolean;
  params: Record<string, unknown>;
}

/* ─────────────────────────── GENERATION ─────────────────────────── */

function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
}

function sessionCountFor(i: number): number {
  const bucket = i % 100;
  if (bucket < 38) return 1 + (i % 3);
  if (bucket < 66) return 4 + (i % 7);
  if (bucket < 86) return 11 + (i % 20);
  if (bucket < 96) return 31 + (i % 30);
  return 61 + (i % 40);
}

const COMBOS: number[] = (() => {
  const out: number[] = [];
  const seen = new Set<number>();
  let s = 987654321 >>> 0;
  while (out.length < PROGRAM_UNIVERSE_TOTAL) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const c = s % 39200;
    if (!seen.has(c)) {
      seen.add(c);
      out.push(c);
    }
  }
  return out;
})();

export const UNIVERSE_ROWS: UniverseRow[] = (() => {
  const rand = lcg(20260102);
  const pickIdx = (n: number) => rand() % n;
  const rows: UniverseRow[] = [];
  for (let i = 0; i < PROGRAM_UNIVERSE_TOTAL; i += 1) {
    const combo = COMBOS[i];
    const path = Math.floor(combo / 3920) % UNIVERSE_PATHS.length;
    const level = Math.floor(combo / 560) % UNIVERSE_KARMA_LEVELS.length;
    const profession = Math.floor(combo / 14) % UNIVERSE_PROFESSIONS.length;
    const tradition = combo % UNIVERSE_TRADITIONS.length;
    const region = pickIdx(UNIVERSE_REGIONS.length);
    const r = UNIVERSE_REGIONS[region];
    const pool = [
      ...(STATE_LANGUAGE[r.state] ? [STATE_LANGUAGE[r.state]] : []),
      ...(COUNTRY_LANGUAGES[r.code] ?? ["en"]),
    ];
    const langCode = pool[pickIdx(pool.length)];
    const language = Math.max(
      0,
      UNIVERSE_LANGUAGES.findIndex((l) => l[0] === langCode),
    );
    const profId = UNIVERSE_PROFESSIONS[profession][0];
    const ageKeys = PROFESSION_AGES[profId] ?? ["any"];
    const age = Math.max(
      0,
      UNIVERSE_AGE_BANDS.findIndex((a) => a[0] === ageKeys[pickIdx(ageKeys.length)]),
    );
    const fit = UNIVERSE_VARNA.findIndex((v) => v[0] === PROFESSION_VARNA[profId]);
    const varna = rand() % 10 === 0 ? 0 : Math.max(0, fit);
    rows.push({
      id: `u${String(i + 1).padStart(5, "0")}`,
      index: i,
      path,
      tradition,
      level,
      profession,
      varna,
      region,
      language,
      age,
      sessions: sessionCountFor(i),
    });
  }
  return rows;
})();

/* ─────────────────────────── DECODE ─────────────────────────── */

function difficultyFor(level: number): UniverseProgram["difficulty"] {
  if (level <= 1) return "beginner";
  if (level <= 3) return "intermediate";
  return "advanced";
}

export function decodeUniverseProgram(index: number): UniverseProgram | null {
  const row = UNIVERSE_ROWS[index];
  if (!row) return null;
  const path = UNIVERSE_PATHS[row.path];
  const [traditionId, traditionLabel] = UNIVERSE_TRADITIONS[row.tradition];
  const level = UNIVERSE_KARMA_LEVELS[row.level];
  const [professionId, professionLabel] = UNIVERSE_PROFESSIONS[row.profession];
  const [varnaId, varnaLabel] = UNIVERSE_VARNA[row.varna];
  const region = UNIVERSE_REGIONS[row.region];
  const [languageId, languageLabel] = UNIVERSE_LANGUAGES[row.language];
  const [ageId, ageLabel] = UNIVERSE_AGE_BANDS[row.age];

  return {
    id: row.id,
    index,
    title: `${path.label} for the ${professionLabel}`,
    subtitle: `${level.name} · ${traditionLabel} · ${region.state}, ${region.country}`,
    description:
      `A ${row.sessions}-session ${path.label} program in the ${traditionLabel} way, ` +
      `for the ${professionLabel.toLowerCase()} — ${level.name}: ${level.meaning.toLowerCase()}. ` +
      `Held in ${languageLabel}, for ${ageLabel.toLowerCase()}, with ${region.state}, ${region.country} as the ground.`,
    path: path.id,
    pathLabel: path.label,
    tradition: traditionId,
    traditionLabel,
    karmaLevel: level.n,
    karmaLevelName: level.name,
    karmaLevelIntent: level.meaning,
    profession: professionId,
    professionLabel,
    varna: varnaId,
    varnaLabel,
    countryCode: region.code,
    country: region.country,
    state: region.state,
    language: languageId,
    languageLabel,
    ageBand: ageId,
    ageLabel,
    sessionCount: row.sessions,
    difficulty: difficultyFor(row.level),
    domain: path.domain,
    icon: path.icon,
    coverGradient: path.gradient,
    tags: [path.id, traditionId, professionId, ageId, languageId],
  };
}

export function parseProgramIndex(id: string): number | null {
  const m = /^u(\d{5})$/.exec(id);
  if (!m) return null;
  const n = Number(m[1]) - 1;
  return n >= 0 && n < PROGRAM_UNIVERSE_TOTAL ? n : null;
}

export function getUniverseProgram(id: string): UniverseProgram | null {
  const idx = parseProgramIndex(id);
  return idx == null ? null : decodeUniverseProgram(idx);
}

/* ─────────────────────────── ATOMS → SESSIONS → STEPS ─────────────────────────── */

const ATOMS_BY_CATEGORY = new Map<string, Atom[]>();
for (const atom of ALL_ATOMS) {
  const list = ATOMS_BY_CATEGORY.get(atom.category) ?? [];
  list.push(atom);
  ATOMS_BY_CATEGORY.set(atom.category, list);
}
// The atom registry uses lowercase ids; sorting here is not needed (already authored).

function hash(n: number): number {
  let x = n | 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

function phaseAt(sessionIndex: number, total: number): ProgramPhase {
  if (total === 1) return "Practice";
  const share = sessionIndex / total;
  if (share < 0.22) return "Foundation";
  if (share < 0.62) return "Practice";
  if (share < 0.86) return "Integration";
  return "Mastery";
}

function atomsForSession(row: UniverseRow, sessionIndex: number): string[] {
  const path = UNIVERSE_PATHS[row.path];
  const categories = path.atomCategories;
  const seed = hash(row.index * 7919 + sessionIndex * 131 + 17);
  const wanted = 2 + (seed % 4); // 2–5 steps per session
  const picked: string[] = [];
  const seen = new Set<string>();
  for (let k = 0; k < wanted * 4 && picked.length < wanted; k += 1) {
    const category: AtomCategory = categories[(seed + k) % categories.length];
    const pool = ATOMS_BY_CATEGORY.get(category);
    if (!pool || pool.length === 0) continue;
    const atom = pool[(seed >>> 3) % pool.length];
    if (!seen.has(atom.id)) {
      seen.add(atom.id);
      picked.push(atom.id);
    }
  }
  return picked;
}

/** Build all sessions of a program — 1 to 100 sittings, each with 1–N steps. */
export function buildProgramSessions(program: UniverseProgram): UniverseSession[] {
  const row = UNIVERSE_ROWS[program.index];
  if (!row) return [];
  const path = UNIVERSE_PATHS[row.path];
  const flavours = path.flavours;
  const total = program.sessionCount;
  const out: UniverseSession[] = [];
  for (let s = 0; s < total; s += 1) {
    const flavour = flavours[s % flavours.length];
    out.push({
      index: s + 1,
      phase: phaseAt(s + 1, total),
      intent: `${flavour} — ${program.karmaLevelName} (${program.karmaLevelIntent})`,
      atoms: atomsForSession(row, s),
      targetMinutes: 10 + ((row.index + s * 3) % 5) * 2,
    });
  }
  return out;
}

/** Atom category → SessionStep kind (one step = one real interactive widget). */
const CATEGORY_KIND: Record<AtomCategory, StepKind> = {
  teaching: "wisdom-read",
  "wisdom-read": "wisdom-read",
  neuroscience: "wisdom-read",
  framework: "wisdom-read",
  breathwork: "breathwork",
  "body-scan": "body_scan",
  kriya: "breathwork",
  movement: "movement",
  mudra: "body_scan",
  mantra: "mantra",
  meditation: "silent_sit",
  witness: "witness",
  observation: "noticing",
  concentration: "silent_sit",
  "self-inquiry": "contemplation",
  contemplation: "contemplation",
  journal: "journal",
  "voice-journal": "journal",
  "ifs-parts": "contemplation",
  "somatic-release": "body_scan",
  "emotion-naming": "reflection",
  "shadow-work": "reflection",
  "guru-dialogue": "guide-chat",
  council: "guide-chat",
  "guide-chat": "guide-chat",
  "micro-act": "micro-act",
  "speech-vow": "affirmation",
  detox: "plan",
  "ai-mirror": "reflection",
  "loop-confront": "contemplation",
  ritual: "reflection",
};

const ATOM_INDEX = new Map(ALL_ATOMS.map((a) => [a.id, a]));

/** Turn one session's atoms into session steps the v3 stage can run. */
export function buildSessionSteps(
  program: UniverseProgram,
  session: UniverseSession,
): UniverseSessionStep[] {
  const steps: UniverseSessionStep[] = [];
  session.atoms.forEach((atomId, i) => {
    const atom = ATOM_INDEX.get(atomId);
    if (!atom) return;
    const seconds = Math.min(900, Math.max(60, atom.durationSec.typical || 180));
    steps.push({
      kind: CATEGORY_KIND[atom.category] ?? "reflection",
      title: atom.label,
      prompt: atom.intent,
      script: (atom.script ?? []).slice(0, 4),
      durationSeconds: seconds,
      est_minutes: Math.max(1, Math.round(seconds / 60)),
      whyForYou: `${program.karmaLevelName} for the ${program.professionLabel} — ${program.pathLabel}`,
      keystone: i === Math.floor(session.atoms.length / 2),
      params: {
        widgetId: undefined,
        family: program.path,
        atomId: atom.id,
        atomCategory: atom.category,
      },
    });
  });
  return steps;
}

/* ─────────────────────────── FILTERS & FACETS ─────────────────────────── */

export type UniverseFacetKey =
  | "path"
  | "tradition"
  | "level"
  | "profession"
  | "varna"
  | "country"
  | "state"
  | "language"
  | "age"
  | "size";

export interface UniverseFilters {
  query?: string;
  path?: string;
  tradition?: string;
  level?: string;
  profession?: string;
  varna?: string;
  country?: string;
  state?: string;
  language?: string;
  age?: string;
  size?: "single" | "short" | "long" | "epic";
}

export interface UniverseFacetOption {
  value: string;
  label: string;
  count: number;
}

function sizeBucket(n: number): "single" | "short" | "long" | "epic" {
  if (n === 1) return "single";
  if (n <= 10) return "short";
  if (n <= 30) return "long";
  return "epic";
}

/** Latin aliases so "hindi", "tamil", "urdu" find their native-script labels. */
const LANGUAGE_ALIASES: Record<string, string> = {
  en: "english", hi: "hindi hindustani", sa: "sanskrit", ta: "tamil", te: "telugu",
  kn: "kannada", ml: "malayalam", mr: "marathi", gu: "gujarati", bn: "bengali bangla",
  pa: "punjabi", or: "odia oriya", as: "assamese", ur: "urdu", ne: "nepali",
  si: "sinhala sinhalese", sd: "sindhi", ks: "kashmiri", kok: "konkani", mai: "maithili",
  tr: "turkish turkce", fa: "farsi persian", ar: "arabic", he: "hebrew", de: "german deutsch",
  fr: "french francais", es: "spanish espanol", it: "italian italiano", pt: "portuguese portugues",
  ru: "russian", ja: "japanese", zh: "chinese mandarin", ko: "korean", id: "indonesian bahasa",
  sw: "swahili", yo: "yoruba", ha: "hausa", el: "greek hellenic",
};

function normalise(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function isSubsequence(needle: string, hay: string): boolean {
  let i = 0;
  for (let j = 0; j < hay.length && i < needle.length; j += 1) {
    if (hay[j] === needle[i]) i += 1;
  }
  return i === needle.length;
}

/** Token-substring + subsequence fuzzy match (accent-insensitive). */
function fuzzyMatch(hay: string, query: string): boolean {
  const h = normalise(hay);
  const tokens = normalise(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return true;
  return tokens.every((t) => h.includes(t) || (t.length >= 3 && isSubsequence(t, h)));
}

function matches(row: UniverseRow, f: UniverseFilters): boolean {
  if (f.path && UNIVERSE_PATHS[row.path].id !== f.path) return false;
  if (f.tradition && UNIVERSE_TRADITIONS[row.tradition][0] !== f.tradition) return false;
  if (f.level && String(row.level + 1) !== f.level) return false;
  if (f.profession && UNIVERSE_PROFESSIONS[row.profession][0] !== f.profession) return false;
  if (f.varna && UNIVERSE_VARNA[row.varna][0] !== f.varna) return false;
  const region = UNIVERSE_REGIONS[row.region];
  if (f.country && region.code !== f.country) return false;
  if (f.state && region.state !== f.state) return false;
  if (f.language && UNIVERSE_LANGUAGES[row.language][0] !== f.language) return false;
  if (f.age && UNIVERSE_AGE_BANDS[row.age][0] !== f.age) return false;
  if (f.size && sizeBucket(row.sessions) !== f.size) return false;
  if (f.query && f.query.trim()) {
    const langId = UNIVERSE_LANGUAGES[row.language][0];
    const haystack = [
      UNIVERSE_PATHS[row.path].label,
      UNIVERSE_TRADITIONS[row.tradition][1],
      UNIVERSE_KARMA_LEVELS[row.level].name,
      UNIVERSE_PROFESSIONS[row.profession][0].replace(/-/g, " "),
      UNIVERSE_PROFESSIONS[row.profession][1],
      region.country,
      region.state,
      UNIVERSE_LANGUAGES[row.language][1],
      LANGUAGE_ALIASES[langId] ?? "",
      String(row.sessions),
      row.id,
    ].join(" ");
    if (!fuzzyMatch(haystack, f.query)) return false;
  }
  return true;
}

const filterCache = new Map<string, number[]>();
const FACET_CACHE_LIMIT = 96;

export function filterUniverseIndices(filters: UniverseFilters): number[] {
  const key = JSON.stringify(filters);
  const cached = filterCache.get(key);
  if (cached) return cached;
  const out: number[] = [];
  for (const row of UNIVERSE_ROWS) {
    if (matches(row, filters)) out.push(row.index);
  }
  if (filterCache.size >= FACET_CACHE_LIMIT) filterCache.clear();
  filterCache.set(key, out);
  return out;
}

function computeUniverseFacets(filters: UniverseFilters, key: UniverseFacetKey): UniverseFacetOption[] {
  const counts = new Map<string, { label: string; count: number }>();
  const bump = (value: string, label: string) => {
    const cur = counts.get(value);
    if (cur) cur.count += 1;
    else counts.set(value, { label, count: 1 });
  };
  const others: UniverseFilters = { ...filters };
  delete (others as Record<string, unknown>)[key];
  for (const row of UNIVERSE_ROWS) {
    if (!matches(row, others)) continue;
    switch (key) {
      case "path":
        bump(UNIVERSE_PATHS[row.path].id, UNIVERSE_PATHS[row.path].label);
        break;
      case "tradition":
        bump(UNIVERSE_TRADITIONS[row.tradition][0], UNIVERSE_TRADITIONS[row.tradition][1]);
        break;
      case "level":
        bump(String(row.level + 1), `${row.level + 1} · ${UNIVERSE_KARMA_LEVELS[row.level].name}`);
        break;
      case "profession":
        bump(UNIVERSE_PROFESSIONS[row.profession][0], UNIVERSE_PROFESSIONS[row.profession][1]);
        break;
      case "varna":
        bump(UNIVERSE_VARNA[row.varna][0], UNIVERSE_VARNA[row.varna][1]);
        break;
      case "country": {
        const r = UNIVERSE_REGIONS[row.region];
        bump(r.code, r.country);
        break;
      }
      case "state": {
        const r = UNIVERSE_REGIONS[row.region];
        bump(r.state, r.state);
        break;
      }
      case "language":
        bump(UNIVERSE_LANGUAGES[row.language][0], UNIVERSE_LANGUAGES[row.language][1]);
        break;
      case "age":
        bump(UNIVERSE_AGE_BANDS[row.age][0], UNIVERSE_AGE_BANDS[row.age][1]);
        break;
      case "size": {
        const b = sizeBucket(row.sessions);
        bump(b, b === "single" ? "One sitting" : b === "short" ? "2–10 sessions" : b === "long" ? "11–30 sessions" : "31–100 sessions");
        break;
      }
    }
  }
  return Array.from(counts.entries())
    .map(([value, v]) => ({ value, label: v.label, count: v.count }))
    .sort((a, b) => b.count - a.count);
}

const facetCache = new Map<string, UniverseFacetOption[]>();
const stateCache = new Map<string, UniverseFacetOption[]>();

export function universeFacets(filters: UniverseFilters, key: UniverseFacetKey): UniverseFacetOption[] {
  const cacheKey = `${key}:${JSON.stringify(filters)}`;
  const cached = facetCache.get(cacheKey);
  if (cached) return cached;
  const result = computeUniverseFacets(filters, key);
  if (facetCache.size >= FACET_CACHE_LIMIT) facetCache.clear();
  facetCache.set(cacheKey, result);
  return result;
}

/** States available for a country code (all states when code is empty), with counts. */
export function statesForCountry(countryCode: string): UniverseFacetOption[] {
  const cached = stateCache.get(countryCode);
  if (cached) return cached;
  const counts = new Map<string, number>();
  for (const row of UNIVERSE_ROWS) {
    const r = UNIVERSE_REGIONS[row.region];
    if (countryCode && r.code !== countryCode) continue;
    counts.set(r.state, (counts.get(r.state) ?? 0) + 1);
  }
  const result = Array.from(counts.entries())
    .map(([state, count]) => ({ value: state, label: state, count }))
    .sort((a, b) => a.label.localeCompare(b.label));
  stateCache.set(countryCode, result);
  return result;
}

export * from "./axes";
