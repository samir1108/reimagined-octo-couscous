/**
 * biasAudit.ts — quick, deterministic balance check for knowledge categories
 * and language coverage (F23). Not a research instrument: it answers "is one
 * source dominating the corpus while another is absent?", visibly.
 */

export const BIAS_CATEGORIES = ["tradition", "psychology", "product", "user_outcome", "lineage"] as const;

export interface CategoryBalance {
  total: number;
  shares: Record<string, number>;
  dominant: string | null;
  dominantShare: number;
  missing: string[];
  balanced: boolean;
}

const round3 = (v: number) => Math.round(v * 1000) / 1000;

export function auditCategoryBalance(
  counts: Partial<Record<string, number>>,
  opts: { maxShare?: number } = {},
): CategoryBalance {
  const maxShare = opts.maxShare ?? 0.75;
  const entries = Object.entries(counts).filter(([, n]) => Number.isFinite(n) && n > 0) as Array<[string, number]>;
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  if (total === 0) {
    return { total: 0, shares: {}, dominant: null, dominantShare: 0, missing: [...BIAS_CATEGORIES], balanced: false };
  }
  const shares: Record<string, number> = {};
  for (const [key, n] of entries) shares[key] = round3(n / total);
  const [dominant, domCount] = entries.reduce((best, cur) => (cur[1] > best[1] ? cur : best));
  const dominantShare = round3(domCount / total);
  const missing = BIAS_CATEGORIES.filter((c) => !(counts[c] && (counts[c] as number) > 0));
  return {
    total,
    shares,
    dominant,
    dominantShare,
    missing,
    balanced: dominantShare <= maxShare && missing.length === 0,
  };
}

export interface LanguageBalance {
  total: number;
  shares: Record<string, number>;
  dominant: string | null;
  dominantShare: number;
  balanced: boolean;
}

/** Simple language-share check (dominance > 85% is flagged). */
export function auditLanguageBalance(
  counts: Partial<Record<string, number>>,
  opts: { maxShare?: number } = {},
): LanguageBalance {
  const maxShare = opts.maxShare ?? 0.85;
  const entries = Object.entries(counts).filter(([, n]) => Number.isFinite(n) && n > 0) as Array<[string, number]>;
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  if (total === 0) return { total: 0, shares: {}, dominant: null, dominantShare: 0, balanced: true };
  const shares: Record<string, number> = {};
  for (const [key, n] of entries) shares[key] = round3(n / total);
  const [dominant, domCount] = entries.reduce((best, cur) => (cur[1] > best[1] ? cur : best));
  const dominantShare = round3(domCount / total);
  return { total, shares, dominant, dominantShare, balanced: dominantShare <= maxShare };
}
