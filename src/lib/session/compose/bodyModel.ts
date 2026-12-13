/**
 * bodyModel.ts — somatic tracking, from what a reader actually reports.
 *
 * "My shoulders get heavy when I think about work" is the single most concrete
 * thing a reader of this app says, and today it lands as a free-text journal
 * line that nothing reads back. The body dimension is one 0–1 number, so the
 * app cannot say *which* region, *in what context*, or *how reliably* — which
 * is the whole content of the observation.
 *
 * This model extracts a structured observation and keeps two things the
 * flat dimension cannot:
 *
 *   - a region map, with per-region reliability, so the app can say "shoulders,
 *     4 of the last 5 entries"
 *   - a context association, so it can say "at work" rather than "stressed"
 *
 * The reliability term is the honest part. Two mentions of shoulder heaviness
 * is not a pattern; the model says so rather than promoting it.
 */

export type BodyRegion =
  | "head"
  | "jaw"
  | "throat"
  | "chest"
  | "heart"
  | "stomach"
  | "belly"
  | "back"
  | "shoulders"
  | "arms"
  | "hands"
  | "hips"
  | "legs"
  | "feet"
  | "whole_body"
  | "unspecified";

export type Sensation =
  | "heavy"
  | "tight"
  | "tense"
  | "clenched"
  | "aching"
  | "burning"
  | "numb"
  | "tingling"
  | "pressure"
  | "empty"
  | "warm"
  | "cool"
  | "open"
  | "relaxed"
  | "restless"
  | "unspecified";

/** One region as the reader has actually reported it. */
export interface RegionObservation {
  region: BodyRegion;
  sensation: Sensation;
  /** Free text the reader wrote, kept verbatim. */
  quote: string;
  /** When they wrote it. */
  observedAt: string;
  /** True when the reader chose this from the tags rather than typing it. */
  tagged: boolean;
}

/** What the model holds about one region. */
export interface RegionBelief {
  region: BodyRegion;
  /** 0–1, where 1 means the sensation is reliably present. */
  reliability: number;
  observations: number;
  lastSeen: string;
  /** The sensations seen here, most frequent first. */
  sensations: Array<{ sensation: Sensation; count: number }>;
}

/** A context the reader has linked to a region. */
export interface ContextLink {
  context: string;
  region: BodyRegion;
  /** How often that pairing has appeared. */
  support: number;
  confidence: number;
}

export interface BodyState {
  regions: Record<string, RegionBelief>;
  links: ContextLink[];
  observations: number;
  /** How much the reader reports knowing their body at all. */
  awareness: number;
  lastUpdated: string;
}

export const EMPTY_BODY: BodyState = {
  regions: {},
  links: [],
  observations: 0,
  awareness: 0.5,
  lastUpdated: "",
};

/** Region words, longest first so "whole body" wins over "body". */
const REGION_WORDS: Array<[BodyRegion, string[]]> = [
  ["whole_body", ["whole body", "entire body", "all of me", "everywhere"]],
  ["head", ["head", "skull", "temples", "forehead"]],
  ["jaw", ["jaw", "teeth", "mouth"]],
  ["throat", ["throat", "neck"]],
  ["chest", ["chest", "ribs", "sternum"]],
  ["heart", ["heart", "chest centre", "heart centre"]],
  ["stomach", ["stomach", "pit of my stomach", "nausea"]],
  ["belly", ["belly", "abdomen", "gut", "solar plexus", "core"]],
  ["back", ["back", "spine", "lower back", "upper back"]],
  ["shoulders", ["shoulder", "shoulders", "traps"]],
  ["arms", ["arm", "arms", "elbow", "forearm"]],
  ["hands", ["hand", "hands", "fingers", "palm"]],
  ["hips", ["hip", "hips", "pelvis", "pelvic"]],
  ["legs", ["leg", "legs", "thigh", "knee", "calf"]],
  ["feet", ["foot", "feet", "toes", "ankle"]],
];

/** Sensation words. */
const SENSATION_WORDS: Array<[Sensation, string[]]> = [
  ["clenched", ["clench", "clenching", "clenched", "gritting", "bracing"]],
  ["tight", ["tight", "tightness", "constrict", "constriction", "gripping"]],
  ["tense", ["tense", "tension", "tense"]],
  ["heavy", ["heavy", "heaviness", "weight", "weighed", "lead", "sinking"]],
  ["aching", ["ache", "aching", "sore", "pain", "painful", "hurting"]],
  ["burning", ["burn", "burning", "hot", "fire"]],
  ["numb", ["numb", "numbness", "frozen", "can't feel"]],
  ["tingling", ["tingl", "buzzing", "pins and needles", "vibrat"]],
  ["pressure", ["pressure", "pressing", "pushing"]],
  ["empty", ["empty", "hollow", "void"]],
  ["warm", ["warm", "warmth", "hot"]],
  ["cool", ["cool", "cold", "chill"]],
  ["open", ["open", "opening", "expanded", "spacious", "soft"]],
  ["relaxed", ["relaxed", "relaxing", "loose", "ease", "at ease", "calm in the body"]],
  ["restless", ["restless", "jittery", "buzzing", "agitated", "wanting to move"]],
];

/** Negation that flips a sensation. */
const NEGATION = /\b(no|not|isn'?t|is not|aren'?t|no longer|without|rather than|instead)\b/i;

function findWord(words: string[], text: string): string | null {
  let best: string | null = null;
  for (const word of words) {
    const hit = text.includes(word);
    if (!hit) continue;
    if (best === null || word.length > best.length) best = word;
  }
  return best;
}

/** Read a region and sensation out of one sentence. */
export function parseBodyLine(
  text: string,
  observedAt: string,
  tagged = false,
): RegionObservation {
  const line = ` ${String(text ?? "").toLowerCase()} `;
  const negated = NEGATION.test(line);

  let region: BodyRegion = "unspecified";
  for (const [id, words] of REGION_WORDS) {
    if (findWord(words, line)) { region = id; break; }
  }

  let sensation: Sensation = "unspecified";
  for (const [id, words] of SENSATION_WORDS) {
    if (findWord(words, line)) { sensation = negated && id !== "open" ? "relaxed" : id; break; }
  }

  return { region, sensation, quote: String(text ?? "").trim(), observedAt, tagged };
}

/** A named context, from the words around the observation. */
export function contextForLine(text: string): string | null {
  const line = ` ${String(text ?? "").toLowerCase()} `;
  if (/\bwork|boss|meeting|deadline|email|job|office/.test(line)) return "work";
  if (/\bsleep|bed|night|morning|tired/.test(line)) return "sleep";
  if (/\bargument|conflict|fight|argument|said to me|conversation/.test(line)) return "conflict";
  if (/\bmoney|rent|bill|debt|expense/.test(line)) return "money";
  if (/\bfamily|mother|father|parent|sibling|partner/.test(line)) return "family";
  if (/\bpubli|speaking|presenting|being watched|judged/.test(line)) return "being_watched";
  if (/\btraffic|commute|late|rushed/.test(line)) return "rushed";
  return null;
}

/**
 * Fold one observation in.
 *
 * Reliability rises with support and falls with absence, so a region that stops
 * being reported slowly returns to unknown rather than staying flagged — which
 * is what a static "tension map" would wrongly do.
 */
export function observeBody(state: BodyState, observation: RegionObservation): BodyState {
  if (observation.region === "unspecified") return state;

  const key = observation.region;
  const prior = state.regions[key];
  const load = observation.sensation === "unspecified" || observation.sensation === "relaxed" || observation.sensation === "open" ? 0 : 1;

  let reliability: number;
  if (!prior) {
    reliability = load * 0.35;
  } else {
    // Weighted toward the newest reading, with a slow decay so a single good
    // entry does not erase a history.
    const decay = 1 / (1 + prior.observations * 0.25);
    reliability = clamp01(prior.reliability * (1 - decay) + load * decay);
  }

  const sensations = [...(prior?.sensations ?? [])];
  if (observation.sensation !== "unspecified") {
    const existing = sensations.find((s) => s.sensation === observation.sensation);
    if (existing) existing.count += 1;
    else sensations.push({ sensation: observation.sensation, count: 1 });
    sensations.sort((a, b) => b.count - a.count);
  }

  const regions = { ...state.regions, [key]: { region: key, reliability, observations: (prior?.observations ?? 0) + 1, lastSeen: observation.observedAt, sensations: sensations.slice(0, 3) } };

  const links = [...state.links];
  const context = contextForLine(observation.quote);
  if (context) {
    const existing = links.find((l) => l.context === context && l.region === observation.region);
    if (!existing) links.push({ context, region: observation.region, support: 1, confidence: 0.2 });
    else {
      existing.support += 1;
      existing.confidence = clamp01(0.2 + existing.support * 0.15);
    }
  }

  // Awareness tracks how much the reader notices their own body at all, so it
  // moves toward more noticing on every report. A reader who picked a tag from
  // the list has engaged deliberately, so it moves a little further.
  const notice = observation.tagged ? 0.22 : 0.15;
  const awareness = clamp01(state.awareness * 0.7 + notice);

  return { regions, links, observations: state.observations + 1, awareness, lastUpdated: observation.observedAt };
}

/** Regions with enough support to be worth naming. */
export function reliableRegions(state: BodyState, minimum = 3): RegionBelief[] {
  return Object.values(state.regions)
    .filter((belief) => belief.observations >= minimum)
    .sort((a, b) => b.reliability - a.reliability);
}

/** Context links that have cleared the evidence floor. */
export function reliableLinks(state: BodyState, minimum = 2): ContextLink[] {
  return state.links
    .filter((link) => link.support >= minimum)
    .sort((a, b) => b.confidence - a.confidence);
}

/**
 * The one-sentence reading a surface would show.
 *
 * A context link needs two sightings before it is voiced. One honest
 * association is not a pattern — "shoulders at work" from a single sentence is
 * a guess dressed as a reading, and a reader who sees it once will believe it.
 */
export function bodySummary(state: BodyState): string | null {
  const regions = reliableRegions(state);
  if (regions.length === 0) return null;
  const top = regions[0];
  const sensation = top.sensations[0]?.sensation ?? "unspecified";
  const link = reliableLinks(state, 2).find((l) => l.region === top.region);
  const base = `${label(top.region)} reads ${sensation === "unspecified" ? "active" : sensation}`;
  if (!link) return `${base}, seen ${top.observations} times.`;
  return `${base}, ${top.observations} of the last entries, usually around ${label(link.context)}.`;
}

function label(value: string): string {
  return value.replace(/_/g, " ");
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/** Support needed before a region or a link is named to the reader. */
export const MIN_REGION_OBSERVATIONS = 3;