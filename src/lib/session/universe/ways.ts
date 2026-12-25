/**
 * ways.ts — the 118 Ways stream.
 *
 * 118 Ways = Shiva's 112 (the dharanas of the Vijnana Bhairava Tantra,
 * grouped into 10 families) + Foundation 6 (the six first practices:
 * body, breath, attention, emotion, relationship, purpose).
 *
 * Every sitting shaped by a Way runs the same simple formula:
 *   10% observation baseline → 1 way → 1 mirror prompt → 1 carry line.
 *
 * Nothing here is a measurement. A Way is a doorway to try, not a technique
 * to score well.
 */

import type { SessionDomainId, YogaPathId } from "./types";
import type { ConsciousSession } from "./types";
import type { SessionPlan } from "@/lib/session-shell/types";

export type WayStream = "shiva" | "foundation";

export type WayFamily =
  | "breath"
  | "sound"
  | "sight"
  | "body"
  | "touch"
  | "mind"
  | "heart"
  | "action"
  | "rest"
  | "recognition"
  | "foundation";

export interface SessionWay {
  id: string;
  stream: WayStream;
  number: number;
  family: WayFamily;
  familyLabel: string;
  title: string;
  /** One-sentence instruction the reader actually does. */
  practice: string;
  /** The single mirror question after the practice. */
  mirrorPrompt: string;
  /** One line to carry into the rest of the day. */
  carryLine: string;
  domain: SessionDomainId;
  yogaPath: YogaPathId;
}

export const WAY_FAMILY_LABELS: Record<WayFamily, string> = {
  breath: "Breath",
  sound: "Sound",
  sight: "Sight & Senses",
  body: "Body",
  touch: "Touch & Contact",
  mind: "Mind & Thought",
  heart: "Emotion & Desire",
  action: "Action & Daily Life",
  rest: "Sleep & Dream",
  recognition: "Recognition",
  foundation: "Foundation Six",
};

type Row = [title: string, practice: string, mirrorPrompt: string, domain: SessionDomainId, path: YogaPathId];

function buildFamily(family: WayFamily, stream: WayStream, start: number, rows: Row[]): SessionWay[] {
  return rows.map(([title, practice, mirrorPrompt, domain, yogaPath], index) => {
    const number = family === "foundation" ? start + index : start + index;
    const id = family === "foundation" ? `foundation-${number}` : `shiva-${String(number).padStart(3, "0")}`;
    return {
      id,
      stream,
      number,
      family,
      familyLabel: WAY_FAMILY_LABELS[family],
      title,
      practice,
      mirrorPrompt,
      carryLine:
        family === "foundation"
          ? "Carry this one foundation practice into the next ordinary moment."
          : "Carry one moment of this noticing into the next ordinary moment.",
      domain,
      yogaPath,
    };
  });
}

const SHIVA_ROWS: Array<[WayFamily, Row[]]> = [
  [
    "breath",
    [
      ["The Gap Between Breaths", "Rest attention in the pause after the exhale; do not lengthen it.", "What is present in the pause?", "breath", "raja"],
      ["One Breath, Whole Attention", "Follow one inhale and exhale from start to end.", "Where did attention leave the breath?", "breath", "raja"],
      ["Breath at the Nostrils", "Feel the cool touch of the inhale and the warm touch of the exhale at the nostrils.", "Which sensation was easier to notice?", "breath", "raja"],
      ["Breath as Spanda", "Let the breath move on its own; only watch the pulsing.", "Who is watching the pulse?", "breath", "raja"],
      ["Count Until Distraction", "Count breaths to four; when lost, begin again softly.", "What pulled you away?", "attention", "raja"],
      ["Exhale Into Stillness", "Let each exhale settle the body without controlling the next inhale.", "What settled first?", "regulation", "raja"],
      ["Sound of the Inhale", "Listen to the quiet sound of air entering.", "What did the breath sound like?", "breath", "raja"],
      ["The Breath Before Thought", "Notice the breath that comes before a thought forms.", "Can you catch the gap before thinking?", "thought", "jnana"],
      ["Weight of the Exhale", "Feel the body's weight give way as you breathe out.", "What did the body let go of?", "body", "raja"],
      ["Circular Breath", "Picture breath moving in a circle, in and out, without corners.", "Where did the circle break?", "breath", "raja"],
      ["One Long Exhale", "Extend one exhale gently, only as far as comfort allows.", "How did the body respond?", "regulation", "raja"],
      ["Breath as Life", "Sense breath as a current moving through the whole torso.", "What does this breath tell you about right now?", "energy", "raja"],
    ],
  ],
  [
    "sound",
    [
      ["Listen Beneath Sound", "Let sounds come; listen for the silence underneath them.", "What is the silence beneath sound?", "observation", "raja"],
      ["The First Sound", "Follow a sound from its beginning to its fading.", "Where does a sound go when it fades?", "attention", "raja"],
      ["Unstruck", "Turn attention inward to the sound that is not made.", "What do you hear when you stop naming?", "observation", "jnana"],
      ["Nada Inside the Ear", "Cover the ears lightly and listen to the inner tone.", "What tone is already present?", "yogic", "raja"],
      ["One Sound at a Time", "Choose one sound and let the rest become background.", "What did you notice by narrowing attention?", "attention", "raja"],
      ["Your Own Voice", "Hear your inner voice as sound rather than meaning.", "Can you hear the speaker as sound?", "thought", "jnana"],
      ["Mantra Without Meaning", "Repeat a single word silently until it becomes sound alone.", "What remains when meaning drops?", "yogic", "bhakti"],
      ["Chant Into Stillness", "Let a syllable dissolve into silence after each repetition.", "What did the echo leave behind?", "yogic", "bhakti"],
      ["Listen as the Whole Body", "Let the whole body listen, not just the ears.", "How is listening different in the body?", "body", "raja"],
      ["Sound That Comes and Goes", "Notice sound arising and vanishing without following it.", "What stayed steady while sounds changed?", "observation", "jnana"],
    ],
  ],
  [
    "sight",
    [
      ["Gaze at the Sky", "Rest the eyes in open sky or a distant edge and soften the gaze.", "What happens to the mind when the eyes soften?", "observation", "raja"],
      ["Candle Flame", "Watch a flame or a bright point without effort.", "When did the watching become thinking?", "attention", "raja"],
      ["Close the Eyes, Look Inward", "With eyes closed, look toward the space behind the forehead.", "What did you see in the dark?", "yogic", "raja"],
      ["Look Only at the Seeing", "Forget the object; notice the awareness that sees.", "Who is seeing?", "self_inquiry", "jnana"],
      ["Peripheral Vision", "Widen attention to include all sides of the visual field.", "What appeared when the centre let go?", "observation", "raja"],
      ["Mirror Gaze", "Look into a mirror or window with a soft, steady gaze.", "Who did you meet in the gaze?", "identity", "jnana"],
      ["Colours Without Names", "See colour before naming it.", "What did you notice before the label?", "observation", "jnana"],
      ["The Blue Sky Within", "Imagine the sky opening inside the chest.", "Where did the space feel most open?", "body", "raja"],
      ["Notice One New Thing", "Find one sight you have never truly noticed before.", "How does freshness change attention?", "attention", "raja"],
      ["Taste Before Naming", "Take one sip or bite and notice taste before judgment.", "What did you taste before calling it good or bad?", "observation", "raja"],
      ["Smell as Arrival", "Take one natural smell and let it be simply sensation.", "What did the scent bring up?", "body", "raja"],
      ["Darkness as Space", "With eyes closed, let darkness be a space rather than an absence.", "How does darkness feel when allowed?", "observation", "raja"],
    ],
  ],
  [
    "body",
    [
      ["Head-to-Toe Scan", "Move attention slowly through the body without changing it.", "Where did attention linger?", "body", "raja"],
      ["Weight on the Seat", "Feel the contact of body with seat or floor.", "What is holding the body?", "body", "raja"],
      ["Palms Together", "Bring the palms together and feel all sensation in the contact.", "What did the touch reveal?", "body", "raja"],
      ["The Body's Hum", "Listen to the low hum of aliveness in the body.", "Where do you feel most alive?", "energy", "raja"],
      ["Let the Body Breathe You", "Stop managing the body; let it move and breathe on its own.", "What does the body do when left alone?", "body", "raja"],
      ["One Point of Contact", "Pick one small sensation and stay with it for a minute.", "What changed while you stayed?", "attention", "raja"],
      ["Tension as Message", "Ask one tight area what it is holding.", "What did the tension say?", "stress", "jnana"],
      ["Feet on Earth", "Feel the soles of the feet and the earth beneath them.", "What does the ground give you?", "body", "karma"],
      ["Walk Slowly", "Walk ten slow steps noticing each foot landing.", "What did the slow step reveal?", "body", "karma"],
      ["Hands as Ears", "Let the hands touch one texture and receive it fully.", "What did your hands tell you?", "observation", "raja"],
      ["The Spine as Axis", "Sense the spine as a steady axis through the body.", "What feels centred, what feels off?", "body", "raja"],
      ["The Body Without a Story", "Experience the body as pure sensation, without memory or name.", "What remains before the story?", "self_inquiry", "jnana"],
    ],
  ],
  [
    "touch",
    [
      ["Touch Without Reach", "Rest a hand somewhere and let it be received rather than doing.", "What is receiving the touch?", "observation", "raja"],
      ["Two Hands, One Sense", "Compare touch in the left and right hand.", "What difference did you notice?", "observation", "raja"],
      ["Warmth", "Find one warmth in the body and let it spread.", "Where did warmth move?", "body", "raja"],
      ["Coolness", "Find one cool sensation and let it stay.", "What did the coolness carry?", "body", "raja"],
      ["Clothing as Contact", "Feel the weight of cloth on the skin.", "What ordinary contact have you been missing?", "body", "raja"],
      ["Contact With the Ground", "Lie down or lean and let the whole back receive support.", "What does it feel like to be held?", "body", "raja"],
      ["Touch the Breath", "Feel the touch of breath as if touching it with the mind.", "What did breath feel like from the inside?", "breath", "raja"],
      ["Holding Without Grasping", "Hold an object lightly and notice the difference between grip and contact.", "Where do you grip in daily life?", "habits", "jnana"],
      ["The Pause After Touch", "Touch one surface and wait for the after-sensation.", "What lingered after contact ended?", "observation", "raja"],
      ["Touch as Meeting", "Let each contact be a meeting rather than a use.", "What changes when touch becomes relationship?", "relationship", "bhakti"],
    ],
  ],
  [
    "mind",
    [
      ["Watch a Thought Arrive", "Let one thought come; watch it form and leave.", "What is it like to watch a thought?", "thought", "raja"],
      ["The Space Between Thoughts", "Notice the gap before the next thought begins.", "What is the gap like?", "thought", "jnana"],
      ["Name the Thinker", "Ask silently: who is thinking this?", "What answer arrived, and who heard it?", "self_inquiry", "jnana"],
      ["Thought as Cloud", "Give a thought a shape and let it drift across the sky.", "What happened as you watched it move?", "thought", "raja"],
      ["Do Not Follow the Story", "When a thought begins, return to the simple act of noticing.", "What story wants your attention?", "thought", "raja"],
      ["Laugh at the Mind", "Let the mind's commentary become a playful radio.", "What did humour loosen?", "regulation", "raja"],
      ["One Question Held", "Hold one open question without seeking an answer.", "What grew in the silence around the question?", "self_inquiry", "jnana"],
      ["The Mind as Sky", "Let thoughts pass like weather across a wide sky.", "What weather is passing now?", "observation", "raja"],
      ["Who Is Aware?", "Turn from the thought to the one aware of it.", "Can you find the one who is aware?", "self_inquiry", "jnana"],
      ["Stop the Mind's Reaching", "Notice one thing the mind is trying to solve and set it down.", "What did the mind put down?", "thought", "raja"],
      ["The Last Thought", "Ask: what was the thought before this one?", "What happened when you tried to find it?", "thought", "jnana"],
      ["Silence as the Question", "Sit in silence without asking for an answer.", "What does silence answer?", "observation", "jnana"],
    ],
  ],
  [
    "heart",
    [
      ["Name the Feeling", "Name what is present in one word, softly.", "What changed when it was named?", "emotion", "raja"],
      ["Find It in the Body", "Locate the feeling in the body and describe its shape.", "What shape does the feeling have?", "emotion", "raja"],
      ["Let Anger Move", "Let anger be energy moving through the body without acting it out.", "What is anger asking you to protect?", "regulation", "karma"],
      ["Fear as Signal", "Let fear speak; write down what it is warning about.", "What is fear trying to keep safe?", "regulation", "jnana"],
      ["Desire Without Judgment", "Notice a desire and do not pursue or reject it.", "What does desire want underneath the object?", "beliefs", "jnana"],
      ["The Need Beneath", "Ask a feeling what need it is pointing to.", "What need is here?", "emotion", "jnana"],
      ["Hold Both Sides", "Hold two opposing feelings at once, giving both space.", "What happens when both are allowed?", "regulation", "raja"],
      ["Let the Feeling Be", "Repeat silently: this feeling may stay as long as it needs.", "How did allowing change it?", "regulation", "raja"],
      ["The Emptiness After Wanting", "Watch a wanting arise and see what it leaves.", "What remains after the want passes?", "beliefs", "jnana"],
      ["Gratitude as Feeling", "Bring one small thing to mind and let gratitude be felt in the body.", "Where did gratitude land?", "compassion", "bhakti"],
      ["Forgiveness as a Way", "Hold one person in mind and offer a small release.", "What loosened in the offering?", "relationship", "bhakti"],
      ["Love Without Object", "Let a warm feeling radiate without aiming it.", "What limits the warmth?", "compassion", "bhakti"],
    ],
  ],
  [
    "action",
    [
      ["Walking as Practice", "Walk naturally and let each step be the whole practice.", "What did walking teach?", "body", "karma"],
      ["Eat with Attention", "Take one bite with full attention.", "What did eating reveal?", "habits", "karma"],
      ["The Ordinary Task", "Do one small task as if it were the only thing.", "What did presence change in the task?", "focus", "karma"],
      ["Before Speaking", "Pause one breath before your next sentence.", "What did the pause change?", "communication", "karma"],
      ["The Space Before Action", "Notice the impulse before acting and linger one second.", "What is there before action?", "habits", "karma"],
      ["Work as Offering", "Offer the next task to something larger than yourself.", "How does the work feel as offering?", "purpose", "karma"],
      ["The Hard Conversation", "Bring one difficult conversation to mind and notice the first reaction.", "What wants to be heard beneath the reaction?", "communication", "karma"],
      ["Serve One Person", "Choose one small act of service today and notice the feeling.", "What changed in the giving?", "compassion", "karma"],
      ["The Unfinished Thing", "Pick one unfinished task and touch it for two minutes.", "What allows you to begin poorly?", "discipline", "karma"],
      ["Hands as Prayer", "Let your hands do one task with care and quiet.", "What did care look like?", "yogic", "karma"],
    ],
  ],
  [
    "rest",
    [
      ["The Threshold of Sleep", "Recall the moment just before sleep, when waking and sleeping meet.", "What is in that threshold?", "sleep", "raja"],
      ["Watch the Dream State", "Recall a dream and observe it without interpretation.", "What is dream awareness like?", "sleep", "raja"],
      ["Rest Without Sleep", "Rest as awake awareness with nothing to achieve.", "What is rest without effort?", "regulation", "raja"],
      ["The Moment Before Waking", "Recall the gap between sleep and waking.", "Who wakes?", "self_inquiry", "jnana"],
      ["Dark Sleep Space", "Imagine the deep darkness of sleep as spacious awareness.", "What does darkness hold?", "sleep", "raja"],
      ["Let the Day Dissolve", "At day's end, let events dissolve one by one.", "What remains after the day dissolves?", "integration", "raja"],
      ["Dream as Mirror", "Take one dream figure as a reflection of the mind.", "What part of you does that figure mirror?", "self_inquiry", "jnana"],
      ["The Deepest Rest", "Let the body sleep while awareness stays gently present.", "What does awareness feel like at rest?", "sleep", "raja"],
      ["Evening Inventory", "List what is unfinished and offer it to sleep.", "What can you leave for tomorrow?", "sleep", "karma"],
      ["The Waking Question", "On waking, ask: what is awareness before the day begins?", "Who is waking?", "self_inquiry", "jnana"],
      ["Sleep as Return", "Let sleep be a return rather than a loss.", "What does sleep return you to?", "sleep", "raja"],
    ],
  ],
  [
    "recognition",
    [
      ["Shiva-Shakti", "Sense awareness and energy as one movement in the body.", "Where do awareness and energy meet?", "yogic", "raja"],
      ["The Light Behind Seeing", "Turn toward the light by which all things are seen.", "What is the light that sees?", "self_inquiry", "jnana"],
      ["What Is Not Seen", "Ask what remains when every seen thing is removed.", "What remains?", "self_inquiry", "jnana"],
      ["The Seer and Seen", "Notice the one who sees and the seen arising together.", "Are they truly separate?", "self_inquiry", "jnana"],
      ["Recognition", "Recognise awareness as that in which experience appears.", "What does recognition feel like?", "self_inquiry", "jnana"],
      ["Nothing to Add", "Sit with the sense that nothing is missing.", "What does completeness feel like?", "integration", "raja"],
      ["The Self in All", "See awareness in one person and in yourself as the same.", "Where do you draw the line between self and other?", "relationship", "bhakti"],
      ["Beyond Name", "Let one experience be free of names and labels.", "What is left when names stop?", "observation", "jnana"],
      ["The Wave and the Ocean", "Let thoughts be waves in the ocean of awareness.", "Are you the wave or the ocean?", "self_inquiry", "jnana"],
      ["The Ever-Present", "Look for what has been present through every changing state.", "What has never left?", "self_inquiry", "jnana"],
      ["I Am That", "Rest in the simple sense of being, without adding anything.", "Who is being?", "identity", "jnana"],
    ],
  ],
];

const FOUNDATION_ROWS: Row[] = [
  ["Body Ground", "Stand or sit; feel the feet and the weight of the body; nothing else.", "What is here when you stop trying to change it?", "body", "karma"],
  ["Breath Home", "Take three natural breaths and let the exhale be longer than the inhale.", "Where did the breath land?", "breath", "raja"],
  ["Attention Light", "Choose one object and keep attention there, returning without judgment.", "What did you notice about returning?", "attention", "raja"],
  ["Emotion Allowed", "Name what is felt and let it be there without fixing it.", "What does this feeling need?", "emotion", "bhakti"],
  ["Relationship Mirror", "Bring one person to mind and notice what you want from them.", "What is your part in this dynamic?", "relationship", "karma"],
  ["Purpose Step", "Name one small action that matches what matters and do it today.", "What would make today feel true?", "purpose", "jnana"],
];

export const SHIVA_WAYS: SessionWay[] = (() => {
  const out: SessionWay[] = [];
  let n = 1;
  for (const [family, rows] of SHIVA_ROWS) {
    out.push(...buildFamily(family, "shiva", n, rows));
    n += rows.length;
  }
  return out;
})();

export const FOUNDATION_WAYS: SessionWay[] = buildFamily("foundation", "foundation", 1, FOUNDATION_ROWS);

export const ALL_WAYS: SessionWay[] = [...SHIVA_WAYS, ...FOUNDATION_WAYS];

export function waysByFamily(family: WayFamily): SessionWay[] {
  return ALL_WAYS.filter((w) => w.family === family);
}

export function getWay(id: string): SessionWay | null {
  return ALL_WAYS.find((w) => w.id === id) ?? null;
}

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface PickWayOptions {
  domain?: SessionDomainId | string | null;
  yogaPath?: YogaPathId | null;
  seed?: string | null;
}

/** Deterministically choose one Way for a reader/context. */
export function pickWay({ domain, yogaPath, seed }: PickWayOptions = {}): SessionWay {
  const key = `${seed ?? ""}:${domain ?? ""}:${yogaPath ?? ""}`;
  const h = hashSeed(key);
  const byDomain = domain ? ALL_WAYS.filter((w) => w.domain === domain) : [];
  const byPath = yogaPath ? ALL_WAYS.filter((w) => w.yogaPath === yogaPath) : [];
  let pool = byDomain.length > 0 ? byDomain : byPath.length > 0 ? byPath : ALL_WAYS;
  if (domain && byDomain.length === 0 && byPath.length > 0) {
    pool = [...byPath, ...ALL_WAYS];
  }
  return pool[h % pool.length];
}

/** 10% observation baseline for a sitting, clamped to 30–180 seconds. */
export function observationBaselineSeconds(totalSeconds: number): number {
  return Math.max(30, Math.min(180, Math.round(totalSeconds * 0.1)));
}

export interface WayPlanShape {
  id: string;
  steps: Array<{
    kind: string;
    title: string;
    script?: string[];
    prompt?: string;
    durationSeconds?: number;
    est_minutes?: number;
    whyForYou?: string;
    params?: Record<string, unknown>;
  }>;
  _meta?: {
    consciousSessionId?: string | null;
    [key: string]: unknown;
  };
}

/**
 * Apply the Ways stream to a runnable plan without changing its widgets,
 * kinds or total duration:
 *   step 1 → 10% observation baseline (duration = 10% of the sitting)
 *   middle step → the Way's practice
 *   reflection step → the mirror prompt
 *   last step → the carry line
 */
export function applyWayToPlan(
  plan: SessionPlan,
  way: SessionWay,
  session?: Pick<ConsciousSession, "id" | "classification" | "experience"> | null,
): SessionPlan {
  if (!plan.steps.length) return plan;
  const steps = plan.steps.map((s) => ({
    ...s,
    script: Array.isArray(s.script) ? [...s.script] : undefined,
    params: s.params && typeof s.params === "object" ? { ...s.params } : s.params,
  }));

  const total = steps.reduce((sum, s) => sum + (s.durationSeconds ?? (s.est_minutes ?? 1) * 60), 0);
  const obsSeconds = observationBaselineSeconds(total);
  const firstBefore = steps[0].durationSeconds ?? (steps[0].est_minutes ?? 1) * 60;
  const delta = obsSeconds - firstBefore;
  let actualDelta = delta;

  // Rebalance from the longest remaining step so the total duration is kept.
  if (steps.length > 1 && delta !== 0) {
    let longestIdx = 1;
    let longest = steps[1].durationSeconds ?? (steps[1].est_minutes ?? 1) * 60;
    for (let i = 2; i < steps.length; i++) {
      const d = steps[i].durationSeconds ?? (steps[i].est_minutes ?? 1) * 60;
      if (d > longest) {
        longest = d;
        longestIdx = i;
      }
    }
    if (delta > 0) actualDelta = Math.min(delta, Math.max(0, longest - 45));
    const newLongest = Math.max(30, longest - actualDelta);
    steps[longestIdx].durationSeconds = newLongest;
    steps[longestIdx].est_minutes = Math.max(1, Math.round(newLongest / 60));
  }
  const firstSeconds = Math.max(30, firstBefore + actualDelta);
  steps[0].durationSeconds = firstSeconds;
  steps[0].est_minutes = Math.max(1, Math.round(firstSeconds / 60));

  steps[0].title = `10% observation · ${way.title}`;
  steps[0].script = [
    "Before doing anything, notice what is here: body, breath, mood, and the one who is noticing.",
    ...(steps[0].script ?? []),
  ];
  steps[0].prompt = "What are you noticing right now, before trying to change anything?";
  steps[0].params = { ...(steps[0].params ?? {}), wayId: way.id, wayStream: way.stream, observationBaseline: true };

  const wayIdx = steps.length > 2 ? Math.floor(steps.length / 2) : steps.length - 1;
  steps[wayIdx].title = `Way: ${way.title}`;
  steps[wayIdx].script = [way.practice, ...(steps[wayIdx].script ?? []).slice(0, 1)];
  steps[wayIdx].prompt = way.practice;
  steps[wayIdx].whyForYou = `One way from ${way.familyLabel} (${way.stream === "shiva" ? "Shiva's 112" : "Foundation Six"}).`;
  steps[wayIdx].params = { ...(steps[wayIdx].params ?? {}), wayId: way.id, wayTitle: way.title };

  const reflectionIdx =
    steps.length > 1
      ? (() => {
          for (let i = steps.length - 1; i >= 0; i--) {
            const k = String(steps[i].kind);
            if ((k === "reflection" || k === "journal") && i !== wayIdx) return i;
          }
          return Math.max(0, steps.length - 2);
        })()
      : steps.length - 1;
  if (reflectionIdx !== wayIdx) {
    steps[reflectionIdx].script = [way.mirrorPrompt, ...(steps[reflectionIdx].script ?? []).slice(0, 1)];
    steps[reflectionIdx].prompt = way.mirrorPrompt;
    steps[reflectionIdx].params = { ...(steps[reflectionIdx].params ?? {}), mirrorPrompt: way.mirrorPrompt };
  }

  const last = steps[steps.length - 1];
  last.script = [...(last.script ?? []), way.carryLine];
  if (!last.prompt || last.kind === "reflection") last.prompt = way.carryLine;
  last.params = { ...(last.params ?? {}), carryLine: way.carryLine };

  return {
    ...plan,
    steps,
    _meta: {
      ...(plan._meta ?? {}),
      wayId: way.id,
      wayTitle: way.title,
      wayStream: way.stream,
      wayFamily: way.familyLabel,
      mirrorPrompt: way.mirrorPrompt,
      carryLine: way.carryLine,
      observationBaselineSeconds: firstSeconds,
      consciousSessionId: plan._meta?.consciousSessionId ?? session?.id ?? null,
    },
  };
}
