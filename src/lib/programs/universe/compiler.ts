/**
 * Program Compiler — turns a raw UniverseSession into a deep, runnable sitting.
 *
 * Every step leaves the compiler with:
 *   · a 4-part beat script (arrive → practice → your duty → close)
 *   · effort, cues, misconception, what-you-may-notice, if/then contingencies
 *   · easier/deeper variations, safety, done-when, pitfalls, aftercare
 *   · spaced review: every 4th sitting repeats an earlier keystone practice
 *
 * Deterministic: the same program id always compiles to the same arc.
 */

import { ALL_ATOMS } from "../atoms";
import type {
  GuidanceBeat,
  GuidanceIfThen,
  GuidanceVariation,
  StepGuidance,
} from "@/lib/session-shell/types";
import {
  buildProgramSessions,
  buildSessionSteps,
  type UniverseProgram,
  type UniverseSession,
  type UniverseSessionStep,
} from "./index";

export interface CompiledStep extends UniverseSessionStep {
  guidance: StepGuidance;
}

export interface CompiledSession extends UniverseSession {
  steps: CompiledStep[];
  /** True when this sitting repeats an earlier keystone practice. */
  review: boolean;
  /** The atom repeated for spaced review, when `review` is true. */
  reviewAtomId?: string;
}

export interface CompiledArc {
  program: UniverseProgram;
  sessions: CompiledSession[];
  totalSteps: number;
  totalMinutes: number;
  reviewSessions: number;
}

/* ─────────────────────────── BANKS ─────────────────────────── */

interface CategoryGuide {
  misconception: string;
  notice: string[];
  ifThen: Array<[string, string]>;
  pitfalls: string[];
  doneWhen: string;
}

const G = (
  misconception: string,
  notice: string[],
  ifThen: Array<[string, string]>,
  pitfalls: string[],
  doneWhen: string,
): CategoryGuide => ({ misconception, notice, ifThen, pitfalls, doneWhen });

const CATEGORY_GUIDE: Record<string, CategoryGuide> = {
  teaching: G(
    "That you have to remember the story.",
    ["A line of it stays without effort", "The mind argues with the point", "You want to tell someone"],
    [["The story feels abstract", "Bring it to the one task in front of you today."]],
    ["Treating it as entertainment", "Collecting ideas instead of sitting with one"],
    "one sentence from it returns to you later in the day",
  ),
  "wisdom-read": G(
    "That reading is the practice.",
    ["A phrase catches you and slows the eyes", "You want to argue or agree", "You re-read the same line"],
    [["The words blur", "Read one line aloud, then close the page and sit."]],
    ["Reading fast to finish", "Turning the verse into a slogan"],
    "you have sat with one line long enough for it to stop being text",
  ),
  neuroscience: G(
    "That the brain fact is the experience.",
    ["You notice the named system in the body", "The explanation gives you distance", "You want to share it"],
    [["It feels like homework", "Ask: where in my body is this true right now?"]],
    ["Learning it instead of feeling it", "Using the science as a shield"],
    "you can point to the sensation the idea describes",
  ),
  framework: G(
    "That the map is the territory.",
    ["You start labelling your experience", "Part of the model fits", "Part of it does not"],
    [["The model does not fit", "Keep what fits; put the rest down without a fight."]],
    ["Forcing your life into the diagram", "Confusing clarity with change"],
    "the frame helps you see one real choice more clearly",
  ),
  breathwork: G(
    "That you must force the breath.",
    ["The shoulders drop", "A sigh arrives on its own", "The belly moves before the chest"],
    [["You feel dizzy or lightheaded", "Stop, breathe naturally, and let the room settle."], ["The mind races", "Let the exhale be longer than the inhale."]],
    ["Straining for a full count", "Keeping the same rhythm when the body objects"],
    "the breath has been followed without forcing it",
  ),
  "body-scan": G(
    "That you have to feel something special.",
    ["A part of the body answers unexpectedly", "One region is numb", "The jaw lets go"],
    [["You cannot feel a region", "Simply rest attention there without needing a sensation."], ["Sleepiness arrives", "Open the eyes halfway and sit upright."]],
    ["Hunting for sensations", "Judging the numb places"],
    "you have visited the body as it is, without adding a story",
  ),
  kriya: G(
    "That more force is more cleansing.",
    ["A wave of heat or tingling", "The breath wants a pause", "The face softens afterwards"],
    [["It feels too intense", "Halve the count and keep the rest."]],
    ["Pushing past strain", "Mistaking sensation for progress"],
    "the practice ended without strain, and the body feels lighter",
  ),
  movement: G(
    "That the movement must look like a pose.",
    ["A joint moves easier than before", "One side is different from the other", "The breath deepens"],
    [["You feel pain, not stretch", "Shorten the range and stop there."]],
    ["Bouncing into a stretch", "Comparing yourself to a picture"],
    "the body moved at the speed of the breath",
  ),
  mudra: G(
    "That the hand must do it perfectly.",
    ["The fingers warm", "The breath ties to the gesture", "The hands feel heavy"],
    [["You lose the gesture", "Return to it with the next breath; nothing is lost."]],
    ["Gripping the fingers hard", "Waiting for a special feeling"],
    "the gesture was held with a soft hand",
  ),
  mantra: G(
    "That the mantra must be loud or perfect.",
    ["The word sounds on its own", "The rhythm outlasts the intention", "A wave of silence arrives"],
    [["The mind wanders", "Return to the sound — every return is one repetition."], ["It becomes mechanical", "Whisper the word once more, slowly."]],
    ["Chasing a trance", "Straining the throat"],
    "the sound repeated and the attention came back each time it left",
  ),
  meditation: G(
    "That a quiet mind means success.",
    ["The breath grows subtle", "Thoughts look farther away", "You notice you were gone"],
    [["The mind will not settle", "Sit with the restlessness; it too is seen."], ["You become drowsy", "Sit tall and open the eyes a little."]],
    ["Fighting thoughts", "Deciding after two minutes that it is not working"],
    "you sat the whole time and returned each time you noticed",
  ),
  witness: G(
    "That the witness is something you become.",
    ["A thought is seen without being followed", "A gap opens", "The one who watches feels closer than you thought"],
    [["You get pulled in", "Notice that you were pulled in — that noticing is the witness."]],
    ["Trying to watch yourself", "Judging what appears"],
    "you watched something move without becoming it",
  ),
  observation: G(
    "That observing changes what you observe, and so it is wrong.",
    ["The senses brighten", "You notice more than you did a minute ago", "The naming slows down"],
    [["Labels crowd in", "Let the label come and go, then return to the bare sensation."]],
    ["Naming everything", "Comparing this minute to another"],
    "you noticed without acting on what appeared",
  ),
  concentration: G(
    "That a wandering mind is a failure.",
    ["The object sharpens", "A floating edge of attention", "You notice how soon you leave"],
    [["The mind jumps away", "Bring it back to the same place rather than a new one."]],
    ["Changing objects when bored", "Holding with tension"],
    "you returned to the same place each time you noticed you had left",
  ),
  "self-inquiry": G(
    "That an answer will arrive as a thought.",
    ["The question feels alive in the chest", "Answers come and fail", "The sense of 'I' looks subtler"],
    [["The question brings fear", "Stop asking and rest attention in the feet and breath."], ["The question goes cold", "Ask it once more, softly, affectionately."]],
    ["Answering with a memory", "Hunting for an experience"],
    "the question was held without closing it",
  ),
  contemplation: G(
    "That you must solve the question.",
    ["The question turns over slowly", "A quiet space opens", "You see both sides"],
    [["You are arguing with yourself", "Put the question in one sentence and let it rest."]],
    ["Seeking a verdict", "Talking to yourself about the question"],
    "you sat with the question and it sat with you",
  ),
  journal: G(
    "That the writing has to be good.",
    ["A line you did not plan", "The hand slows and the breath deepens", "The truth surfaces last"],
    [["The page is blank", "Write the first honest word, then the next."], ["You want to tidy it", "Keep writing past the pause."]],
    ["Editing while writing", "Writing for an audience"],
    "something true is on the page",
  ),
  "voice-journal": G(
    "That you must speak beautifully.",
    ["The voice lowers", "A sentence surprises you", "The pause after the answer"],
    [["You don't know what to say", "Speak the question aloud and stay with silence."]],
    ["Performing for yourself", "Answering too quickly"],
    "you heard your own answer without interrupting it",
  ),
  "ifs-parts": G(
    "That the critical part must be silenced.",
    ["Two voices inside", "One part wants attention", "A younger self shows up"],
    [["The part overwhelms", "Place a hand on the body and return to the breath."]],
    ["Fighting a part", "Becoming only one part"],
    "you listened to a part without being run by it",
  ),
  "somatic-release": G(
    "That tension equals trauma and must be forced out.",
    ["The body shakes or sighs", "Warmth or looseness", "Emotion moves with it"],
    [["Emotion floods", "Stop the movement, feel the feet, breathe slowly."]],
    ["Forcing a release", "Naming every sensation as a diagnosis"],
    "the body let go of a little something without being forced",
  ),
  "emotion-naming": G(
    "That naming makes the feeling go away.",
    ["The feeling becomes clearer", "A second feeling beneath the first", "The body softens slightly"],
    [["The naming feels wrong", "Use a simple word — 'unsettled' will do."]],
    ["Explaining the feeling instead of naming it", "Judging the feeling"],
    "the feeling was named and allowed to stay for a moment",
  ),
  "shadow-work": G(
    "That you must become the thing you condemn.",
    ["An uncomfortable recognition", "A milder version of the shadow", "The desire to look away"],
    [["Shame rises", "Stop, breathe, and remember the practice is to see, not to condemn."]],
    ["Finding a dramatic confession", "Using the work to punish yourself"],
    "you saw the pattern without turning away and without obeying it",
  ),
  "guru-dialogue": G(
    "That you have to speak well.",
    ["The answer comes as you write", "You want to argue", "The question changes"],
    [["It feels forced", "Ask the one question you have not said aloud."]],
    ["Waiting for the perfect reply", "Taking the answer as final"],
    "you asked one honest question and listened",
  ),
  council: G(
    "That you must pick the council member you like.",
    ["The voices disagree", "One line stays", "You notice your own counsel"],
    [["All voices sound the same", "Give each voice a different body — where does it sit?"]],
    ["Picking a side before hearing", "Letting one voice drown the rest"],
    "the council spoke and you listened to all of them",
  ),
  "guide-chat": G(
    "That the guide should solve it for you.",
    ["A new angle appears", "You push back", "The problem shrinks"],
    [["It feels like a loop", "Write the next question you would ask."]],
    ["Asking in order to avoid answering", "Treating the guide as an oracle"],
    "you left the exchange with one clear next question",
  ),
  "micro-act": G(
    "That a small act does not count.",
    ["A small resistance, then a decision", "The act is simpler than imagined", "The pull of postponing"],
    [["You 'forget'", "Shrink the act until it is impossible to fail."]],
    ["Choosing too big", "Waiting for the mood"],
    "one real act was done or scheduled with a time",
  ),
  "speech-vow": G(
    "That a vow must be grand.",
    ["The mind argues", "The difficulty of a simple promise", "The clarity of the words"],
    [["You want to add a condition", "Say the vow shorter than you would like."]],
    ["Making a vow you cannot keep", "Saying it without listening"],
    "one clear vow was spoken and heard",
  ),
  detox: G(
    "That a physical rule is a spiritual achievement.",
    ["A craving, then a pause", "The hand goes to the empty place", "A small relief"],
    [["You break it", "Begin the window again at the next breath — the point is the noticing."]],
    ["Turning it into an identity", "Shaming yourself after a slip"],
    "you noticed the pull and chose not to follow it once",
  ),
  "ai-mirror": G(
    "That the mirror is judging you.",
    ["The pattern looks obvious", "You want to disagree", "One detail is truer than expected"],
    [["It misses the mark", "Take the one word that stung and keep it."]],
    ["Accepting it too quickly", "Rejecting it too quickly"],
    "you saw a pattern in your own acting",
  ),
  "loop-confront": G(
    "That the loop is entirely your fault.",
    ["The cycle becomes visible", "The moment before it starts", "A new choice appears"],
    [["You feel stuck", "Find only the first thirty seconds of the loop."]],
    ["Blaming yourself", "Resolving to never repeat it"],
    "you saw the loop start, once, before stepping in",
  ),
  ritual: G(
    "That the gesture is only symbol.",
    ["The body responds", "The room feels different", "A sense of before-and-after"],
    [["It feels hollow", "Perform it a little slower, as if you meant it."]],
    ["Rushing the gesture", "Making it decorative"],
    "a gesture was made and the day had an edge on either side",
  ),
};

const DEFAULT_GUIDE = G(
  "That the step has to produce a special experience.",
  ["Something shifts slightly", "The mind wanders, then returns"],
  [["It feels pointless", "Stay for one more breath, then the point will show itself."]],
  ["Straining for results", "Judging the quiet"],
  "the step was done as given, without demanding a result",
);

/** The level line — the heart of the karma-yoga level, carried into every step. */
const LEVEL_LINE: Record<number, string> = {
  1: "One clean act is enough — do it for its own sake, with no audience in mind.",
  2: "This is your own duty — you are not borrowing someone else's work.",
  3: "Full effort, zero claim. Do the work, then set the fruit down.",
  4: "Meet gain and loss with the same face; neither is the meaning of the work.",
  5: "This act is an offering — the doing itself is the altar.",
  6: "Do it for the whole, not for the ledger. No one needs to see it.",
  7: "The hands move; no 'I' owns the action. Let it happen through you.",
};

const PATH_CARRY: Record<string, string> = {
  "karma-yoga": "Offer the next task before you start it.",
  "self-inquiry": "Keep the question warm through one ordinary task.",
  observation: "Catch one moment today of watching before acting.",
  devotion: "Say the name once when the day gets loud.",
  meditation: "Return to the anchor for one breath in the middle of the day.",
  pranayama: "Take one long exhale whenever the chest tightens.",
  jnana: "Carry one sentence and test it against real life.",
  mantra: "Let the phrase walk with you for the next hour.",
  "neti-neti": "When a label lands on you, say softly: not this.",
  silence: "Leave one three-minute hole in the day with nothing in it.",
};

/* ─────────────────────────── COMPILE ─────────────────────────── */

const ATOM_INDEX = new Map(ALL_ATOMS.map((a) => [a.id, a]));

function intensityToEffort(intensity: "gentle" | "balanced" | "fierce" | undefined): 1 | 2 | 3 | 4 | 5 {
  if (intensity === "fierce") return 4;
  if (intensity === "balanced") return 3;
  return 2;
}

function guidanceFor(
  program: UniverseProgram,
  session: UniverseSession,
  step: UniverseSessionStep,
): StepGuidance {
  const atom = ATOM_INDEX.get(String(step.params?.atomId ?? ""));
  const guide = (atom ? CATEGORY_GUIDE[atom.category] : undefined) ?? DEFAULT_GUIDE;
  const levelLine = LEVEL_LINE[program.karmaLevel] ?? LEVEL_LINE[3];
  const scriptBeats = atom?.script ?? [];
  const practiceDetail = scriptBeats[0] ?? step.prompt;

  const beats: GuidanceBeat[] = [
    {
      title: "Arrive",
      detail:
        `Sit or stand where you will not be disturbed. Let the weight drop into the ground. ` +
        `This is sitting ${session.index} of ${program.sessionCount} for the ${program.professionLabel.toLowerCase()} — ${session.phase}.`,
      seconds: 20,
      narration: "Let the weight of the body drop. This sitting belongs to your own duty.",
    },
    {
      title: atom?.label ?? step.title,
      detail: practiceDetail,
      seconds: Math.round(step.durationSeconds / 2),
      narration: practiceDetail,
    },
  ];
  if (scriptBeats[1]) {
    beats.push({
      title: "Hold the thread",
      detail: scriptBeats[1],
      seconds: Math.round(step.durationSeconds / 2),
      narration: scriptBeats[1],
    });
  }
  beats.push({
    title: "Your duty",
    detail: `Bring to mind one real task in front of you as a ${program.professionLabel.toLowerCase()}. ${levelLine}`,
    seconds: 30,
    narration: levelLine,
  });
  beats.push({
    title: "Close",
    detail: `${PATH_CARRY[program.path] ?? "Carry it lightly."} Then take one slow breath and open the eyes.`,
    seconds: 15,
    narration: "Take one slow breath. Carry it lightly.",
  });

  const ifThen: GuidanceIfThen[] = guide.ifThen.map(([when, then]) => ({ when, then }));
  const variations: GuidanceVariation[] = [
    {
      label: "Easier",
      detail: `Shorten the sitting to ${Math.max(1, Math.round(step.est_minutes * 0.6))} min and do only the first half of the practice.`,
    },
    {
      label: "Deeper",
      detail: `Stay a few minutes beyond the timer and keep the level line longer: ${levelLine}`,
    },
  ];

  return {
    summary: `${atom?.label ?? step.title} — ${step.prompt}. Held in the ${program.traditionLabel} way for the ${program.professionLabel.toLowerCase()} (${program.karmaLevelName}).`,
    beats,
    effort: intensityToEffort(atom?.intensity),
    cues: [step.prompt],
    misconception: guide.misconception,
    whatYouMayNotice: guide.notice,
    ifThen,
    variations,
    safety: atom?.category === "breathwork"
      ? ["Stop and breathe naturally if dizzy or lightheaded. Never force a hold."]
      : ["Stop if this feels unsafe in the body; ground in the feet and breath."],
    doneWhen: guide.doneWhen,
    pitfalls: guide.pitfalls,
    after: {
      journalPrompt: `What did ${program.karmaLevelName.toLowerCase()} ask of you as a ${program.professionLabel.toLowerCase()} today?`,
      carryIntoDay: PATH_CARRY[program.path],
      restNote: "If this sat deep, take one slow breath before standing.",
    },
  };
}

/** Compile one session: steps (with guidance) + spaced-review insertion. */
export function compileSession(
  program: UniverseProgram,
  session: UniverseSession,
  allSessions?: UniverseSession[],
): CompiledSession {
  const base = buildSessionSteps(program, session);
  const steps: CompiledStep[] = base.map((step) => ({
    ...step,
    guidance: guidanceFor(program, session, step),
  }));

  // Spaced review: every 4th sitting after the first 2 repeats an earlier
  // keystone atom from three sittings back.
  const review = session.index >= 4 && (session.index - 1) % 4 === 0;
  let reviewAtomId: string | undefined;
  if (review) {
    const earlier = (allSessions ?? buildProgramSessions(program))[session.index - 4];
    const earlierStep = earlier ? buildSessionSteps(program, earlier).find((s) => s.keystone) : undefined;
    if (earlierStep && !steps.some((s) => s.params?.atomId === earlierStep.params?.atomId)) {
      reviewAtomId = String(earlierStep.params?.atomId ?? "");
      steps.push({
        ...earlierStep,
        keystone: false,
        whyForYou: `Spaced review — return to ${earlierStep.title}`,
        guidance: guidanceFor(program, session, earlierStep),
      });
    }
  }

  return { ...session, steps, review, reviewAtomId };
}

/** Compile the whole arc: 1–100 sessions, every step deep. */
export function compileProgramArc(program: UniverseProgram): CompiledArc {
  const raw = buildProgramSessions(program);
  const sessions = raw.map((s) => compileSession(program, s, raw));
  return {
    program,
    sessions,
    totalSteps: sessions.reduce((n, s) => n + s.steps.length, 0),
    totalMinutes: sessions.reduce((n, s) => n + s.targetMinutes, 0),
    reviewSessions: sessions.filter((s) => s.review).length,
  };
}
