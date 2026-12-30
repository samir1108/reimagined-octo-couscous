import { getUniversePractices } from "./library";
import { TAXONOMY_DOMAINS } from "./taxonomy";
import type { PracticeLevel, PracticeSpec, PracticeType } from "./types";

export interface PracticeSearchFilters {
  familyId?: string | null;
  level?: PracticeLevel | null;
  practiceType?: PracticeType | null;
  maxMinutes?: number | null;
}

export interface PracticeSearchHit {
  practice: PracticeSpec;
  domainName: string;
  emoji: string;
  familyId: string;
  score: number;
}

export interface PracticeSearchResult {
  total: number;
  hits: PracticeSearchHit[];
}

interface IndexedPractice {
  practice: PracticeSpec;
  domainName: string;
  familyId: string;
  emoji: string;
  name: string;
  domainText: string;
  extra: string;
  haystack: string;
}

let searchIndex: IndexedPractice[] | null = null;

function buildSearchIndex(): IndexedPractice[] {
  if (searchIndex) return searchIndex;
  const domains = new Map(TAXONOMY_DOMAINS.map((domain) => [domain.id, domain]));
  searchIndex = getUniversePractices().map((practice) => {
    const domain = domains.get(practice.domainId);
    const name = practice.name.toLowerCase();
    const domainText = `${domain?.name ?? ""} ${domain?.keywords.join(" ") ?? ""}`.toLowerCase();
    const extra =
      `${practice.objective} ${practice.practiceType} ${(practice.tags ?? []).join(" ")}`.toLowerCase();
    return {
      practice,
      domainName: domain?.name ?? practice.domainId,
      familyId: domain?.familyId ?? "",
      emoji: domain?.emoji ?? "",
      name,
      domainText,
      extra,
      haystack: `${name} ${domainText} ${extra} ${practice.level}`,
    };
  });
  return searchIndex;
}

export function clearPracticeSearchIndex(): void {
  searchIndex = null;
}

export function searchPractices(
  query: string,
  filters: PracticeSearchFilters = {},
  limit = 30,
  offset = 0,
): PracticeSearchResult {
  const normalizedQuery = query.trim().toLowerCase();
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const indexed = buildSearchIndex();

  const matches: { item: IndexedPractice; score: number }[] = [];

  for (const item of indexed) {
    if (filters.familyId && item.familyId !== filters.familyId) continue;
    if (filters.level && item.practice.level !== filters.level) continue;
    if (filters.practiceType && item.practice.practiceType !== filters.practiceType) continue;
    if (filters.maxMinutes) {
      const minutes = Math.round(item.practice.durationSec / 60);
      if (minutes > filters.maxMinutes) continue;
    }
    if (tokens.length > 0 && !tokens.every((token) => item.haystack.includes(token))) continue;

    let score = 1;
    if (tokens.length > 0) {
      score = 0;
      if (item.name.includes(normalizedQuery)) score += 10;
      if (item.name.startsWith(normalizedQuery)) score += 4;
      for (const token of tokens) {
        if (item.name.includes(token)) score += 5;
        if (item.domainText.includes(token)) score += 3;
        if (item.extra.includes(token)) score += 1;
      }
    }
    matches.push({ item, score });
  }

  matches.sort(
    (a, b) => b.score - a.score || a.item.practice.id.localeCompare(b.item.practice.id),
  );

  return {
    total: matches.length,
    hits: matches.slice(offset, offset + limit).map(({ item, score }) => ({
      practice: item.practice,
      domainName: item.domainName,
      emoji: item.emoji,
      familyId: item.familyId,
      score,
    })),
  };
}
