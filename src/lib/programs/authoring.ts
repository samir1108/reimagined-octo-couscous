/**
 * Program authoring helpers — the compact format every hand-authored wave uses.
 *
 * A wave exports `defineAtoms([...])` and `definePrograms([...])`. The helpers
 * fill the derived fields (target minutes, phases, session count, gradient)
 * so the hand-written content only carries what is actually authored.
 */
import type {
  Atom,
  AtomCategory,
  AtomEnergy,
  AtomGate,
  AtomIntensity,
  AtomModality,
  ProgramDomain,
  ProgramDifficulty,
  ProgramPhase,
  ProgramSessionTemplate,
  SessionProgramV3,
} from "./types";

export interface AuthoredAtom {
  /** Full atom id, e.g. "breath.coherent-5-5". */
  id: string;
  category: AtomCategory;
  label: string;
  intent: string;
  /** Minutes: [min, typical, max]. */
  minutes: [number, number, number];
  level?: number;
  modality: AtomModality;
  intensity?: AtomIntensity;
  gates?: AtomGate[];
  energy?: AtomEnergy[];
  script?: string[];
  body?: string;
  voiceHint?: string;
  tags?: string[];
  loopTargets?: string[];
}

export function defineAtoms(list: AuthoredAtom[]): Atom[] {
  return list.map((a) => ({
    id: a.id,
    category: a.category,
    label: a.label,
    intent: a.intent,
    durationSec: {
      min: Math.round(a.minutes[0] * 60),
      typical: Math.round(a.minutes[1] * 60),
      max: Math.round(a.minutes[2] * 60),
    },
    level: a.level ?? 0,
    modality: a.modality,
    intensity: a.intensity ?? "gentle",
    gates: a.gates ?? ["any"],
    energy: a.energy ?? ["low", "medium", "high"],
    loopTargets: a.loopTargets,
    script: a.script,
    body: a.body,
    voiceHint: a.voiceHint,
    tags: a.tags,
  }));
}

export interface AuthoredSession {
  /** Session intent — what this sitting is for. */
  intent: string;
  /** Required atom ids. */
  atoms: string[];
  /** Target duration in minutes (default 12). */
  minutes?: number;
  optional?: string[];
  fillFrom?: AtomCategory[];
  phase?: ProgramPhase;
}

export interface AuthoredProgram {
  /** Globally unique program id (kebab-case, prefixed by domain). */
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  domain: ProgramDomain;
  difficulty: ProgramDifficulty;
  tags: string[];
  icon?: string;
  coverGradient?: string;
  /** 1 session = single sitting; 2+ = multi-session program. */
  sessions: AuthoredSession[];
}

const DOMAIN_GRADIENT: Record<ProgramDomain, string> = {
  meditation: "from-indigo-500 to-blue-700",
  breathwork: "from-sky-500 to-cyan-700",
  body: "from-emerald-500 to-teal-700",
  energy: "from-amber-500 to-orange-700",
  "mind-focus": "from-violet-500 to-purple-700",
  emotional: "from-rose-500 to-pink-700",
  shadow: "from-slate-600 to-zinc-800",
  "heart-relationships": "from-pink-500 to-rose-700",
  "purpose-dharma": "from-amber-600 to-yellow-700",
  "wisdom-texts": "from-yellow-600 to-amber-800",
  "devotion-mantra": "from-orange-500 to-red-700",
  "sleep-rest": "from-slate-700 to-indigo-900",
  lifestyle: "from-lime-500 to-green-700",
  resilience: "from-teal-600 to-emerald-800",
  realization: "from-fuchsia-600 to-purple-800",
  integration: "from-cyan-600 to-blue-800",
};

const DOMAIN_ICON: Record<ProgramDomain, string> = {
  meditation: "◉",
  breathwork: "〜",
  body: "☉",
  energy: "✦",
  "mind-focus": "◎",
  emotional: "♡",
  shadow: "◐",
  "heart-relationships": "♡",
  "purpose-dharma": "➤",
  "wisdom-texts": "❖",
  "devotion-mantra": "✷",
  "sleep-rest": "☾",
  lifestyle: "❋",
  resilience: "⛰",
  realization: "∞",
  integration: "✧",
};

function autoPhase(index: number, total: number): ProgramPhase {
  if (total === 1) return "Practice";
  const share = index / total;
  if (share < 0.22) return "Foundation";
  if (share < 0.62) return "Practice";
  if (share < 0.86) return "Integration";
  return "Mastery";
}

export function definePrograms(list: AuthoredProgram[]): SessionProgramV3[] {
  return list.map((d) => {
    const total = d.sessions.length;
    const sessions: ProgramSessionTemplate[] = d.sessions.map((s, i) => ({
      index: i + 1,
      phase: s.phase ?? autoPhase(i, total),
      intent: s.intent,
      required: s.atoms,
      optional: s.optional,
      fillFrom: s.fillFrom,
      targetMinutes: s.minutes ?? 12,
    }));

    const phaseOrder: ProgramPhase[] = ["Foundation", "Practice", "Integration", "Mastery"];
    const phases = phaseOrder
      .map((phase) => {
        const group = sessions.filter((s) => s.phase === phase);
        if (group.length === 0) return null;
        return { phase, sessions: group.length, focus: group[0].intent };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      id: d.slug,
      title: d.title,
      subtitle: d.subtitle,
      description: d.description,
      difficulty: d.difficulty,
      category: d.domain,
      tags: d.tags,
      icon: d.icon ?? DOMAIN_ICON[d.domain],
      coverGradient: d.coverGradient ?? DOMAIN_GRADIENT[d.domain],
      totalSessions: total,
      phases,
      sessions,
    };
  });
}
