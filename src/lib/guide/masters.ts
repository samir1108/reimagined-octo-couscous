// MASTER LENS — the living lineage layer of Guide V12.
// Every exploration can be held by one master's voice: a lens, never an
// authority. The master is selected deterministically from the user's words,
// the exploration family, their active program and their own choice, so the
// experience stays personal without pretending the AI *is* that person.

import { GURUS, type Guru, type GuruPractice } from "@/lib/guru-data";
import { findGuestById } from "@/lib/guestMasterRoster";
import type { ExplorationFamilyId, GuideContextBundle, ModalitySpec, YogaPath } from "./types";

export type MasterLensSource = "chosen" | "program" | "resonance" | "family";

export interface GuideMasterLens {
  id: string;
  name: string;
  title?: string;
  tradition?: string;
  quote?: string;
  keyTeaching?: string;
  image?: string;
  accentColor?: string;
  voiceStyle?: string;
  field?: string;
  reason: string;
  source: MasterLensSource;
}

export interface GuideProgramContext {
  guruId: string;
  title: string;
  day: number;
  totalDays: number;
  description?: string;
  dailyOverview?: string;
  masterName?: string;
}

export interface GuidePracticeBridge {
  masterId: string;
  masterName: string;
  name: string;
  duration: string;
  description: string;
  steps: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  reason: string;
}

export interface MasterLensInput {
  modality?: ModalitySpec | null;
  family?: ExplorationFamilyId;
  yoga?: YogaPath | null;
  text?: string;
  emotions?: string[];
  ctx?: GuideContextBundle;
  preferredMasterId?: string | null;
  program?: GuideProgramContext | null;
  crisis?: boolean;
}

/** The family's natural voices, strongest first. Every id exists in the real roster. */
const FAMILY_MASTERS: Record<ExplorationFamilyId, string[]> = {
  observation: ["buddha", "patanjali", "ramana"],
  self_inquiry: ["ramana", "nisargadatta", "shankaracharya", "buddha"],
  emotional: ["anandamayi", "rumi", "buddha", "mirabai"],
  shadow: ["buddha", "kabir", "marcus", "laotzu"],
  wisdom: ["krishna", "laotzu", "patanjali", "marcus", "socrates"],
};

const FAMILY_LINE: Record<ExplorationFamilyId, string> = {
  observation: "observation",
  self_inquiry: "self-inquiry",
  emotional: "the emotional landscape",
  shadow: "pattern work",
  wisdom: "contemplative wisdom",
};

const FAMILY_PRACTICE: Record<ExplorationFamilyId, RegExp> = {
  observation: /medit|mindful|vipassana|breath|observ|witness|awareness|scan|asan|dharana/i,
  self_inquiry:
    /who am i|self-inquir|inquiry|silence|self-real|atma|being|abiding|presence|surrender|natural/i,
  emotional: /heart|love|compassion|metta|bhakti|devotion|forgive|joy|bliss|mother/i,
  shadow: /truth|direct|natural|surrender|work|action|observe|shadow|honest|reflection/i,
  wisdom: /contemplat|gita|sutra|kural|wisdom|philosoph|reflect|study|verse|doha/i,
};

function normalize(text: string): string {
  return ` ${text.toLowerCase().replace(/[\u2019']/g, "'").replace(/\s+/g, " ")} `;
}

function guruById(id: string): Guru | undefined {
  return GURUS.find((g) => g.id === id);
}

function guestVoice(id: string): { voiceStyle?: string; field?: string } {
  const guest = findGuestById(id);
  if (!guest) return {};
  return { voiceStyle: guest.voiceStyle, field: guest.field };
}

function buildLens(guru: Guru, source: MasterLensSource, reason: string): GuideMasterLens {
  const voice = guestVoice(guru.id);
  return {
    id: guru.id,
    name: guru.name,
    title: guru.title,
    tradition: guru.path || guru.category,
    quote: guru.quote,
    keyTeaching: guru.keyTeaching,
    image: guru.image,
    accentColor: guru.accentColor,
    voiceStyle: voice.voiceStyle,
    field: voice.field,
    reason,
    source,
  };
}

function textScoreForMaster(guru: Guru, text: string, emotions: string[]): number {
  const guest = findGuestById(guru.id);
  const haystack = normalize(text);
  let score = 0;
  if (guest) {
    for (const trigger of guest.triggers) {
      if (haystack.includes(normalize(trigger).trim())) score += 3;
    }
  }
  if (haystack.includes(normalize(guru.name).trim())) score += 8;
  if (guru.name.toLowerCase().split(" ").some((part) => part.length > 4 && haystack.includes(` ${part} `))) {
    score += 4;
  }
  const emotionTerms: Record<string, string[]> = {
    anger: ["buddha", "marcus"],
    fear: ["buddha", "krishna", "marcus"],
    anxiety: ["buddha", "patanjali", "marcus"],
    sadness: ["anandamayi", "rumi", "buddha"],
    loneliness: ["anandamayi", "rumi"],
    shame: ["anandamayi", "kabir", "buddha"],
    guilt: ["milarepa", "buddha"],
    jealousy: ["buddha", "marcus"],
    overwhelm: ["anandamayi", "buddha", "laotzu"],
    confusion: ["krishna", "socrates", "patanjali"],
  };
  for (const emotion of emotions) {
    if (emotionTerms[emotion]?.includes(guru.id)) score += 2;
  }
  return score;
}

/**
 * Pick the master lens for one exploration. Deterministic and explainable.
 * The user's explicit choice always wins; a current program has gentle
 * precedence; otherwise the words they brought decide.
 */
export function selectMasterLens(input: MasterLensInput): GuideMasterLens | null {
  const text = input.text ?? "";
  const emotions = input.emotions ?? [];
  const family = input.family ?? input.modality?.family ?? "observation";
  const crisis = input.crisis ?? false;

  // 1. Crisis: the gentlest mother-figure holds the space.
  if (crisis) {
    const mother = guruById("anandamayi");
    if (mother) {
      return buildLens(mother, "family", "A gentle, motherly voice to steady this moment.");
    }
  }

  // 2. Explicit choice.
  const preferred = input.preferredMasterId ? guruById(input.preferredMasterId) : undefined;
  if (preferred) {
    return buildLens(preferred, "chosen", `You chose ${preferred.name} to hold this exploration.`);
  }

  // 3. Score every real master against the moment.
  const scored = GURUS.map((guru) => {
    let score = 0;
    const defaults = FAMILY_MASTERS[family] ?? [];
    const defaultIndex = defaults.indexOf(guru.id);
    if (defaultIndex >= 0) score += 6 - defaultIndex;

    if (input.yoga && guru.path === input.yoga) score += 2;
    score += textScoreForMaster(guru, text, emotions);

    if (input.program?.guruId === guru.id) {
      score += 5;
    }
    return { guru, score };
  }).sort((a, b) => b.score - a.score || a.guru.name.localeCompare(b.guru.name));

  const winner = scored[0];

  if (input.program?.guruId === winner?.guru.id && winner.score >= 6) {
    return buildLens(
      winner.guru,
      "program",
      `You are walking "${input.program.title}" with ${winner.guru.name} — their voice fits this moment.`,
    );
  }

  if (winner && winner.score >= 7) {
    return buildLens(
      winner.guru,
      "resonance",
      `Your words touched something ${winner.guru.name} speaks to directly.`,
    );
  }

  const fallbackId = FAMILY_MASTERS[family]?.[0] ?? "buddha";
  const fallback = guruById(fallbackId) ?? GURUS[0];
  if (!fallback) return null;
  return buildLens(
    fallback,
    "family",
    `A voice from the ${FAMILY_LINE[family]} tradition — offered as a lens, not an authority.`,
  );
}

function choosePractice(guru: Guru, family: ExplorationFamilyId): GuruPractice | undefined {
  const practices = guru.practices ?? [];
  if (practices.length === 0) return undefined;
  const pattern = FAMILY_PRACTICE[family];
  const scored = practices.map((practice) => {
    const haystack = `${practice.name} ${practice.description} ${(practice.steps ?? []).join(" ")}`;
    let score = 0;
    if (pattern.test(haystack)) score += 3;
    if (practice.difficulty === "beginner") score += 1;
    return { practice, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.practice;
}

/** A concrete practice from the selected master's own lineage. */
export function buildPracticeBridge(
  lens: GuideMasterLens | null,
  family: ExplorationFamilyId,
): GuidePracticeBridge | null {
  if (!lens) return null;
  const guru = guruById(lens.id);
  if (!guru) return null;
  const practice = choosePractice(guru, family);
  if (!practice) return null;
  return {
    masterId: guru.id,
    masterName: guru.name,
    name: practice.name,
    duration: practice.duration,
    description: practice.description,
    steps: (practice.steps ?? []).slice(0, 3),
    difficulty: practice.difficulty,
    reason: `A practice from ${guru.name}'s own stream — a way to carry this exploration into the day.`,
  };
}

/** The compact object the existing guide-chat endpoint understands as `master`. */
export function masterChatContext(lens: GuideMasterLens | null) {
  if (!lens) return null;
  return {
    id: lens.id,
    name: lens.name,
    tradition: lens.tradition,
    keyTeaching: lens.keyTeaching,
    quote: lens.quote,
  };
}

/**
 * The directive block that keeps the master a *lens* rather than a performance.
 * It is appended through aiContext, so no backend change is required.
 */
export function buildMasterDirective(
  lens: GuideMasterLens | null,
  family: ExplorationFamilyId,
  program?: GuideProgramContext | null,
): string {
  if (!lens) return "";
  const lines = [
    `## MASTER LENS · ${lens.name.toUpperCase()}${lens.tradition ? ` (${lens.tradition})` : ""}`,
    `Speak in the interpretive voice of ${lens.name} — in the spirit of their teaching, never as a claim to be them.`,
    `Why this lens now: ${lens.reason}`,
    lens.field ? `Their field: ${lens.field}` : "",
    lens.voiceStyle
      ? `Their voice: ${lens.voiceStyle}`
      : lens.keyTeaching
        ? `Their teaching: ${lens.keyTeaching}`
        : "",
    `Use their perspective only where it illuminates the user's actual experience. Prefer one plain sentence over a quotation. If you quote, keep it under 20 words and name the source.`,
    `Do not perform holiness, do not claim attainment, and never turn the user's ordinary life into a spiritual test.`,
    `The user can ask for a different voice at any time; accept immediately and without defensiveness.`,
  ];
  if (program) {
    lines.push(
      `PROGRAM CONTINUITY (private context): they are on day ${program.day} of ${program.totalDays} in "${program.title}" with ${lens.name}. Mention it only if it genuinely serves the conversation; never advertise.`,
    );
  }
  return lines.filter(Boolean).join("\n");
}

/** Build the program context from the enrollment row used elsewhere in the app. */
export function programContextFromEnrollment(
  enrollment:
    | {
        guru_id?: string | null;
        program_title?: string | null;
        program_description?: string | null;
        current_day?: number | null;
        duration_days?: number | null;
        program_curriculum?: { daily_overview?: string | null } | null;
      }
    | null
    | undefined,
): GuideProgramContext | null {
  if (!enrollment?.guru_id || !enrollment.program_title) return null;
  const guru = guruById(enrollment.guru_id);
  return {
    guruId: enrollment.guru_id,
    title: enrollment.program_title,
    day: enrollment.current_day ?? 1,
    totalDays: enrollment.duration_days ?? 21,
    description: enrollment.program_description ?? undefined,
    dailyOverview: enrollment.program_curriculum?.daily_overview ?? undefined,
    masterName: guru?.name,
  };
}

export function familyOfMaster(id: string): ExplorationFamilyId | null {
  const entry = Object.entries(FAMILY_MASTERS).find(([, ids]) => ids.includes(id));
  return (entry?.[0] as ExplorationFamilyId | undefined) ?? null;
}
