/**
 * Library retrieval — pick a canonical session before the AI writes anything.
 *
 * Library-first: a known journey is selected, then personalized. The composer
 * only invents when the library has no honest match, and it says so.
 */
import { buildLibrarySeed, UNIVERSES, type LibrarySession } from "./universes";
import { DOMAIN_LIBRARY_UNIVERSE } from "@/lib/knowledge/blogGraph";
import type { SessionDomainId } from "@/lib/session/universe/types";

const seed = buildLibrarySeed();

export interface RetrieveInput {
  intent?: string | null;
  minutes?: number;
  difficulty?: number;
  universe?: string | null;
  gate?: string | null;
  energy?: string | null;
  exclude?: string[];
  /** Blog-derived knowledge: matched concepts → preferred universes/keywords. */
  knowledge?: {
    domains?: SessionDomainId[];
    concepts?: string[];
    universe?: string | null;
  } | null;
}

export interface RetrieveResult {
  session: LibrarySession | null;
  score: number;
  reason: string;
}

export const UNIVERSE_KEYWORDS: Record<string, string[]> = {
  observation: ["observe", "watch", "witness", "attention", "notice"],
  neti_neti: ["not this", "neti", "identity", "who am i", "beyond"],
  self_inquiry: ["inquiry", "question", "who am i", "awareness", "self"],
  thought: ["thought", "overthink", "worry", "mind", "judgment"],
  emotion: ["emotion", "feel", "anger", "sad", "fear", "shame", "grief", "lonely"],
  ego: ["ego", "identity", "validation", "recognition", "image"],
  shadow: ["shadow", "projection", "hidden", "denied", "irritated"],
  memory: ["memory", "past", "childhood", "regret", "story"],
  body: ["body", "tension", "pain", "sensation", "somatic"],
  breath: ["breath", "breathe", "panic", "calm", "anxiety"],
  raja: ["raja", "limb", "concentration", "discipline", "yoga"],
  jnana: ["jnana", "knowledge", "brahman", "atman", "vedanta"],
  bhakti: ["bhakti", "devotion", "prayer", "surrender", "faith"],
  karma: ["karma", "action", "duty", "dharma", "work"],
  relationship: ["relationship", "friend", "family", "partner", "conflict"],
  focus: ["focus", "distracted", "procrastination", "deep work"],
  fear: ["fear", "courage", "avoid", "uncertainty", "rejection"],
  desire: ["desire", "craving", "attachment", "want", "urge"],
  sleep: ["sleep", "insomnia", "night", "rest", "tired"],
  creativity: ["creative", "idea", "stuck", "art", "imagination"],
  life: ["purpose", "direction", "decision", "values", "meaning"],
  money: ["money", "work", "career", "success", "burnout"],
  gunas: ["guna", "sattva", "rajas", "tamas", "inertia"],
  consciousness: ["consciousness", "awareness", "non-dual", "oneness"],
  integration: ["integrate", "carry", "review", "transform"],
};

const GATE_UNIVERSE: Record<string, string[]> = {
  morning: ["observation", "focus", "breath", "life"],
  midday: ["breath", "body", "focus", "emotion"],
  evening: ["emotion", "memory", "relationship", "integration"],
  night: ["sleep", "body", "breath", "consciousness"],
};

function universeOf(id: string): string {
  return UNIVERSES.find((universe) => universe.prefix === id.split("-")[0])?.id ?? id;
}

export function retrieveSession(input: RetrieveInput = {}): RetrieveResult {
  const intent = (input.intent ?? "").toLowerCase();
  const minutes = Number(input.minutes) || 0;
  const difficulty = Number(input.difficulty) || 0;
  const excluded = new Set(input.exclude ?? []);
  const preferredUniverse = input.universe ? universeOf(input.universe.toUpperCase() + "-000") : null;

  // Blog knowledge turns matched concepts into preferred library universes.
  const knowledgeUniverses = new Set<string>();
  for (const domain of input.knowledge?.domains ?? []) {
    const mapped = DOMAIN_LIBRARY_UNIVERSE[domain];
    if (mapped) knowledgeUniverses.add(mapped);
  }
  if (input.knowledge?.universe) knowledgeUniverses.add(input.knowledge.universe);
  const knowledgeConcepts = (input.knowledge?.concepts ?? []).map((c) => c.toLowerCase()).filter((c) => c.length >= 4);

  const scored = seed
    .filter((session) => !excluded.has(session.id))
    .map((session) => {
      let score = 0;
      const keywords = UNIVERSE_KEYWORDS[session.universe] ?? [];
      score += keywords.filter((keyword) => intent.includes(keyword)).length * 5;
      if (preferredUniverse && session.universe === preferredUniverse) score += 4;
      if (knowledgeUniverses.has(session.universe)) score += 5;
      if (knowledgeConcepts.length > 0) {
        const hay = `${session.title} ${session.objective}`.toLowerCase();
        for (const concept of knowledgeConcepts) if (hay.includes(concept)) score += 2;
      }
      if (input.gate) score += (GATE_UNIVERSE[input.gate] ?? []).includes(session.universe) ? 2 : 0;
      if (minutes) score += Math.abs(session.minutes - minutes) <= 5 ? 2 : 0;
      if (difficulty) score += Math.abs(session.difficulty - difficulty) <= 1 ? 1 : 0;
      // A well-authored session is only a tiebreaker, never a match on its own.
      if (score > 0 && session.status === "authored") score += 1;
      return { session, score };
    })
    .sort((a, b) => b.score - a.score || a.session.id.localeCompare(b.session.id));

  const best = scored[0];
  if (!best || best.score <= 0) {
    return { session: null, score: 0, reason: "no library match; composer may invent inside a framework" };
  }
  return { session: best.session, score: best.score, reason: `library match ${best.session.id}` };
}

export function libraryStats() {
  const byUniverse: Record<string, number> = {};
  for (const session of seed) byUniverse[session.universe] = (byUniverse[session.universe] ?? 0) + 1;
  return { total: seed.length, universes: Object.keys(byUniverse).length, byUniverse };
}

export { seed as librarySeed };