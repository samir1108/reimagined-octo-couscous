/**
 * guideExtras.ts — small helpers that make the Guide feel personal and alive:
 * mirror-aware context, follow-up chips, guided journeys, daily nudge and
 * mode→master hints. Everything here is deterministic and reads existing data.
 */
import type { MirrorModel } from "@/lib/mirror";
import { GUIDE_MODES } from "@/lib/guideModes";

/* ── mirror context ─────────────────────────────────────────────── */

/**
 * Turns the Analytics Mirror into a short, provenance-safe context block for
 * the Guide. It never exposes raw scores as labels to the user; the model is
 * instructed to use it quietly.
 */
export function buildMirrorContext(model: MirrorModel | null | undefined): string {
  if (!model) return "";
  const vl = model.vlevel;
  const lines: string[] = [];

  lines.push(
    `USER'S CURRENT MIRROR (from their own analytics; use quietly as background, never recite scores or band numbers aloud):`,
  );
  lines.push(`- Development: Band ${vl.band} — ${vl.bandName} (${vl.change.direction}). Their next opportunity: ${vl.nextOpportunity}`);

  if (model.topCapacity?.score != null) {
    lines.push(
      `- Strongest capacity: ${model.topCapacity.label} (${model.topCapacity.score}/100). Growth edge: ${model.weakestCapacity?.label ?? "unknown"}.`,
    );
  }
  const loop = model.patterns[0];
  if (loop) {
    lines.push(
      `- Most active pattern: ${loop.name} (${loop.severity}, they notice it ${Math.round(loop.awareness * 100)}% of the time).`,
    );
  }
  const belief = model.beliefs.find((b) => b.kind === "limiting") || model.beliefs[0];
  if (belief) {
    lines.push(`- A belief hypothesis from their own words: "${belief.statement}" — hypothesis only, invite them to test it.`);
  }
  const lowDomain = model.innerWorld.find((d) => d.key === "relationship" && d.score != null && d.score < 50);
  if (lowDomain) lines.push(`- Their relationships window is currently low (${lowDomain.score}/100).`);
  if (model.nextSteps[0]) {
    lines.push(`- The engine's current suggested next step: ${model.nextSteps[0].label}.`);
  }
  lines.push(`- Use this context only when it genuinely helps the current conversation. Never say "your analytics show…".`);

  return lines.join("\n");
}

/* ── follow-up chips ────────────────────────────────────────────── */

const FOLLOW_UPS_BY_MODE: Record<string, string[]> = {
  observation: [
    "What else do I notice right now?",
    "What did I notice about the noticing?",
    "What is this feeling doing?",
  ],
  self_inquiry: [
    "But who is aware of this?",
    "Can I find the one who is thinking?",
    "What remains when I stop searching?",
  ],
  shadow_work: [
    "Where does this show up in me?",
    "When did I first learn this?",
    "What is this pattern protecting?",
  ],
  story: [
    "Tell me another story.",
    "What would the story say next?",
    "What does this story mean for me?",
  ],
  philosophy: [
    "How do I live this today?",
    "Does this ring true for me?",
    "What would the opposite view say?",
  ],
  therapy: [
    "What does this feeling need?",
    "Can I just sit with it?",
    "What am I really afraid of?",
  ],
  breathwork: [
    "What do I notice in the exhale?",
    "My mind wandered - what now?",
    "Let's do one more round.",
  ],
  decision: [
    "What matters most here?",
    "What would the future me choose?",
    "What am I afraid of losing?",
  ],
  pattern_finder: [
    "When did this start?",
    "What happens right before it?",
    "How do I catch it in real time?",
  ],
  gratitude: [
    "Something smaller, please.",
    "What's hard right now too?",
    "How does this feel in the body?",
  ],
  loop_explorer: [
    "What triggers this loop?",
    "What does the loop get me?",
    "What would interrupt it?",
  ],
  evening_reflection: [
    "What was the real feeling today?",
    "What do I carry into tomorrow?",
    "What did I avoid today?",
  ],
  story_wisdom: ["Tell me more.", "What happened next?", "Who is the character like?"],
};

const DEFAULT_FOLLOW_UPS = [
  "Go one layer deeper",
  "What should I actually do about this?",
  "Help me see this more clearly",
];

export function buildFollowUps(modeId: string, lastAssistant: string): string[] {
  const base = FOLLOW_UPS_BY_MODE[modeId] || DEFAULT_FOLLOW_UPS;
  const list = [...base];
  if (lastAssistant && /\?\s*$/.test(lastAssistant)) {
    list.push("I'm not sure — ask me differently");
  }
  return Array.from(new Set(list)).slice(0, 3);
}

/* ── guided journeys ────────────────────────────────────────────── */

export interface JourneyDay {
  day: number;
  modeId: string;
  prompt: string;
}

export interface GuideJourney {
  id: string;
  title: string;
  blurb: string;
  days: JourneyDay[];
}

export const GUIDE_JOURNEYS: GuideJourney[] = [
  {
    id: "observation-7",
    title: "7 Days of Observation",
    blurb: "One week of pure noticing — nothing to fix, only to see.",
    days: [
      { day: 1, modeId: "observation", prompt: "What do you notice right now?" },
      { day: 2, modeId: "observation", prompt: "What is your mind doing right now?" },
      { day: 3, modeId: "observation", prompt: "What has been repeating today?" },
      { day: 4, modeId: "observation", prompt: "Where is your attention going most?" },
      { day: 5, modeId: "observation", prompt: "What are you avoiding noticing?" },
      { day: 6, modeId: "observation", prompt: "What is the feeling underneath today?" },
      { day: 7, modeId: "observation", prompt: "What did this week teach you about your mind?" },
    ],
  },
  {
    id: "shadow-light-5",
    title: "5 Days: Shadow to Light",
    blurb: "Meet what's hidden, hold the child, land in gratitude.",
    days: [
      { day: 1, modeId: "shadow_work", prompt: "What has been triggering you lately?" },
      { day: 2, modeId: "shadow_work", prompt: "Where does that quality live in you?" },
      { day: 3, modeId: "inner_child", prompt: "What did the younger you need to hear?" },
      { day: 4, modeId: "therapy", prompt: "What feeling is still here?" },
      { day: 5, modeId: "gratitude", prompt: "What gift came out of this work?" },
    ],
  },
  {
    id: "who-am-i-5",
    title: "5 Days of Who Am I?",
    blurb: "A gentle, daily self-inquiry habit.",
    days: [
      { day: 1, modeId: "self_inquiry", prompt: "Who am I?" },
      { day: 2, modeId: "self_inquiry", prompt: "Who is aware of this thought?" },
      { day: 3, modeId: "self_inquiry", prompt: "What did I believe about myself today?" },
      { day: 4, modeId: "self_inquiry", prompt: "Can I find the one who is looking?" },
      { day: 5, modeId: "self_inquiry", prompt: "What remains when I stop searching?" },
    ],
  },
  {
    id: "story-wisdom-4",
    title: "4 Days of Story Wisdom",
    blurb: "A story a day to see your own life from a new angle.",
    days: [
      { day: 1, modeId: "story", prompt: "Tell me a story about my current situation." },
      { day: 2, modeId: "story", prompt: "Tell me a story about what I'm afraid of." },
      { day: 3, modeId: "story", prompt: "Tell me a story about what I want." },
      { day: 4, modeId: "story", prompt: "Tell me a story about what matters most." },
    ],
  },
  {
    id: "calm-3",
    title: "3 Days of Calm",
    blurb: "Breath, observation, gratitude — the quickest reset.",
    days: [
      { day: 1, modeId: "breathwork", prompt: "Guide me through one calm breath." },
      { day: 2, modeId: "observation", prompt: "What do I notice in my body right now?" },
      { day: 3, modeId: "gratitude", prompt: "What is quietly good today?" },
    ],
  },
];

/* ── daily nudge ────────────────────────────────────────────────── */

export interface DailyNudge {
  eyebrow: string;
  text: string;
  modeId: string;
}

export function buildDailyNudge(input: {
  themeTitle?: string | null;
  streak?: number;
  bandName?: string | null;
}): DailyNudge {
  const streak = Number(input.streak || 0);
  if (input.themeTitle) {
    return {
      eyebrow: "Today's nudge",
      text: `Today's theme is "${input.themeTitle}". Sit with it in a short story or observation.`,
      modeId: streak >= 3 ? "observation" : "story",
    };
  }
  if (streak >= 3) {
    return {
      eyebrow: "Today's nudge",
      text: `You've shown up ${streak} days in a row. A quiet 3-minute observation keeps the rhythm.`,
      modeId: "observation",
    };
  }
  if (input.bandName) {
    return {
      eyebrow: "Today's nudge",
      text: `You are in ${input.bandName}. A small check-in can show you what has changed.`,
      modeId: "consciousness_checkin",
    };
  }
  return {
    eyebrow: "Today's nudge",
    text: "A 3-minute check-in is enough to begin. Tell the Guide what's alive right now.",
    modeId: "companion",
  };
}

/* ── misc ───────────────────────────────────────────────────────── */

export function modeLabel(modeId: string): string {
  return GUIDE_MODES.find((m) => m.id === modeId)?.label || modeId;
}
