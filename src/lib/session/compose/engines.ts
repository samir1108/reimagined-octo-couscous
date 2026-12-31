/**
 * The twelve composition engines.
 *
 * Each engine is a way of working: it owns a set of catalog widgets, a shell
 * step kind, and the copy it hands back. Nothing here calls an LLM — a session
 * built entirely from engines is already valid, and the AI only rewrites this
 * copy afterwards.
 *
 * Every widget id below is a live catalog row. The `ENGINE_WIDGETS` export is
 * used by tests to fail the build if an id ever moves.
 */

import { getStepWidget, STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { v2WidgetIdsForEngines } from "@/lib/session-shell/widgets/v2Bridge";
import type { WidgetEngine } from "@/lib/session-shell/widgets/types";
import { pick, pickFresh, seedString } from "./seededRandom";
import { selectWidgetForContext } from "./selection";
import type {
  SlotContext,
  SlotRole,
  StepDraft,
  StepEngine,
  StepEngineId,
} from "./types";
import type { StepKind } from "@/lib/session-shell/types";

interface CopyLines {
  title: string[];
  script: string[];
  prompt: string[];
  why: string[];
}

interface EngineDef {
  id: StepEngineId;
  label: string;
  slots: SlotRole[];
  widgets: readonly string[];
  kind: StepKind;
  /** Widget ids whose shell kind differs from the engine default. */
  kindFor?: Record<string, StepKind>;
  /** 1–5 ceiling per role; the reader's own intensity caps it further. */
  effort: Partial<Record<SlotRole, 1 | 2 | 3 | 4 | 5>>;
  lines: Partial<Record<SlotRole, CopyLines>>;
}

const DEFAULT_LINES: CopyLines = {
  title: ["One practice"],
  script: [
    "Set up so the practice is easy to begin.",
    "Do the practice itself, at the pace that is honest for today.",
    "Stop while it is still working, not after it stops.",
  ],
  prompt: ["Take this at the pace that fits today."],
  why: ["This step does the work the sitting is for."],
};

function fitSeconds(slot: number, preferred: number): number {
  const target = Math.max(30, Math.min(1800, Math.round(slot / 15) * 15));
  if (preferred > 0) {
    const agreeable = preferred >= target * 0.5 && preferred <= target * 1.6;
    if (agreeable) return Math.max(30, Math.min(1800, Math.round(preferred / 15) * 15));
  }
  return target;
}

function capIntensity(engine: 1 | 2 | 3 | 4 | 5, reader: number): 1 | 2 | 3 | 4 | 5 {
  const value = Math.min(engine, Math.max(1, Math.min(5, Math.round(reader) || 1)));
  return value as 1 | 2 | 3 | 4 | 5;
}

function defineEngine(def: EngineDef): StepEngine {
  return {
    id: def.id,
    label: def.label,
    slots: def.slots,
    widgets: def.widgets,
    kind: def.kind,
    supports(role) {
      return def.slots.includes(role);
    },
    generate(ctx) {
      const lines = def.lines[ctx.role] ?? DEFAULT_LINES;
      const seed = `${ctx.seed}|${ctx.index}|${def.id}|${ctx.role}`;
      // Arc-level widget exclusions (e.g. breath holds on sleep/grounding
      // arcs) are enforced here, at pick time — a pool may mix them in via
      // catalog expansion, and prompt copy alone never stopped a pick.
      const excluded = ctx.excludeWidgetEngines?.length ? new Set(ctx.excludeWidgetEngines) : null;
      const pool = excluded
        ? def.widgets.filter((id) => !excluded.has(getStepWidget(id)?.engine ?? ""))
        : def.widgets;
      const widgetId = selectWidgetForContext(pool.length > 0 ? pool : def.widgets, ctx, seed);
      const widget = getStepWidget(widgetId);
      const kind = def.kindFor?.[widgetId] ?? def.kind;
      const effort = capIntensity(def.effort[ctx.role] ?? 2, ctx.intensity);
      const seconds = fitSeconds(ctx.seconds, widget?.durationSeconds ?? 0);
      const last = ctx.index === ctx.total - 1;

      // Blog knowledge: when a concept matched, the opening and closing lines
      // carry the thread this sitting is grounded in (every engine benefits).
      const baseWhy = last ? `${pick(lines.why, seed)} It closes the sitting.` : pick(lines.why, seed);
      // Blog knowledge: note + a citable source on the opening/closing step.
      const citationTitle = (ctx.index === 0 || last) ? ctx.knowledgeCitations?.[0]?.title ?? null : null;
      const knowledgePart = ctx.knowledgeNote
        ? citationTitle
          ? `${ctx.knowledgeNote} (source: ${citationTitle})`
          : ctx.knowledgeNote
        : citationTitle
          ? `Grounded in the essay "${citationTitle}".`
          : null;
      const whyForYou = knowledgePart
        ? `${baseWhy} ${knowledgePart}`.slice(0, 200)
        : baseWhy;

      return {
        engine: def.id,
        widgetId,
        role: ctx.role,
        kind,
        title: pick(lines.title, seed),
        script: [...lines.script],
        prompt: pick(lines.prompt, seed),
        whyForYou,
        seconds,
        intensity: effort,
        keystone: ctx.total <= 3 ? ctx.index === ctx.total - 1 : undefined,
        safety: widget?.note,
      };
    },
  };
}

/**
 * Build the widget pool for a composition engine.
 *
 * Sessions use the atomic v2 widgets exclusively. The legacy v1 curated and
 * generated widgets are never offered for a new sitting; if a v2 pool is
 * ever empty for an engine (no v2 interaction matches), the engine falls back
 * to its v1 pool so a sitting is still produced rather than a broken step.
 */
function withCatalog(curated: readonly string[], engines: readonly WidgetEngine[]): string[] {
  const v2 = v2WidgetIdsForEngines(engines);
  if (v2.length > 0) return v2;
  const seen = new Set(curated);
  const extra = STEP_WIDGETS.filter(
    (widget) => engines.includes(widget.engine) && !seen.has(widget.id),
  ).map((widget) => widget.id);
  return [...curated, ...extra];
}

const OBSERVATION = defineEngine({
  id: "observation",
  label: "Witnessing",
  slots: ["settle", "explore", "practice"],
  widgets: withCatalog([
    "open_observation_attention",
    "thought_label_thought",
    "observe_silence",
    "observe_return",
    "observe_gap",
    "observe_breath_natural",
    "observe_reaction",
    "observe_story",
    "observe_judgment",
    "observe_memory",
    "observe_uncertainty",
    "breath_natural",
    "sound_observation_sound",
    "sense_nature",
  ], ["observation", "timer"]),
  kind: "witness",
  effort: { settle: 1, explore: 2, practice: 2 },
  lines: {
    settle: {
      title: ["Let the room settle", "Arrive and watch"],
      script: [
        "Sit and let the body find its own weight before anything is asked of it.",
        "Watch what is loudest right now, without following it anywhere.",
        "If nothing needs doing, notice that too.",
      ],
      prompt: ["What is loudest right now.", "What is here once nothing is demanded of it."],
      why: ["A sitting that starts by watching starts honest."],
    },
    explore: {
      title: ["Watch what appears", "Notice one thing", "The passing event"],
      script: [
        "Notice one thing that is actually present: a sound, a sensation, a thought.",
        "Watch it change shape without naming it or repairing it.",
        "When it goes, let it go, and notice what is here next.",
      ],
      prompt: ["What is actually present, before it gets a name.", "What changed while you watched."],
      why: ["Experiences seen as events stop behaving like commands."],
    },
    practice: {
      title: ["Pure watching", "Just noticing"],
      script: [
        "Give the whole sitting to watching, with nothing to fix.",
        "When a judgment arrives, label it and come back to the watching.",
        "Rest in the noticing rather than looking for a result.",
      ],
      prompt: ["What the watching itself is like.", "What appears when nothing is demanded of the mind."],
      why: ["The witness is the one part of this the reader can keep."],
    },
  },
});

const INQUIRY = defineEngine({
  id: "inquiry",
  label: "Inquiry",
  slots: ["explore", "practice", "choose"],
  widgets: withCatalog([
    "self_inquiry_thought",
    "inquiry_watcher",
    "inquiry_belief",
    "inquiry_desire",
    "inquiry_fear",
    "inquiry_choice",
    "inquiry_control",
    "inquiry_uncertainty",
    "inquiry_role",
    "inquiry_name",
  ], ["inquiry"]),
  kind: "contemplation",
  effort: { explore: 3, practice: 3, choose: 2 },
  lines: {
    explore: {
      title: ["Hold one question", "Before the answer"],
      script: [
        "Take one question and hold it without hurrying toward an answer.",
        "Look at what is directly here: the body's response, the pull, the resistance.",
        "Let not-knowing stay as a complete answer.",
      ],
      prompt: ["What is true before the question gets answered.", "What does the body do with this question."],
      why: ["A held question reorganises what the reader already believes."],
    },
    practice: {
      title: ["The long question"],
      script: [
        "Ask the question once, then spend most of the practice in the asking.",
        "Each time an answer appears, look at who took it as an answer.",
        "Close without a conclusion; carry the question instead.",
      ],
      prompt: ["Who is asking.", "What remains when the answer is set aside."],
      why: ["The question is the practice; an answer would only end it."],
    },
    choose: {
      title: ["What can be chosen", "The space before acting"],
      script: [
        "Name what is actually inside your control here, and what is not.",
        "Notice the gap between the impulse and the action.",
        "Choose one thing inside that gap, however small.",
      ],
      prompt: ["What is honestly yours to choose.", "What would you do if nothing needed proving."],
      why: ["Choice reappears once the reader sees what was never theirs."],
    },
  },
});

const REFLECTION = defineEngine({
  id: "reflection",
  label: "Reflection",
  slots: ["explore", "express", "choose", "integrate"],
  widgets: withCatalog([
    "mind_fact_story",
    "mind_evidence",
    "mind_alternative",
    "mind_prediction",
    "mind_assumption",
    "mind_critic",
    "mind_perspective",
    "integration_pattern",
    "session_reflection_choice",
    "sense_memory_place",
  ], ["reflection","rating","writing"]),
  kind: "reflection",
  effort: { explore: 2, express: 2, choose: 2, integrate: 1 },
  lines: {
    explore: {
      title: ["Fact and story", "What the thought assumes"],
      script: [
        "Write the thought as plainly as it actually sounds.",
        "Separate the fact underneath it from the meaning added later.",
        "Note what evidence supports it, and what evidence complicates it.",
      ],
      prompt: ["What is the fact, and what is the story around it.", "What would have to be true for this thought to hold."],
      why: ["Thoughts examined as claims lose much of their authority."],
    },
    express: {
      title: ["Say it plainly", "Write what happened"],
      script: [
        "Describe the event in two lines, with no interpretation yet.",
        "Add the part that is your own: the reaction, the want, the part you played.",
        "Leave it on the page rather than carrying it forward.",
      ],
      prompt: ["What happened, in one honest line.", "What was mine in it."],
      why: ["Saying it plainly is what makes it examineable."],
    },
    choose: {
      title: ["One reading, one action", "What this asks of you"],
      script: [
        "Look at the thought or event from the other person's position.",
        "Choose one reading you can live with, without forcing certainty.",
        "Name the smallest action that follows from it.",
      ],
      prompt: ["What is the other person's reading of the same event.", "What would you do if you were not defending a position."],
      why: ["One honest alternative reading loosens a fixed story."],
    },
    integrate: {
      title: ["The pattern", "What you now see"],
      script: [
        "Name the pattern you can see now that you could not an hour ago.",
        "Mark the place it shows up, so it can be noticed tomorrow.",
        "Let one line carry into the rest of the day.",
      ],
      prompt: ["The pattern I can see now is…", "Where I would notice it tomorrow."],
      why: ["A named pattern is a pattern that can be met."],
    },
  },
});

const EXPLORATION = defineEngine({
  id: "exploration",
  label: "Exploration",
  slots: ["explore", "express"],
  widgets: withCatalog([
    "sense_peripheral",
    "sense_object",
    "sense_light_shadow",
    "sense_imagery_place",
    "write_metaphor",
    "observe_seeing",
    "sense_future_rehearsal",
    "sense_nature",
  ], ["visualization","observation","audio","guided"]),
  kind: "noticing",
  effort: { explore: 1, express: 2 },
  lines: {
    explore: {
      title: ["Look again", "Fresh eyes"],
      script: [
        "Take one ordinary thing and look at it as if you had never seen it.",
        "Notice colour, shape, texture, and movement before the name arrives.",
        "Stay with it for a while without explaining it.",
      ],
      prompt: ["What do I see before I know what it is.", "What is ordinary here that I have stopped noticing."],
      why: ["Seeing afresh is how a tired practice gets its newness back."],
    },
    express: {
      title: ["Make something small", "One image, one line"],
      script: [
        "Describe what is here as an image, a metaphor, or a sketch.",
        "Let it be rough; nothing here is being judged.",
        "Keep one piece of it, however small.",
      ],
      prompt: ["What does this look like if I draw it.", "What is the strangest true thing about this."],
      why: ["A small thing made is worth more than a big thing planned."],
    },
  },
});

const MAPPING = defineEngine({
  id: "mapping",
  label: "Mapping",
  slots: ["arrive", "explore", "practice"],
  widgets: withCatalog([
    "body_scan_sensation",
    "body_contact_sensation",
    "body_posture",
    "emotion_body_link",
    "mind_loop_map",
    "breath_body_map",
    "body_tension",
    "body_boundary",
    "body_seat",
    "body_needs",
    "arrival_posture",
    "body_ground_close",
  ], ["body_map","checklist"]),
  kind: "body_scan",
  effort: { arrive: 1, explore: 2, practice: 2 },
  lines: {
    arrive: {
      title: ["Find the body first", "Set up the body"],
      script: [
        "Choose how the body will be held for the next few minutes.",
        "Make one adjustment so it can stay still without effort.",
        "Confirm you can stop at any point.",
      ],
      prompt: ["How do I want to sit, stand, or lie for this.", "What does the body need before we start."],
      why: ["A sitting that starts in the body does not lose it later."],
    },
    explore: {
      title: ["Where this lives", "Map the sensation"],
      script: [
        "Find where the feeling is located in the body, and its rough shape.",
        "Notice temperature, weight, and whether it moves or holds still.",
        "Say nothing about what it means yet.",
      ],
      prompt: ["Where in the body is this, and what size is it.", "Does it move, or does it stay."],
      why: ["A located feeling is easier to stay with than a story about one."],
    },
    practice: {
      title: ["Travel the body", "Scan and soften"],
      script: [
        "Move attention through the body slowly, one region at a time.",
        "Where you find holding, soften it on the exhale rather than forcing it.",
        "If a region is number, note that instead of looking harder.",
      ],
      prompt: ["Which region is holding the most.", "What softens without being forced."],
      why: ["The body keeps records the mind has stopped reading."],
    },
  },
});

const SIMULATION = defineEngine({
  id: "simulation",
  label: "Simulation",
  slots: ["express", "choose"],
  widgets: withCatalog([
    "write_unsent_letter",
    "sense_future_rehearsal",
    "write_voice_note",
    "conversation_request",
    "conversation_perspective",
    "conversation_pause",
    "write_image",
  ], ["writing","visualization"]),
  kind: "free_write",
  effort: { express: 3, choose: 2 },
  lines: {
    express: {
      title: ["Rehearse it here", "The sentence, unsent"],
      script: [
        "Write the sentence you have not been able to say, in full.",
        "Keep it true and keep it short; do not add what you cannot stand behind.",
        "Leave it unsent while you notice what it cost to write.",
      ],
      prompt: ["What have I not been able to say.", "What is the truest version of it, in one line."],
      why: ["Said here, on paper, it can be said again where it matters."],
    },
    choose: {
      title: ["Run it once in the mind", "One safe step"],
      script: [
        "Imagine the moment in detail: the room, the words, the first reaction.",
        "Notice where it becomes unsafe or dishonest, and stop the rehearsal there.",
        "Choose one real step that is small enough to take today.",
      ],
      prompt: ["What is the smallest real step here.", "Where would I need to stop."],
      why: ["Rehearsing safely decides far more than deciding twice."],
    },
  },
});

const PRACTICE = defineEngine({
  id: "practice",
  label: "Practice",
  slots: ["settle", "explore", "practice"],
  widgets: withCatalog([
    "breath_comfortable_pace",
    "breath_long_exhale",
    "breath_hum",
    "breath_sigh",
    "breath_natural",
    "breath_nostril",
    "breath_belly",
    "breath_exhale",
    "breath_count_to_ten",
    "japa_breath",
    "breath_anchor_switch",
    "breath_walking",
    "breath_mantra",
    "japa_count_effort",
    "japa_soham",
    "japa_silent",
  ], ["breath","breath_hold","jap","guided","timer","ambient"]),
  kind: "breathwork",
  kindFor: {
    japa_count_effort: "mantra",
    japa_soham: "mantra",
    japa_silent: "mantra",
  },
  effort: { settle: 1, explore: 1, practice: 3 },
  lines: {
    settle: {
      title: ["Let the breath settle itself", "One easy breath"],
      script: [
        "Do not change the breath yet. Find it where it already is.",
        "Take one comfortable breath if you want to, or none.",
        "Let the exhale finish on its own, without pushing it.",
      ],
      prompt: ["Where is the breath easiest to feel.", "What happens if nothing is changed."],
      why: ["The breath settles fastest when it is left alone."],
    },
    explore: {
      title: ["Count ten", "Follow one breath"],
      script: [
        "Count ten breaths, then start again at one.",
        "If the count is lost, begin at one without treating it as a failure.",
        "After the count, follow only the sensation for the rest of the step.",
      ],
      prompt: ["Where do I lose the count.", "What the breath is like without the counting."],
      why: ["A simple count gives restless attention something honest to hold."],
    },
    practice: {
      title: ["Steady the breath", "Repetition"],
      script: [
        "Set the pace described in the practice and hold it without strain.",
        "Stop the moment it becomes effort rather than rhythm.",
        "Rest afterwards and notice what the nervous system does with the quiet.",
      ],
      prompt: ["What is the honest pace for today.", "What changes when it stops."],
      why: ["Rhythm is the fastest way to change a state, and the easiest to overdo."],
    },
  },
});

const DIALOGUE = defineEngine({
  id: "dialogue",
  label: "Dialogue",
  slots: ["express", "choose"],
  widgets: withCatalog([
    "conversation_listen",
    "conversation_reflect_back",
    "conversation_curiosity",
    "conversation_assumption",
    "conversation_shared_goal",
    "conversation_thanks",
    "conversation_support",
    "conversation_debrief",
  ], ["writing","selection","guided","dialogue_video"]),
  kind: "reflection",
  effort: { express: 2, choose: 2 },
  lines: {
    express: {
      title: ["Say it to them first", "One honest sentence"],
      script: [
        "Speak the sentence as you would say it to them, out loud or written in full.",
        "Keep it about what happened and what you need, without blame.",
        "Notice the urge to add an apology or an excuse, and let it pass.",
      ],
      prompt: ["What do I actually need to say.", "What would I say if I were not defending myself."],
      why: ["Words rehearsed in private are calmer in the room."],
    },
    choose: {
      title: ["Listen, then answer", "What they needed"],
      script: [
        "Recall what they said last, in their own terms, before your reply.",
        "Name what they may have needed underneath the complaint.",
        "Choose one sentence that answers that, not the surface demand.",
      ],
      prompt: ["What were they actually asking for.", "What can I honestly offer."],
      why: ["Answering the need under the complaint is what changes the conversation."],
    },
  },
});

const LEARNING = defineEngine({
  id: "learning",
  label: "Learning",
  slots: ["explore", "choose", "integrate"],
  widgets: withCatalog([
    "neti_neti_attention",
    "mind_question",
    "write_lesson",
    "mind_focus",
    "sense_memory_place",
    "integration_question",
    "write_question",
  ], ["reflection","writing","guided"]),
  kind: "wisdom-read",
  effort: { explore: 2, choose: 2, integrate: 1 },
  lines: {
    explore: {
      title: ["Not this, not that", "Examine one claim"],
      script: [
        "Take one idea you have been carrying about yourself.",
        "Test it as a claim: what is the evidence, what complicates it, what would change it.",
        "Do not settle for a replacement idea either.",
      ],
      prompt: ["What am I certain of here, and how confident am I.", "What would change if this were false."],
      why: ["Testing a claim is how information turns into seeing."],
    },
    choose: {
      title: ["What follows from this", "One honest answer"],
      script: [
        "Name what this sitting has actually established, in one line.",
        "Separate it from what you only suspect.",
        "Mark the question that stays open.",
      ],
      prompt: ["What did I learn here, and what am I only guessing.", "What question stays open."],
      why: ["Knowing the difference between knowledge and suspicion is the lesson."],
    },
    integrate: {
      title: ["What I learned", "Carry the lesson"],
      script: [
        "Write the one line worth remembering from this sitting.",
        "Note the situation where it would actually change something.",
        "Leave the rest behind.",
      ],
      prompt: ["The thing worth remembering is…", "Where it would change what I do."],
      why: ["A lesson without a place to land is only a good feeling."],
    },
  },
});

const INTEGRATION = defineEngine({
  id: "integration",
  label: "Integration",
  slots: ["arrive", "choose", "integrate"],
  widgets: withCatalog([
    "arrival_intention",
    "arrival_anchor",
    "arrival_need",
    "arrival_goal",
    "arrival_readiness",
    "action_next_step",
    "action_two_minutes",
    "action_value",
    "action_habit_cue",
    "action_rest",
    "integration_close",
    "write_one_line",
    "integration_bookmark",
    "integration_next_seed",
    "integration_phrase",
    "action_if_then",
  ], ["intention","selection","checklist","writing"]),
  kind: "plan",
  effort: { arrive: 1, choose: 2, integrate: 1 },
  lines: {
    arrive: {
      title: ["Name what you are bringing", "Set one intention"],
      script: [
        "Choose one quality to bring to the next few minutes.",
        "Choose one thing you want left out of it, if there is one.",
        "Neither choice can be wrong; both can be changed.",
      ],
      prompt: ["What do I want to bring into this.", "What do I want to leave outside it."],
      why: ["A sitting that names its own starting point can be honest about its end."],
    },
    choose: {
      title: ["One next step", "What you will actually do"],
      script: [
        "Choose one concrete action, small enough to finish today.",
        "Attach it to a moment you know will happen.",
        "Name what would get in the way, and what you will do then.",
      ],
      prompt: ["The one thing I will do is…", "When exactly will I do it."],
      why: ["A step small enough to finish is the only kind that survives."],
    },
    integrate: {
      title: ["Seal the sitting", "One line into the day"],
      script: [
        "Write the one line you want to keep from this sitting.",
        "Name the ordinary moment you will carry it into.",
        "Close here; nothing else needs deciding.",
      ],
      prompt: ["The line I want to keep is…", "The moment I will carry it into is…"],
      why: ["What is not written down is lost before the day ends."],
    },
  },
});

const BODY = defineEngine({
  id: "body",
  label: "Body",
  slots: ["settle", "explore", "practice"],
  widgets: withCatalog([
    "body_scan_sensation",
    "body_shoulders",
    "body_jaw",
    "body_palms",
    "body_stretch",
    "body_movement_contrast",
    "move_weight_shift",
    "body_appreciation",
    "move_mindful_walk",
    "body_orientation",
    "body_hands",
  ], ["observation","guided","body_map","timer","walk"]),
  kind: "body_scan",
  kindFor: {
    move_weight_shift: "movement",
    move_mindful_walk: "walking",
  },
  effort: { settle: 1, explore: 1, practice: 2 },
  lines: {
    settle: {
      title: ["Let the weight go", "Drop into the body"],
      script: [
        "Feel the points of contact and let them carry the whole weight.",
        "Release the jaw, then the shoulders, then the hands.",
        "Let the body go heavier than it usually is.",
      ],
      prompt: ["Where am I still holding myself up.", "What happens when the weight is allowed down."],
      why: ["The body cannot settle while the mind keeps deciding for it."],
    },
    explore: {
      title: ["What the body is doing", "Feel it before naming it"],
      script: [
        "Notice one sensation fully before you name it.",
        "Follow where it goes as you keep attention on it.",
        "If there is nothing, notice the absence rather than searching harder.",
      ],
      prompt: ["What does this actually feel like, in plain words.", "Where does it go when I stay with it."],
      why: ["Direct sensation is the one thing the mind cannot argue with."],
    },
    practice: {
      title: ["Move, then rest", "One movement"],
      script: [
        "Make one slow movement and feel all of it happen.",
        "Stop and notice what the movement left behind.",
        "Repeat only if the body wants to.",
      ],
      prompt: ["Which movement the body is asking for.", "What is left after I stop."],
      why: ["The body finishes what the mind has been circling for hours."],
    },
  },
});

const EMOTION = defineEngine({
  id: "emotion",
  label: "Emotion",
  slots: ["explore", "express", "practice"],
  widgets: withCatalog([
    "emotion_noticing_emotion",
    "emotion_intensity",
    "emotion_wave",
    "emotion_self_metta",
    "emotion_compassion",
    "emotion_self_forgiveness",
    "emotion_name_allow",
    "gratitude_detail_effort",
    "emotion_common",
    "rest_day_unload",
  ], ["emotion","rating","guided","writing"]),
  kind: "loving_kindness",
  kindFor: {
    gratitude_detail_effort: "gratitude",
    rest_day_unload: "free_write",
  },
  effort: { explore: 2, express: 3, practice: 2 },
  lines: {
    explore: {
      title: ["Name the weather", "What is being felt"],
      script: [
        "Name the feeling in one word, without explaining the cause.",
        "Notice where it is in the body and how strong it is.",
        "Let it be there; you are only looking at it.",
      ],
      prompt: ["What is the emotional weather, in one word.", "How strong is it, and where does it sit."],
      why: ["Naming a feeling precisely reduces its grip on the rest of the sitting."],
    },
    express: {
      title: ["Let it be there", "Allow the feeling"],
      script: [
        "Stop trying to change the feeling and let it be exactly as it is.",
        "Breathe around it rather than through it.",
        "If it becomes too much, open your eyes and ground.",
      ],
      prompt: ["What happens when I stop pushing it away.", "What it needs from me right now."],
      why: ["A feeling allowed is a feeling that moves on its own."],
    },
    practice: {
      title: ["Kindness, unprompted", "Offer something"],
      script: [
        "Offer one phrase of kindness to yourself, without requiring belief in it.",
        "Then offer one to someone close, then to someone you do not know.",
        "Notice the resistance and let it be, rather than arguing with it.",
      ],
      prompt: ["What do I need to hear from myself right now.", "What phrase would I offer a friend."],
      why: ["Warmth offered without reward is the practice."],
    },
  },
});

/** All twelve engines, in a stable order. */
export const STEP_ENGINES: StepEngine[] = [
  OBSERVATION,
  INQUIRY,
  REFLECTION,
  EXPLORATION,
  MAPPING,
  SIMULATION,
  PRACTICE,
  DIALOGUE,
  LEARNING,
  INTEGRATION,
  BODY,
  EMOTION,
];

export function getEngine(id: StepEngineId): StepEngine {
  const engine = STEP_ENGINES.find((candidate) => candidate.id === id);
  if (!engine) throw new Error(`compose: unknown engine "${id}"`);
  return engine;
}

export function enginesFor(role: SlotRole, ctx: { avoidEngines?: StepEngineId[] } = {}): StepEngine[] {
  const avoid = new Set(ctx.avoidEngines ?? []);
  return STEP_ENGINES.filter((engine) => engine.supports(role) && !avoid.has(engine.id));
}

export const ENGINE_IDS: StepEngineId[] = STEP_ENGINES.map((engine) => engine.id);

/** Used by tests: every widget id an engine claims must be a live catalog row. */
export function allEngineWidgetIds(): string[] {
  return Array.from(new Set(STEP_ENGINES.flatMap((engine) => [...engine.widgets])));
}

/** A fresh pick for an engine, honouring what the sitting already used. */
export function freshPick<T>(items: readonly T[], used: readonly T[], seed: string): T {
  return pickFresh(items, used as readonly string[], seed) as T;
}

export { seedString };