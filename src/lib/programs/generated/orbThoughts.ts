import type { ProgramSessionTemplate, SessionProgramV3 } from "../types";

const TARGET_PROGRAMS = 1108;
const TARGET_SESSIONS = 10000;

const THEMES = [
  "The Inner Witness", "Breath as Anchor", "The Quiet Mind", "Effortless Presence",
  "The Open Heart", "Shadow & Light", "The Fire Within", "Stillness of Being",
  "The Sacred Pause", "The Return Home", "Trusting the Current", "The Clear Seer",
  "The Gentle Warrior", "The Softening", "The Unbroken Thread", "The Centre Point",
  "The Empty Cup", "The Listening Body", "The Radiant Self", "The Deep Current",
  "The Unfolding Path", "The Inner Compass", "The Spacious Sky", "The Grounded Heart",
  "The Awakened Senses", "The Thousand-Petalled", "The River of Mind", "The Silent Sage",
  "The Flowering", "The Clear Mirror", "The Kind Gaze", "The Rooted Flame",
  "The Luminous Dark", "The Slower Rhythm", "The Honest Voice", "The Open Hand",
  "The Living Silence", "The Sacred Ordinary", "The Unshaken Ground", "The New Dawn",
];

const VARIATIONS = [
  "Practice", "Path", "Journey", "Deep", "Return", "Musings", "Rite", "Flow",
  "Sanctuary", "Reset", "Awakening", "Remembrance", "Art", "Way", "Gate",
  "Thread", "Orbit", "Pulse", "Listening", "Garden", "Ocean", "Sketch",
  "Compass", "Key", "Seed", "Breath", "Song", "Flame", "Mirror", "Vow",
];

const ORB_TAGS = ["orb-thought", "orb", "adaptive", "daily"];

function pad(n: number): string {
  return String(n).padStart(4, "0");
}

function phaseDistribution(sessions: ProgramSessionTemplate[]) {
  const order: Array<SessionProgramTemplate["phase"]> = [
    "Foundation",
    "Practice",
    "Integration",
    "Mastery",
  ];
  const phases: SessionProgramV3["phases"] = [];
  for (const phase of order) {
    const group = sessions.filter((s) => s.phase === phase);
    if (group.length === 0) continue;
    phases.push({
      phase,
      sessions: group.length,
      focus: group[0].intent,
    });
  }
  return phases;
}

export function generateOrbThoughtPrograms(seeds: SessionProgramV3[]): SessionProgramV3[] {
  if (seeds.length === 0) return [];
  const needed = Math.max(0, TARGET_PROGRAMS - seeds.length);
  if (needed === 0) return [];

  const usedTitles = new Set(seeds.map((p) => p.title.toLowerCase()));
  const existingSessions = seeds.reduce((n, p) => n + p.sessions.length, 0);
  const remainingSessions = Math.max(needed, TARGET_SESSIONS - existingSessions);
  const baseSessions = Math.floor(remainingSessions / needed);
  const extra = remainingSessions - baseSessions * needed;

  const out: SessionProgramV3[] = [];
  const titleCounters: Record<string, number> = {};

  for (let i = 0; i < needed; i++) {
    const seed = seeds[i % seeds.length];
    const seedB = seeds[(i * 7 + 3) % seeds.length];
    const sessionCount = Math.min(20, baseSessions + (i < extra ? 1 : 0));
    const theme = THEMES[i % THEMES.length];
    const variation = VARIATIONS[Math.floor(i / THEMES.length) % VARIATIONS.length];
    let title = `${theme} ${variation}`;
    if (usedTitles.has(title.toLowerCase())) {
      const key = title.toLowerCase();
      titleCounters[key] = (titleCounters[key] ?? 1) + 1;
      title = `${title} ${titleCounters[key]}`;
    }
    usedTitles.add(title.toLowerCase());

    const sessions: ProgramSessionTemplate[] = [];
    for (let s = 0; s < sessionCount; s++) {
      const source = seeds[(i + s * 3) % seeds.length];
      const tpl = source.sessions[s % Math.max(1, source.sessions.length)] ?? seed.sessions[0];
      if (!tpl) continue;
      const bTemplate = seedB.sessions[(s + 1) % Math.max(1, seedB.sessions.length)] ?? tpl;
      const phase = tpl.phase;
      sessions.push({
        index: s + 1,
        phase,
        intent: `${theme} — ${tpl.intent}`,
        required: [...tpl.required],
        optional: [...(tpl.optional ?? []), ...(bTemplate.optional ?? [])].filter(
          (v, idx, arr) => arr.indexOf(v) === idx
        ),
        fillFrom: tpl.fillFrom ?? bTemplate.fillFrom,
        targetMinutes: Math.max(10, tpl.targetMinutes),
      });
    }

    const tags = Array.from(
      new Set([
        ...(seed.tags ?? []),
        ...(seedB.tags ?? []),
        ...ORB_TAGS,
        theme.toLowerCase().replace(/\s+/g, "-"),
        seed.category,
      ])
    ).slice(0, 8);

    out.push({
      id: `orb-thought-${pad(i + 1)}`,
      title,
      subtitle: `An orb-thought path through ${theme.toLowerCase()} — ${seed.subtitle}`,
      description: `A ${sessions.length}-session orb-guided program carrying the intention "${theme}" through the ${seed.category} current. Each session is composed adaptively from the orb's felt read of your present state.`,
      difficulty: seed.difficulty,
      category: seed.category,
      tags,
      icon: seed.icon,
      coverGradient: seed.coverGradient,
      totalSessions: sessions.length,
      phases: phaseDistribution(sessions),
      sessions,
    });
  }

  return out;
}

export const ORB_THOUGHT_PROGRAM_COUNT = TARGET_PROGRAMS;
export const ORB_THOUGHT_SESSION_COUNT = TARGET_SESSIONS;
