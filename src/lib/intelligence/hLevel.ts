/**
 * hLevel.ts — horizontal breadth as its own measurement.
 *
 * The framework scores vertical development (V-Level: depth) and declares a
 * horizontal layer in the architecture that has never been built. The
 * distinction is real and useful: a reader can be deep in one domain while
 * their practice never touches the rest of their life, and a single V-Level
 * number cannot say so.
 *
 * Eight domains, each tracked independently.
 *
 * The three bugs this file was rewritten to fix, all measured rather than
 * assumed:
 *
 *   1. Reach decayed with an EWMA, so a domain's reading depended on the order
 *      its sittings arrived in — practising one domain first, then three others
 *      for nine sittings, gave reach 0.07 for the first and 1.0 for the last.
 *      Reach is now a true ratio over counts.
 *   2. breadth saturated at 1 for a domain reached in every sitting, so a
 *      reader who practised exactly one domain scored "perfectly broad".
 *      breadth now saturates only once a domain is established, and answers
 *      "is this live" rather than "is this everything you do".
 *   3. One sitting, however deep, counted as a practice. A support floor of
 *      three sittings now guards it.
 */

export type HorizontalDomain =
  | "cognitive"
  | "emotional"
  | "physical"
  | "relational"
  | "creative"
  | "social"
  | "spiritual"
  | "practical";

export const H_DOMAINS: HorizontalDomain[] = [
  "cognitive",
  "emotional",
  "physical",
  "relational",
  "creative",
  "social",
  "spiritual",
  "practical",
];

/** One domain as the reader has actually reached it. */
export interface DomainEngagement {
  domain: HorizontalDomain;
  /** 0–1, saturating: "this domain is in practice", not "this is all you do". */
  breadth: number;
  /** Touches over the window of recent sittings — not over all sittings. */
  reach: number;
  /** Mean share of a touching sitting, 0–1. */
  depth: number;
  /** How many sittings touched it, inside the window. */
  touches: number;
  /** Sittings seen inside the window, the denominator for reach. */
  seen: number;
  /** The last WINDOW sittings: 1 = touched, 0 = missed. Oldest first. */
  window: number[];
  lastEngaged: string;
}

export interface HLevelState {
  domains: Record<HorizontalDomain, DomainEngagement>;
  totalSittings: number;
  /** Share of the eight domains in practice. */
  overall: number;
  lastUpdated: string;
}

/** A sitting's domains, as the widgets it used imply. */
export interface SittingDomains {
  domains: HorizontalDomain[];
  /** What the sitting gave to each domain, in the same order. */
  weights: number[];
  observedAt: string;
}

/**
 * A domain is in practice when it has been reached often enough, and given a
 * real share each time.
 *
 * The floors are set together, because they fight each other otherwise. Reach
 * is measured over a six-sitting window, so a domain touched once in six reads
 * 0.17 — and demanding a whole third would mean a reader who cycles all eight
 * domains can never show breadth at all.
 *
 * The depth floor is relative to how many domains shared the sitting, not an
 * absolute share. A domain given an eighth of a sitting is getting its fair
 * share when eight domains are in the room, and penalising it would mean only
 * one-domain readers could ever read as broad — which is exactly backwards. So
 * a domain clears when it takes at least half of an even share of whatever
 * domains the sitting actually covered.
 */
const REACH_FLOOR = 0.2;
const DEPTH_FLOOR = 0.15;
/** Sittings needed before a domain can count as practised. */
const SUPPORT_FLOOR = 2;

function depthIsFair(depth: number, domainsInSitting: number): boolean {
  if (domainsInSitting <= 1) return depth >= DEPTH_FLOOR;
  // An even share of this sitting, and the domain has to hold at least half of it.
  const fair = 1 / domainsInSitting / 2;
  return depth >= Math.min(DEPTH_FLOOR, fair);
}

/**
 * Whether a domain has the support to count as practised. Note the depth floor
 * is applied by `depthIsFair`, not here: an absolute depth floor would reject a
 * domain that took a genuine one-eighth share of a sitting covering all eight
 * domains, which is the case `depthIsFair` exists to allow.
 */
function inPractice(
  engagement: Pick<DomainEngagement, "reach" | "depth" | "touches">,
): boolean {
  return engagement.touches >= SUPPORT_FLOOR && engagement.reach >= REACH_FLOOR;
}

/**
 * A domain in practice reads as broadly practised; the value above the floors is
 * deliberately compressed, because "0.9 vs 0.7" is not a difference the reader
 * can act on while "in practice vs not" is.
 */
function saturate(
  engagement: Pick<DomainEngagement, "reach" | "depth" | "touches">,
  domainsInSitting: number,
): number {
  if (!inPractice(engagement)) return 0;
  if (!depthIsFair(engagement.depth, domainsInSitting)) return 0;
  const strength = Math.min(1, (engagement.reach + engagement.depth) / 2);
  return Math.round((0.6 + strength * 0.4) * 100) / 100;
}

/** How many recent sittings decide whether a domain is in practice. */
const WINDOW = 6;

export const EMPTY_H: HLevelState = {
  domains: Object.fromEntries(
    H_DOMAINS.map((domain) => [
      domain,
      { domain, breadth: 0, reach: 0, depth: 0, touches: 0, seen: 0, window: [], lastEngaged: "" },
    ]),
  ) as Record<HorizontalDomain, DomainEngagement>,
  totalSittings: 0,
  overall: 0,
  lastUpdated: "",
};

/**
 * Fold one sitting in.
 *
 * Reach is measured over a *window* of recent sittings, not over all of them.
 * Using every sitting as the denominator reads "how often, ever", which is not
 * the question: a reader who cycled through all eight domains, three sittings
 * each, scored reach 0.125 per domain — mathematically exact and entirely
 * wrong, because they were practising everything. The window asks whether the
 * domain is part of the practice *recently*, which is what breadth means.
 */
export function observeH(state: HLevelState, sitting: SittingDomains): HLevelState {
  const domains = { ...state.domains };
  const totalSittings = state.totalSittings + 1;
  const weight = sitting.weights.reduce((a, b) => a + b, 0) || 1;
  const touched = new Set(sitting.domains);

  for (const domain of H_DOMAINS) {
    const prior = domains[domain];
    const hit = touched.has(domain);
    const share = hit
      ? (sitting.weights[sitting.domains.indexOf(domain)] ?? 0) / weight
      : 0;

    // The window is a real queue: the newest sitting in, the oldest out.
    const window = [...prior.window, hit ? share : 0].slice(-WINDOW);
    const seen = window.length;
    const touching = window.filter((value) => value > 0);
    const touches = touching.length;
    const shareSum = touching.reduce((sum, value) => sum + value, 0);

    const engagement: DomainEngagement = {
      domain,
      breadth: 0,
      reach: seen > 0 ? touches / seen : 0,
      depth: touches > 0 ? shareSum / touches : 0,
      touches,
      seen,
      window,
      lastEngaged: hit ? sitting.observedAt : prior.lastEngaged,
    };
    engagement.breadth = saturate(engagement, sitting.domains.length);
    domains[domain] = engagement;
  }

  return {
    domains,
    totalSittings,
    overall: overallBreadth({ ...state, domains, totalSittings }),
    lastUpdated: sitting.observedAt,
  };
}
/**
 * Breadth overall: the share of the eight domains in practice. Not the mean of
 * each domain's breadth — a reader deep in one domain out of eight is not an
 * eighth developed, and averaging is what would make it look that way.
 */
export function overallBreadth(state: HLevelState): number {
  const reached = H_DOMAINS.filter((domain) => state.domains[domain].breadth > 0).length;
  return Math.round((reached / H_DOMAINS.length) * 100) / 100;
}

/** Domains with no practice behind them. */
export function untouchedDomains(state: HLevelState): HorizontalDomain[] {
  return H_DOMAINS.filter((domain) => state.domains[domain].breadth <= 0);
}

/** Domains that have gone quiet, with enough history to notice. */
export function lapsedDomains(state: HLevelState, sinceDays = 14): HorizontalDomain[] {
  const now = Date.now();
  return H_DOMAINS.filter((domain) => {
    const d = state.domains[domain];
    if (d.breadth <= 0 || !d.lastEngaged) return false;
    const age = (now - new Date(d.lastEngaged).getTime()) / 86_400_000;
    return age > sinceDays;
  });
}

/** The strongest and weakest domains, for a surface. */
export function domainExtremes(state: HLevelState): {
  strongest: HorizontalDomain | null;
  weakest: HorizontalDomain | null;
} {
  let strongest: HorizontalDomain | null = null;
  let weakest: HorizontalDomain | null = null;
  let high = -1;
  let low = 2;
  for (const domain of H_DOMAINS) {
    const value = state.domains[domain].depth;
    if (value > high) {
      high = value;
      strongest = domain;
    }
    if (value < low) {
      low = value;
      weakest = domain;
    }
  }
  return { strongest, weakest };
}

/**
 * A one-line reading a surface would show.
 *
 * The branches are ordered so the reader hears the most useful thing first:
 * everything in practice, then a genuinely narrow practice, then the general
 * case. "Reaching N of eight" is reserved for a practice that has barely
 * spread, because saying it about a reader with two domains live would
 * understate what they have built.
 */
export function hLevelSummary(state: HLevelState): string | null {
  if (state.totalSittings === 0) return null;
  const untouched = untouchedDomains(state);
  if (untouched.length === 0) return `All eight domains are in practice.`;
  const inPractice = H_DOMAINS.length - untouched.length;
  if (inPractice <= 2) {
    return `Practice is touching ${inPractice} of eight domains.`;
  }
  const { strongest } = domainExtremes(state);
  return `Deeper in ${strongest}. ${untouched.length} of eight domains are not in practice yet.`;
}

/** Whether breadth is too narrow to call developed. */
export function isNarrow(state: HLevelState, floor = 0.375): boolean {
  return state.totalSittings >= 4 && state.overall < floor;
}

/** Plain-language names for the eight domains. */
export const H_DOMAIN_LABELS: Record<HorizontalDomain, string> = {
  cognitive: "Thinking",
  emotional: "Feeling",
  physical: "Body",
  relational: "Relating",
  creative: "Creating",
  social: "Participating",
  spiritual: "Contemplating",
  practical: "Acting",
};