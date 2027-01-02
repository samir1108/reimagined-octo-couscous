import type {
  PracticeDifficulty,
  PracticeLevel,
  PracticeSpec,
  PracticeType,
  PracticeWidgetKind,
} from "../types";
import { buildPracticeId } from "../ids";
import { nextLevelOf } from "../levels";
import { getTaxonomyFamily, type PracticeTaxonomyDomain } from "../taxonomy";
import { masterTier, practiceCountForTier } from "./roster";
import { categoryFlavor } from "./categoryFlavor";

const LEVEL_ORDER: readonly PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

const LEVEL_ALLOCATION: Record<number, Record<PracticeLevel, number>> = {
  14: { L0: 3, L1: 3, L2: 2, L3: 2, L4: 2, L5: 2 },
  10: { L0: 2, L1: 2, L2: 2, L3: 2, L4: 1, L5: 1 },
  6: { L0: 1, L1: 1, L2: 1, L3: 1, L4: 1, L5: 1 },
};

const LEVEL_DEFAULTS: Record<
  PracticeLevel,
  { minutes: number; difficulty: PracticeDifficulty; type: PracticeType; widget: PracticeWidgetKind }
> = {
  L0: { minutes: 3, difficulty: 1, type: "guided", widget: "reflection" },
  L1: { minutes: 5, difficulty: 2, type: "reflection", widget: "observation" },
  L2: { minutes: 8, difficulty: 3, type: "guided", widget: "focus" },
  L3: { minutes: 10, difficulty: 3, type: "interactive", widget: "body" },
  L4: { minutes: 12, difficulty: 4, type: "interactive", widget: "reflection" },
  L5: { minutes: 15, difficulty: 5, type: "independent", widget: "reflection" },
};

const NAME_TEMPLATES: Record<PracticeLevel, readonly string[]> = {
  L0: [
    "First taste of {M}'s {k} practice",
    "Meet {M}: {a} basics",
    "{M}'s one-minute {a} start",
  ],
  L1: [
    "Noticing {k} the way {M} taught",
    "A quiet {a} check-in with {M}",
    "Spotting {a} during the day",
  ],
  L2: [
    "Structured {a} practice with {M}",
    "Building {k} daily the {M} way",
    "{M}'s foundational {a} session",
  ],
  L3: [
    "Staying steady in {a} under pressure",
    "Keeping {k} through distraction",
    "Holding {a} in difficult moments",
  ],
  L4: [
    "Living {a} at work and home",
    "Integrating {M}'s {k} into ordinary days",
    "{a} as a daily habit",
  ],
  L5: [
    "Teaching {a} to someone else",
    "Sustaining {k} independently",
    "{a} in your own way",
  ],
};

const METHOD_WIDGET_PATTERNS: readonly [RegExp, PracticeWidgetKind][] = [
  [/(breath|pranayama|breathe|inhale|exhale)/, "breath"],
  [/(body|posture|movement|dance|walk|hatha|asana|skill|craft)/, "movement"],
  [/(sleep|rest|relax|energy|food|health)/, "body"],
  [/(compassion|love|devotion|service|community|relationship|speak|communication)/, "social"],
  [/(study|knowledge|scripture|text|philosophy|wisdom|book|inquiry|reason)/, "knowledge"],
  [/(decision|plan|time|money|work|wealth|purpose|habit|focus)/, "decision"],
  [/(attention|awareness|observe|witness|mind|listening|seeing)/, "observation"],
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function inferWidget(method: string, keywords: string[]): PracticeWidgetKind | null {
  const haystack = `${method} ${keywords.join(" ")}`.toLowerCase();
  for (const [pattern, widget] of METHOD_WIDGET_PATTERNS) {
    if (pattern.test(haystack)) return widget;
  }
  return null;
}

function primaryKeyword(domain: PracticeTaxonomyDomain): string {
  return domain.keywords[0] ?? domain.name.toLowerCase();
}

function methodPhrase(master: PracticeTaxonomyDomain): string {
  const firstClause = master.objective.split(",")[0]?.trim() ?? master.objective.trim();
  const phrase = firstClause.length > 0 ? firstClause : master.objective;
  return phrase.length > 64 ? `${phrase.slice(0, 61).trimEnd()}...` : phrase;
}

function fill(
  template: string,
  master: PracticeTaxonomyDomain,
  keyword: string,
  anchor: string,
): string {
  return template
    .replace(/\{M\}/g, master.name)
    .replace(/\{k\}/g, keyword)
    .replace(/\{a\}/g, anchor);
}

function objectiveFor(level: PracticeLevel, master: PracticeTaxonomyDomain): string {
  const method = methodPhrase(master);
  switch (level) {
    case "L0":
      return `Make a first gentle contact with ${method}, as taught by ${master.name}.`;
    case "L1":
      return `Notice ${method} as it appears in ordinary life, the way ${master.name} pointed to it.`;
    case "L2":
      return `Practise ${method} deliberately and repeatedly, following ${master.name}'s method.`;
    case "L3":
      return `Stay steady with ${method} under difficulty, distraction and pressure.`;
    case "L4":
      return `Bring ${method} into work, relationships and ordinary routines.`;
    case "L5":
      return `Apply ${method} independently and pass it on to another learner.`;
  }
}

function middleSteps(level: PracticeLevel, master: PracticeTaxonomyDomain): [string, string] {
  const method = `\u201C${methodPhrase(master)}\u201D`;
  switch (level) {
    case "L0":
      return [
        `Bring to mind ${master.name} and the heart of the teaching: ${method}.`,
        "Try the simplest possible first step, letting curiosity replace effort.",
      ];
    case "L1":
      return [
        `Go about your day as usual and watch for moments that echo ${master.name}'s teaching.`,
        "Notice when the practice is present and when it is absent — no need to change anything yet.",
      ];
    case "L2":
      return [
        `Begin with ${master.name}'s core instruction: ${method}.`,
        "Repeat it slowly, and when the mind wanders return gently to the method.",
      ];
    case "L3":
      return [
        `Recall a recent moment that tested you and bring ${method} to that memory.`,
        "Notice the first reaction, pause, and choose the steadier response.",
      ];
    case "L4":
      return [
        `Choose one ordinary activity from today and bring ${method} into it deliberately.`,
        "Keep it small, real and repeatable, and notice where it fits your routines.",
      ];
    case "L5":
      return [
        `Return to what you have learnt from ${master.name} and apply ${method} without step-by-step guidance.`,
        "Adapt it to the situation in front of you and notice what now arises naturally.",
      ];
  }
}

function instructionsFor(
  level: PracticeLevel,
  master: PracticeTaxonomyDomain,
  keyword: string,
): string[] {
  const flavor = categoryFlavor(master.familyId);
  const [first, second] = middleSteps(level, master);
  const action = flavor.action
    .replace(/\{method\}/g, `\u201C${methodPhrase(master)}\u201D`)
    .replace(/\{keyword\}/g, keyword);
  return [flavor.open, first, second, action, flavor.close];
}

function progressionFor(level: PracticeLevel, levelTotal: number): PracticeSpec["progression"] {
  const next = nextLevelOf(level);
  const required = Math.max(1, Math.ceil(levelTotal * 0.6));
  return {
    nextLevel: next,
    unlockCondition: next
      ? `Complete at least ${required} ${level} practices with average self-report 6 or higher and one real-life integration.`
      : "Demonstrate independent, consistent application of this practice over time.",
  };
}

export function composeMasterPractices(master: PracticeTaxonomyDomain): PracticeSpec[] {
  const tier = masterTier(master.id);
  const total = practiceCountForTier(tier);
  const allocation = LEVEL_ALLOCATION[total] ?? LEVEL_ALLOCATION[10];

  const family = getTaxonomyFamily(master.familyId);
  const category = family?.name ?? master.familyId;
  const keyword = primaryKeyword(master);
  const flavor = categoryFlavor(master.familyId);
  const widget = flavor.widget ?? inferWidget(master.objective, master.keywords);
  const slug = slugify(master.id);
  const specs: PracticeSpec[] = [];

  for (const level of LEVEL_ORDER) {
    const count = allocation[level];
    const defaults = LEVEL_DEFAULTS[level];
    for (let index = 0; index < count; index += 1) {
      const template = NAME_TEMPLATES[level][index % NAME_TEMPLATES[level].length];
      const name = fill(template, master, keyword, flavor.anchor);
      specs.push({
        id: buildPracticeId(master.id, level, index + 1),
        domainId: master.id,
        level,
        name,
        category,
        difficulty: defaults.difficulty,
        durationSec: Math.round(defaults.minutes * 60),
        practiceType: defaults.type,
        objective: objectiveFor(level, master),
        instructions: instructionsFor(level, master, keyword),
        inputs: ["self_reported_awareness", `${slug}_frequency`, "practice_completion"],
        outputs: [`${slug}_consistency`, slugify(keyword), "practice_completion"],
        progression: progressionFor(level, count),
        widget: widget ?? defaults.widget,
        tags: [
          ...new Set([
            master.familyId,
            level,
            master.id,
            flavor.anchor,
            ...master.keywords.slice(0, 2),
          ]),
        ],
        masterIds: [master.id],
        source: `${master.name} — ${methodPhrase(master)}`,
      });
    }
  }

  return specs;
}
