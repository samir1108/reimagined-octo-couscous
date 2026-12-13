/**
 * lifePatterns.ts — the gap between what a reader says matters and what they do.
 *
 * A reader can name ten life domains as important and practise exactly one. The
 * app knows both facts and, today, shows neither difference — so the most
 * useful thing it could tell someone ("you say this matters and never touch it")
 * is the one thing it stays silent about.
 *
 * The module is careful not to moralise. Avoidance is reported as a gap between
 * two things the reader themselves stated, with no accusation and a way out.
 * What someone does with it is theirs.
 */

export interface AvoidanceReading {
  domain: string;
  /** How many times the reader named this as important. */
  named: number;
  /** How many sittings actually touched it. */
  practised: number;
  /** True when it is named but essentially unpractised. */
  avoided: boolean;
  note: string;
}

/**
 * Compare what a reader named against what they practised.
 *
 * "Avoided" is deliberately narrow: a domain named at least twice and practised
 * at most once. A single mention is not a commitment, and a domain practised
 * once is at least begun.
 */
export function detectAvoidance(
  namedDomains: string[],
  practisedCounts: Record<string, number>,
): AvoidanceReading[] {
  const named = new Map<string, number>();
  for (const domain of namedDomains) {
    const key = domain.trim().toLowerCase();
    if (key) named.set(key, (named.get(key) ?? 0) + 1);
  }
  const out: AvoidanceReading[] = [];
  for (const [domain, count] of named) {
    const practised = practisedCounts[domain] ?? 0;
    const avoided = count >= 2 && practised <= 1;
    out.push({
      domain,
      named: count,
      practised,
      avoided,
      note: avoided
        ? `You have named ${domain} as important ${count} times and practised it ${practised === 0 ? "not once" : "once"}.`
        : `You have named ${domain} ${count} times and practised it ${practised} times.`,
    });
  }
  return out.sort((a, b) => Number(b.avoided) - Number(a.avoided) || b.named - a.named);
}

export interface TriggerReading {
  context: string;
  response: string;
  /** How many times the context preceded the response. */
  support: number;
  confidence: number;
  note: string;
}

/**
 * Find contexts that keep preceding a response.
 *
 * This is not causal. A trigger is a context that *reliably comes before* a
 * response in the reader's own history, which is the strongest claim the data
 * can support and the only one the copy is allowed to make.
 */
export function detectTriggers(
  events: Array<{ context: string; response: string }>,
  minSupport = 2,
): TriggerReading[] {
  const counts = new Map<string, number>();
  const totalsByContext = new Map<string, number>();
  for (const event of events) {
    if (!event.context || !event.response) continue;
    totalsByContext.set(event.context, (totalsByContext.get(event.context) ?? 0) + 1);
    const key = `${event.context}\u0000${event.response}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const out: TriggerReading[] = [];
  for (const [key, support] of counts) {
    if (support < minSupport) continue;
    const [context, response] = key.split("\u0000");
    const total = totalsByContext.get(context) ?? support;
    const confidence = Math.round((support / total) * 100) / 100;
    out.push({
      context,
      response,
      support,
      confidence,
      note: `${context} came before ${response} ${support} times. A pattern to notice, not a cause.`,
    });
  }
  return out.sort((a, b) => b.confidence - a.confidence);
}

export interface PurposeAlignment {
  /** Sittings that touched at least one stated goal's domain. */
  aligned: number;
  /** Sittings total. */
  total: number;
  /** aligned / total, 0–1. */
  ratio: number;
  note: string;
}

/**
 * Whether the reader's practice is going where they said they wanted it to.
 *
 * A stated goal is matched to a sitting by whether the sitting touched any of
 * the domains the goal names. It is a rough alignment, and the note says so
 * rather than implying a precise measure of living in accordance with values.
 */
export function purposeAlignment(
  goalDomains: string[],
  sittings: Array<{ domains: string[] }>,
): PurposeAlignment {
  const wanted = new Set(goalDomains.map((domain) => domain.trim().toLowerCase()).filter(Boolean));
  if (sittings.length === 0) {
    return { aligned: 0, total: 0, ratio: 0, note: "No sittings yet to compare against what you said matters." };
  }
  const aligned = sittings.filter((sitting) =>
    sitting.domains.some((domain) => wanted.has(domain.trim().toLowerCase())),
  ).length;
  const ratio = Math.round((aligned / sittings.length) * 100) / 100;
  const note =
    ratio >= 0.6
      ? `Most of your practice (${Math.round(ratio * 100)}%) is going where you said you wanted it.`
      : `Only ${Math.round(ratio * 100)}% of your practice is in the areas you named as important.`;
  return { aligned, total: sittings.length, ratio, note };
}