/**
 * lifeDomains.ts — the reader's life, as first-class axis of the universe.
 *
 * The 25 session domains say what the practice trains (attention, breath, ...).
 * The life domains say where it lands in an ordinary week: work, family,
 * health, money, creativity, spirituality, relationships, inner growth.
 * Every session serves at least one; every intent finds its life domain.
 */

import type { ContextId, LifeDomainId, SessionDomainId } from "./types";

export interface LifeDomain {
  id: LifeDomainId;
  label: string;
  phrase: string;
  keywords: string[];
  /** Universe domains that primarily serve this life domain. */
  domains: SessionDomainId[];
}

export const LIFE_DOMAINS: LifeDomain[] = [
  {
    id: "work",
    label: "Work",
    phrase: "attention, deadlines, purpose and craft at work",
    keywords: ["work", "office", "job", "career", "boss", "deadline", "meeting", "colleague", "productiv", "focus", "business"],
    domains: ["focus", "attention", "stress", "purpose", "discipline", "communication", "thought", "habits", "memory", "energy"],
  },
  {
    id: "family",
    label: "Family",
    phrase: "parents, children, siblings and home life",
    keywords: ["family", "home", "parent", "mother", "father", "child", "children", "sibling", "marriage", "son", "daughter"],
    domains: ["relationship", "communication", "emotion", "regulation", "compassion", "stress"],
  },
  {
    id: "health",
    label: "Health",
    phrase: "sleep, energy, breath, pain and recovery",
    keywords: ["health", "sleep", "body", "pain", "tired", "energy", "breath", "insomnia", "fatigue", "sick", "recovery", "diet", "exercise"],
    domains: ["body", "breath", "sleep", "energy", "stress", "regulation", "habits"],
  },
  {
    id: "money",
    label: "Finances",
    phrase: "earning, saving, scarcity and financial decisions",
    keywords: ["money", "finance", "financial", "salary", "debt", "loan", "savings", "scarcity", "income", "rent", "rich", "poor"],
    domains: ["beliefs", "purpose", "habits", "stress", "discipline"],
  },
  {
    id: "creativity",
    label: "Creativity",
    phrase: "making, writing, ideas and play",
    keywords: ["creativ", "art", "write", "writing", "idea", "ideas", "music", "design", "make", "block", "stuck", "imagination"],
    domains: ["creativity", "focus", "self_inquiry", "observation", "thought"],
  },
  {
    id: "spirituality",
    label: "Spiritual",
    phrase: "faith, devotion, truth and practice",
    keywords: ["spirit", "devotion", "god", "prayer", "faith", "surrender", "truth", "satya", "meditat", "yoga", "meaning", "soul"],
    domains: ["yogic", "compassion", "self_inquiry", "integration", "identity", "purpose"],
  },
  {
    id: "relationships",
    label: "Relationships",
    phrase: "partners, friends, conflict and belonging",
    keywords: ["relationship", "partner", "friend", "friend", "conflict", "argument", "lonely", "loneliness", "social", "comparison", "boundary", "love"],
    domains: ["relationship", "communication", "shadow", "emotion", "compassion"],
  },
  {
    id: "social",
    label: "Social",
    phrase: "community, friends, belonging and contribution",
    keywords: ["friend", "social", "community", "belonging", "group", "public", "network", "contribution", "society"],
    domains: ["relationship", "communication", "compassion", "integration", "shadow", "emotion", "habits"],
  },
  {
    id: "inner_growth",
    label: "Personal Growth",
    phrase: "self-awareness, identity, habits and integration",
    keywords: ["grow", "growth", "personal growth", "awareness", "identity", "ego", "shadow", "habit", "discipline", "purpose", "meaning", "change", "pattern", "anxiety", "overthink"],
    domains: [
      "observation",
      "self_inquiry",
      "thought",
      "identity",
      "beliefs",
      "shadow",
      "integration",
      "memory",
      "habits",
      "discipline",
      "emotion",
      "regulation",
    ],
  },
];

const lifeById = new Map<string, LifeDomain>(LIFE_DOMAINS.map((l) => [l.id, l]));

/** Universe domain → the life domains it serves (reverse of LIFE_DOMAINS.domains). */
const DOMAIN_LIFE: Record<SessionDomainId, LifeDomainId[]> = (() => {
  const map = {} as Record<SessionDomainId, LifeDomainId[]>;
  for (const life of LIFE_DOMAINS) {
    for (const domain of life.domains) {
      (map[domain] ??= []).push(life.id);
    }
  }
  // Domains not listed explicitly belong to inner growth — never unattached.
  const all: SessionDomainId[] = [
    "observation", "self_inquiry", "attention", "focus", "thought", "emotion", "regulation", "body", "energy",
    "breath", "sleep", "stress", "identity", "beliefs", "shadow", "relationship", "communication", "habits",
    "discipline", "purpose", "creativity", "memory", "yogic", "compassion", "integration",
  ];
  for (const domain of all) {
    if (!map[domain]) map[domain] = ["inner_growth"];
  }
  return map;
})();

const CONTEXT_LIFE: Record<ContextId, LifeDomainId> = {
  work: "work",
  family: "family",
  social: "relationships",
  disappointment: "inner_growth",
  digital: "inner_growth",
};

export function getLifeDomain(id: LifeDomainId | string): LifeDomain | undefined {
  return lifeById.get(id);
}

export function lifeDomainLabel(id: LifeDomainId | string): string {
  return lifeById.get(id)?.label ?? String(id);
}

/** Life domains served by a universe domain. */
export function lifeDomainsForDomain(domain: SessionDomainId): LifeDomainId[] {
  return DOMAIN_LIFE[domain] ?? ["inner_growth"];
}

/** Life domains served by a session: its domain plus the life context it is set in. */
export function lifeDomainsForSession(domain: SessionDomainId, context?: ContextId | string | null): LifeDomainId[] {
  const set = new Set<LifeDomainId>(lifeDomainsForDomain(domain));
  if (context && context in CONTEXT_LIFE) set.add(CONTEXT_LIFE[context as ContextId]);
  return [...set];
}

/** The reader's words → life domains (in match order, deduped). */
export function lifeDomainsForIntent(intent: string | null | undefined): LifeDomainId[] {
  const text = (intent ?? "").toLowerCase();
  if (!text.trim()) return [];
  const out: LifeDomainId[] = [];
  for (const life of LIFE_DOMAINS) {
    if (life.keywords.some((k) => text.includes(k))) out.push(life.id);
  }
  return out;
}

/** Universe domains that serve a life domain, in the order the life domain lists them. */
export function domainsForLifeDomain(id: LifeDomainId | string): SessionDomainId[] {
  return lifeById.get(id)?.domains ?? [];
}
