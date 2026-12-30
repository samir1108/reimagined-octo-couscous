import type {
  PracticeDifficulty,
  PracticeLevel,
  PracticeSpec,
  PracticeType,
  PracticeWidgetKind,
} from "./types";
import { buildPracticeId } from "./ids";
import { nextLevelOf } from "./levels";
import {
  TAXONOMY_DOMAINS,
  getTaxonomyFamily,
  type PracticeTaxonomyDomain,
} from "./taxonomy";

const LEVEL_ORDER: readonly PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

const LEVEL_DEFAULTS: Record<
  PracticeLevel,
  { minutes: number; difficulty: PracticeDifficulty; type: PracticeType }
> = {
  L0: { minutes: 2, difficulty: 1, type: "guided" },
  L1: { minutes: 3, difficulty: 2, type: "reflection" },
  L2: { minutes: 5, difficulty: 3, type: "guided" },
  L3: { minutes: 8, difficulty: 3, type: "interactive" },
  L4: { minutes: 12, difficulty: 4, type: "interactive" },
  L5: { minutes: 15, difficulty: 5, type: "independent" },
};

const LEVEL_TEMPLATES: Record<PracticeLevel, readonly string[]> = {
  L0: [
    "Discover {cap}",
    "First Contact with {cap}",
    "{cap}: The Basics",
    "One Simple Step into {cap}",
    "Meet {cap} in {form}",
    "What Is {cap}?",
    "{cap} Starter Practice",
    "A Gentle Introduction to {cap}",
    "Try {cap} Today",
    "Beginning {cap}",
  ],
  L1: [
    "Notice {cap} in {form}",
    "Spot {cap} During Your Day",
    "{cap} Awareness in {form}",
    "Watch for {cap}",
    "Where {cap} Appears",
    "Catching {cap} Early",
    "{cap}: A Quiet Check-In",
    "Sense {cap} in Ordinary Moments",
    "Tracking {cap}",
    "Awareness of {cap}",
  ],
  L2: [
    "Practise {cap} with {form}",
    "Build {cap} Daily",
    "{cap} Training in {form}",
    "Deliberate {cap}",
    "A Structured {cap} Session",
    "Strengthen {cap}",
    "{cap} in Focus",
    "Repeat and Refine {cap}",
    "Foundation Practice for {cap}",
    "Growing {cap}",
  ],
  L3: [
    "Stay Steady with {cap}",
    "Regulate {cap} Under {form}",
    "{cap} in Difficult Moments",
    "Hold {cap} Under Pressure",
    "Recover and Sustain {cap}",
    "Stabilising {cap}",
    "{cap} Through Distraction",
    "Keep {cap} Steady",
    "Control and Balance {cap}",
    "{cap} Under Challenge",
  ],
  L4: [
    "Bring {cap} into {form}",
    "Live {cap} in Daily Life",
    "{cap} at Work and Home",
    "Integrating {cap}",
    "Everyday {cap}",
    "Carry {cap} into Relationships",
    "{cap} in Real Situations",
    "Make {cap} a Habit",
    "{cap} Between Sessions",
    "Applied {cap}",
  ],
  L5: [
    "Teach {cap} to Another",
    "Sustain {cap} Independently",
    "{cap} Mastery Review",
    "Live {cap} Consistently",
    "Mentor {cap}",
    "{cap} Without Guidance",
    "Deepen Your {cap}",
    "{cap} in Your Own Way",
    "Independent {cap} Practice",
    "Carry {cap} Forward",
  ],
};

const FORMS: readonly string[] = [
  "a quiet check-in",
  "a walking practice",
  "a timed sitting",
  "a written reflection",
  "a daily observation",
  "a conversation",
  "a breath-led practice",
  "a short review",
  "an evening reflection",
  "a morning practice",
  "a body scan",
  "a decision point",
];

export interface PracticeSeed {
  name: string;
  objective?: string;
  instructions?: string[];
  type?: PracticeType;
  minutes?: number;
  widget?: PracticeWidgetKind;
}

export interface ComposeDomainOptions {
  practicesPerLevel?: number;
  seeds?: Partial<Record<PracticeLevel, PracticeSeed[]>>;
}

function lowerFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function toSnake(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function renderTemplate(template: string, capability: string, form: string): string {
  return template.replace(/\{cap\}/g, capability).replace(/\{form\}/g, form);
}

function inferWidget(domain: PracticeTaxonomyDomain): PracticeWidgetKind {
  const haystack = `${domain.id} ${domain.name} ${domain.keywords.join(" ")}`.toLowerCase();
  if (/(pranayama|breath|breathe)/.test(haystack)) return "breath";
  if (/(focus|dharana|concentration|attention)/.test(haystack)) return "focus";
  if (/(decision|choice|planning|time|finance|budget|risk|productivity|habit|work|career|entrepreneur|money)/.test(haystack)) {
    return "decision";
  }
  if (/(walking|dance|movement|mobility|strength|flexibility|posture|hatha|exercise|play|yoga)/.test(haystack)) {
    return "movement";
  }
  if (/(body|somatic|interoception|sleep|nutrition|energy|relaxation|grounding|health)/.test(haystack)) {
    return "body";
  }
  if (/(observation|witness|awareness|sensory|sense|listening|sound|light|silence|mindfulness)/.test(haystack)) {
    return "observation";
  }
  if (/(relationship|social|communication|empathy|trust|boundar|conflict|leadership|collaboration|compassion|generosity|seva|service|forgiveness)/.test(haystack)) {
    return "social";
  }
  if (/(study|learning|memory|knowledge|neuroscience|philosoph|vedanta|sankhya|buddhist|stoic|jnana|svadhyaya|read|education)/.test(haystack)) {
    return "knowledge";
  }
  return "reflection";
}

function buildObjective(level: PracticeLevel, capability: string): string {
  const cap = lowerFirst(capability);
  switch (level) {
    case "L0":
      return `Discover ${cap} and make a first gentle contact with it.`;
    case "L1":
      return `Notice ${cap} as it appears in ordinary experience.`;
    case "L2":
      return `Develop ${cap} through deliberate, repeated practice.`;
    case "L3":
      return `Regulate and sustain ${cap} under difficulty or distraction.`;
    case "L4":
      return `Integrate ${cap} into daily life, work and relationships.`;
    case "L5":
      return `Apply ${cap} independently and consistently over time.`;
  }
}

function buildInstructions(
  level: PracticeLevel,
  domain: PracticeTaxonomyDomain,
  capability: string,
): string[] {
  const cap = lowerFirst(capability);
  switch (level) {
    case "L0":
      return [
        "Sit or stand comfortably and take one slow breath.",
        `Bring curiosity to ${cap}. There is nothing to prove.`,
        `Try one simple first step inside ${domain.name}.`,
        "If it feels unclear, stay with the uncertainty without judging it.",
        "Write one line about what you discovered.",
      ];
    case "L1":
      return [
        "Pause for a few moments and settle your attention.",
        `Watch for ${cap} in what you are doing right now.`,
        `Notice when ${cap} is present and when it is absent.`,
        "No need to change anything - only notice.",
        "Note one example you observed today.",
      ];
    case "L2":
      return [
        "Set aside a quiet moment for this practice.",
        `Choose one small action that develops ${cap}.`,
        "Do it deliberately, with full attention.",
        "When attention wanders, return gently to the action.",
        "Finish by noting what made it easier or harder.",
      ];
    case "L3":
      return [
        "Recall a situation that tested you recently.",
        `Stay with ${cap} as you bring that situation to mind.`,
        "Notice the first reaction, then choose a steadier response.",
        "If you lose it, pause and return without self-criticism.",
        "Record how you recovered and what helped.",
      ];
    case "L4":
      return [
        "Choose one ordinary activity from today.",
        `Bring ${cap} into that activity on purpose.`,
        "Let the practice be small, real and repeatable.",
        "Notice where it fits naturally in your routines.",
        "Write down when and where you will repeat it.",
      ];
    case "L5":
      return [
        "Return to what you have learnt about this practice.",
        `Apply ${cap} without step-by-step guidance.`,
        "Adapt the practice to the situation in front of you.",
        "Notice what you now do naturally.",
        "Write one line you could share with someone learning this.",
      ];
  }
}

function buildInputs(domain: PracticeTaxonomyDomain): string[] {
  const slug = domain.id.replace(/-/g, "_");
  return ["self_reported_awareness", `${slug}_frequency`, "practice_completion"];
}

function buildOutputs(domain: PracticeTaxonomyDomain, capability: string): string[] {
  const slug = domain.id.replace(/-/g, "_");
  return [`${slug}_consistency`, toSnake(capability), "practice_completion"];
}

function buildProgression(level: PracticeLevel): PracticeSpec["progression"] {
  const next = nextLevelOf(level);
  return {
    nextLevel: next,
    unlockCondition: next
      ? `Complete at least 6 practices at ${level} with average self-report 6 or higher and one real-life integration.`
      : "Demonstrate independent, consistent application of this practice over time.",
  };
}

interface Candidate {
  title: string;
  capability: string;
}

function generateCandidate(
  domain: PracticeTaxonomyDomain,
  level: PracticeLevel,
  attempt: number,
): Candidate {
  const templates = LEVEL_TEMPLATES[level];
  const template = templates[attempt % templates.length];
  const capabilities = domain.capabilities.length > 0 ? domain.capabilities : [domain.name];
  const capability = capabilities[attempt % capabilities.length];
  const form = FORMS[(attempt + Math.floor(attempt / templates.length)) % FORMS.length];
  return { title: renderTemplate(template, capability, form), capability };
}

function capabilityFor(domain: PracticeTaxonomyDomain, index: number): string {
  const capabilities = domain.capabilities.length > 0 ? domain.capabilities : [domain.name];
  return capabilities[(index - 1) % capabilities.length];
}

export function composeDomainPractices(
  domain: PracticeTaxonomyDomain,
  options: ComposeDomainOptions = {},
): PracticeSpec[] {
  const requested = Math.floor(options.practicesPerLevel ?? 10);
  const count = Math.min(20, Math.max(1, requested));
  const family = getTaxonomyFamily(domain.familyId);
  const category = family?.name ?? domain.familyId;
  const defaultWidget = inferWidget(domain);
  const specs: PracticeSpec[] = [];

  for (const level of LEVEL_ORDER) {
    const perLevel: PracticeSpec[] = [];
    const seenTitles = new Set<string>();
    const defaults = LEVEL_DEFAULTS[level];

    const push = (
      draft: {
        name: string;
        objective?: string;
        instructions?: string[];
        type?: PracticeType;
        minutes?: number;
        widget?: PracticeWidgetKind;
      },
      capability: string,
    ): boolean => {
      const name = draft.name.trim();
      const key = name.toLowerCase();
      if (!name || seenTitles.has(key)) return false;
      seenTitles.add(key);
      const index = perLevel.length + 1;
      perLevel.push({
        id: buildPracticeId(domain.id, level, index),
        domainId: domain.id,
        level,
        name,
        category,
        difficulty: defaults.difficulty,
        durationSec: Math.round((draft.minutes ?? defaults.minutes) * 60),
        practiceType: draft.type ?? defaults.type,
        objective: draft.objective ?? buildObjective(level, capability),
        instructions:
          draft.instructions && draft.instructions.length >= 3
            ? draft.instructions
            : buildInstructions(level, domain, capability),
        inputs: buildInputs(domain),
        outputs: buildOutputs(domain, capability),
        progression: buildProgression(level),
        widget: draft.widget ?? defaultWidget,
        tags: [domain.familyId, level, ...domain.keywords.slice(0, 3)],
      });
      return true;
    };

    for (const seed of options.seeds?.[level] ?? []) {
      if (perLevel.length >= count) break;
      push(seed, capabilityFor(domain, perLevel.length + 1));
    }

    const maxAttempts = Math.max(count * 12, 60);
    for (let attempt = 0; perLevel.length < count && attempt < maxAttempts; attempt += 1) {
      const candidate = generateCandidate(domain, level, attempt);
      push({ name: candidate.title }, candidate.capability);
    }

    if (perLevel.length < count) {
      throw new Error(`Could not compose ${count} unique practices for ${domain.id} ${level}`);
    }

    specs.push(...perLevel);
  }

  return specs;
}

export function composeAllPractices(
  domains: readonly PracticeTaxonomyDomain[] = TAXONOMY_DOMAINS,
  options: ComposeDomainOptions = {},
): PracticeSpec[] {
  return domains.flatMap((domain) => composeDomainPractices(domain, options));
}
