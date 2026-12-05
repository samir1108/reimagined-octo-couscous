// ============================================================
// JOURNAL V12 — 300+ INNER EXPLORATION SYSTEM
// -------------------------------------------------------------
// Registry-driven architecture.
//
// There are NO hundreds of duplicated React components. Instead there is
// ONE data-driven registry (this file) and ONE interaction surface
// (ExplorationMethodPicker / InnerExplorerChat) that renders any method
// from the registry based on its interaction definition.
//
// Every method has:
//   - id        stable slug
//   - family    one of the 7 exploration families
//   - title     short, human title
//   - invitation one-line invitation shown before starting
//   - interaction how the method behaves (open_question | guided_steps |
//                 neti_neti | body_scan | timer | timeline | free_write |
//                 dialogue | reflection)
//   - steps / opening / guideNotes / tags
//
// Curated core methods are written by hand. Matrix families (e.g. "Observe
// an <emotion>") are generated from a shared matrix so each entry still
// carries a real, specific invitation and guide note. Nothing is random.
// ============================================================

import type { ExplorationFamily } from "@/types/journal";

export type ExplorationInteraction =
  | "open_question"
  | "guided_steps"
  | "neti_neti"
  | "body_scan"
  | "timer"
  | "timeline"
  | "free_write"
  | "dialogue"
  | "reflection";

export interface ExplorationMethod {
  id: string;
  family: ExplorationFamily;
  title: string;
  invitation: string;
  interaction: ExplorationInteraction;
  steps?: string[];
  opening?: string;
  guideNotes: string;
  tags: string[];
}

export interface ExplorationFamilyDef {
  id: ExplorationFamily;
  label: string;
  description: string;
  accent: string;
}

export const EXPLORATION_FAMILIES: ExplorationFamilyDef[] = [
  {
    id: "observation",
    label: "Observation",
    description: "Watch what arises — thought, emotion, sensation, reaction — without trying to change it.",
    accent: "text-sky-300",
  },
  {
    id: "self_inquiry",
    label: "Self-Inquiry",
    description: "Turn attention back to its source and ask what is actually true.",
    accent: "text-violet-300",
  },
  {
    id: "neti_neti",
    label: "Neti Neti",
    description: "Not this thought, not this emotion — discover what remains when you let go of what you identify with.",
    accent: "text-amber-300",
  },
  {
    id: "emotional",
    label: "Emotional Exploration",
    description: "Sit with an emotion, understand it, and trace its triggers.",
    accent: "text-rose-300",
  },
  {
    id: "cognitive",
    label: "Cognitive Exploration",
    description: "Examine the mind's patterns — beliefs, assumptions, loops, narratives.",
    accent: "text-emerald-300",
  },
  {
    id: "memory",
    label: "Memory Exploration",
    description: "Revisit, connect, and re-interpret memories with a lighter touch.",
    accent: "text-indigo-300",
  },
  {
    id: "integration",
    label: "Integration",
    description: "Carry what you've discovered into practice — and notice what changes.",
    accent: "text-amber-200",
  },
];

// ---------------------------------------------------------------------------
// Helper builders for matrix-generated methods. Each returns a fully-formed
// method with a specific invitation and guide note, so generated entries are
// still meaningful, not duplicated boilerplate.
// ---------------------------------------------------------------------------

function obs(id: string, title: string, invitation: string, notes: string, tags: string[], family: ExplorationFamily = "observation"): ExplorationMethod {
  return {
    id,
    family,
    title,
    invitation,
    interaction: "open_question",
    guideNotes: notes,
    tags,
  };
}

function guided(
  id: string,
  title: string,
  invitation: string,
  steps: string[],
  notes: string,
  tags: string[],
  family: ExplorationFamily = "observation",
): ExplorationMethod {
  return {
    id,
    family,
    title,
    invitation,
    interaction: "guided_steps",
    steps,
    guideNotes: notes,
    tags,
  };
}

function neti(id: string, title: string, invitation: string, notes: string, tags: string[]): ExplorationMethod {
  return {
    id,
    family: "neti_neti",
    title,
    invitation,
    interaction: "neti_neti",
    guideNotes: notes,
    tags,
  };
}

function inq(id: string, title: string, invitation: string, notes: string, tags: string[]): ExplorationMethod {
  return {
    id,
    family: "self_inquiry",
    title,
    invitation,
    interaction: "open_question",
    guideNotes: notes,
    tags,
  };
}

// ---------------------------------------------------------------------------
// A. OBSERVATION (~70)
// ---------------------------------------------------------------------------

const OBSERVED = [
  { id: "observe_breath", title: "Observe the Breath", invitation: "Rest attention on the body of the breath. Watch it arrive and leave, as is." },
  { id: "observe_tension", title: "Observe Tension", invitation: "Let attention settle on any held tension, and simply notice it." },
  { id: "observe_energy", title: "Observe Energy", invitation: "Notice where the body feels energized or drained, without trying to change it." },
  { id: "observe_mood_shift", title: "Observe a Mood Shift", invitation: "Watch the mood change as it happens, like clouds moving across a still sky." },
  { id: "observe_attention", title: "Observe Attention", invitation: "Follow the way attention moves from one thing to the next, gently." },
  { id: "observe_judgment", title: "Observe a Judgment", invitation: "Catch a judgment, and notice how the mind leans toward it — without acting on it." },
  { id: "observe_resistance", title: "Observe Resistance", invitation: "Notice what you are quietly pushing away, and soften the push." },
  { id: "observe_comfort", title: "Observe Comfort", invitation: "Watch what you lean into for comfort, and what you hold close." },
  { id: "observe_discomfort", title: "Observe Discomfort", invitation: "Meet the thing you'd rather not feel, and stay with it a little longer." },
  { id: "observe_urge", title: "Observe an Urge", invitation: "Notice the urge rising — and let it move through without acting." },
  { id: "observe_urge_to_avoid", title: "Observe Avoidance", invitation: "Notice what you want to avoid, and what avoidance is costing you." },
  { id: "observe_anticipation", title: "Observe Anticipation", invitation: "Watch the mind reaching toward the future, and notice the body's signal beneath it." },
  { id: "observe_memory_arising", title: "Observe a Memory Arising", invitation: "Let a memory surface, and watch it appear, hold, and dissolve." },
  { id: "observe_sound", title: "Observe Sound", invitation: "Listen to the nearest sound, and let it be the whole of your attention." },
  { id: "observe_sensation", title: "Observe a Sensation", invitation: "Pick one sensation in the body, and give it your full, gentle attention." },
  { id: "observe_sleep", title: "Observe Sleepiness", invitation: "Notice the heaviness and softness of tiredness, and let the mind stay awake to it." },
  { id: "observe_boredom", title: "Observe Boredom", invitation: "Sit with the dull ache of boredom, and ask what it is really reaching for." },
  { id: "observe_anger", title: "Observe Anger", invitation: "Let attention rest on the heat of anger, and watch its edges soften." },
  { id: "observe_anxiety", title: "Observe Anxiety", invitation: "Notice the texture of anxiety, and ask it what it is trying to protect." },
  { id: "observe_sadness", title: "Observe Sadness", invitation: "Let attention find the soft place of sadness, and stay." },
  { id: "observe_loneliness", title: "Observe Loneliness", invitation: "Meet the hollow ache of being alone, and stay without trying to fill it." },
  { id: "observe_joy", title: "Observe Joy", invitation: "Notice where joy lives in the body, and let it stay as long as it wants." },
  { id: "observe_gratitude", title: "Observe Gratitude", invitation: "Let a warm ache of gratitude rise, and rest in it without grasping." },
  { id: "observe_peace", title: "Observe Peace", invitation: "Rest in the stillness that is already here, and simply be at peace with it." },
  { id: "observe_fear_itself", title: "Observe Fear", invitation: "Meet the thing you fear most, and let attention hold it with an open hand." },
  { id: "observe_guilt", title: "Observe Guilt", invitation: "Notice the weight of guilt, and what it is asking you to repair." },
  { id: "observe_shame", title: "Observe Shame", invitation: "Let attention find the smallest, most hidden part of you, and hold it warmly." },
  { id: "observe_envy", title: "Observe Envy", invitation: "Notice the sting of envy, and what it is pointing toward that you long for." },
  { id: "observe_hope", title: "Observe Hope", invitation: "Notice the tender reaching of hope, and let it be, even beside uncertainty." },
  { id: "observe_confusion", title: "Observe Confusion", invitation: "Meet the fog of confusion, and let it be the path, not the enemy." },
  { id: "observe_longing", title: "Observe Longing", invitation: "Notice the ache of longing, and let it be a form of reaching rather than a wound." },
  { id: "observe_numbness", title: "Observe Numbness", invitation: "Meet the part that feels nothing, and stay with the tenderness beneath it." },
  { id: "observe_tenderness", title: "Observe Tenderness", invitation: "Let attention soften around whatever is most tender, and stay." },
  { id: "observe_pride", title: "Observe Pride", invitation: "Notice the warmth of pride, and what it is protecting." },
  { id: "observe_surprise", title: "Observe Surprise", invitation: "Notice the flicker of surprise, and what it revealed about what you expected." },
  { id: "observe_relief", title: "Observe Relief", invitation: "Notice when the body releases, and what it was holding before." },
  { id: "observe_disappointment", title: "Observe Disappointment", invitation: "Meet the gap between expectation and what is, and stay with the ache." },
  { id: "observe_excitement", title: "Observe Excitement", invitation: "Notice the restless energy of excitement, and let it move without chasing it." },
  { id: "observe_contentment", title: "Observe Contentment", invitation: "Rest in the quiet fullness of contentment, and let it be enough." },
  { id: "observe_the_hands", title: "Observe the Hands", invitation: "Let attention settle on the hands — their weight, warmth, and stillness." },
  { id: "observe_the_feet", title: "Observe the Feet", invitation: "Bring awareness to the feet, and feel the support rising up through them." },
  { id: "observe_the_heartbeat", title: "Observe the Heartbeat", invitation: "Sense the quiet pulsing of the heart, and let it hold the rhythm of attention." },
  { id: "observe_the_throat", title: "Observe the Throat", invitation: "Notice what the throat knows — the words held and the words unsaid." },
  { id: "observe_the_eyes", title: "Observe Closed Eyes", invitation: "Rest attention on the darkness behind closed eyes, and let vision dissolve inward." },
  { id: "observe_hearing", title: "Observe Hearing", invitation: "Let the ears receive sound without reaching for it — near, far, and the space between." },
  { id: "observe_hunger", title: "Observe Hunger", invitation: "Notice the mind's reaching toward the next thing, and what it thinks will fill it." },
  { id: "observe_speed", title: "Observe Speed", invitation: "Notice the pace of the mind — the hurry, the slowing, the stillness." },
  { id: "observe_wanting", title: "Observe Wanting", invitation: "Notice the wanting, and let it be seen without reaching." },
  { id: "observe_knowing", title: "Observe Knowing", invitation: "Notice the quiet 'I know this' — and ask what it is made of." },
  { id: "observe_forgetting", title: "Observe Forgetting", invitation: "Notice the moment a thought slips from attention, and watch what arrives next." },
  { id: "observe_self_image", title: "Observe the Self-Image", invitation: "Notice the image you hold of yourself, and watch it appear and change." },
  { id: "observe_not_knowing", title: "Observe Not Knowing", invitation: "Rest in the discomfort of not knowing, and let it be a doorway." },
];

const OBSEVED_CORE = [
  { id: "observe_thought", title: "Observe a Thought", invitation: "Let a thought arise, and watch it as an object — born, held, and passing." },
  { id: "observe_emotion", title: "Observe an Emotion", invitation: "Let an emotion arise, and watch it as an object — felt, held, and passing." },
  { id: "observe_reaction", title: "Observe a Reaction", invitation: "Notice the reaction before you act, and stay present to the pause." },
  { id: "observe_body", title: "Observe the Body", invitation: "Rest attention across the whole body, and notice what is already felt." },
  { id: "observe_impulse", title: "Observe an Impulse", invitation: "Notice the impulse before you follow it, and let it move through." },
  { id: "observe_desire", title: "Observe a Desire", invitation: "Let a desire surface, and watch what it reaches for without acting on it." },
  { id: "observe_the_observer", title: "Observe the Observer", invitation: "Turn attention back on itself, and ask who is watching this thought." },
  { id: "observe_without_judgment", title: "Observe Without Judgment", invitation: "Let everything be, exactly as it is, without labeling or changing a thing." },
  { id: "watch_thoughts_arise", title: "Watch Thoughts Arise", invitation: "Notice how a thought appears — before you can control it." },
  { id: "watch_thoughts_disappear", title: "Watch Thoughts Disappear", invitation: "Notice how a thought dissolves — and what remains when it is gone." },
  { id: "present_moment_observation", title: "Present-Moment Observation", invitation: "Rest in the simplicity of what is here, right now, without searching." },
];

const OBSERVED_METHODS = [
  ...OBSEVED_CORE,
  ...OBSERVED,
];

function buildObservationMethods(): ExplorationMethod[] {
  return OBSERVED_METHODS.map((method) => {
    const m = method as { id: string; title: string; invitation: string; steps?: string[] };
    if (m.steps) {
      return guided(
        m.id,
        m.title,
        m.invitation,
        m.steps,
        "Sit with the chosen object of observation. Notice it without trying to change it, and gently return when the mind wanders.",
        ["observation", "present-moment"],
        "observation",
      );
    }
    return obs(
      m.id,
      m.title,
      m.invitation,
      "Observe the chosen object with gentle, steady attention. Notice it as it is, without trying to fix, suppress, or become it.",
      ["observation"],
      "observation",
    );
  });
}

// ---------------------------------------------------------------------------
// B. SELF-INQUIRY (~55)
// ---------------------------------------------------------------------------

const INQUIRY_CORE = [
  { id: "who_am_i", title: "Who Am I?", invitation: "Rest in the question — who is it that is aware of this thought?" },
  { id: "what_am_i_experiencing", title: "What Am I Experiencing?", invitation: "Notice what is actually happening right now, before any story is added." },
  { id: "what_is_this_thought", title: "What Is This Thought?", invitation: "Look closely at the thought itself, and ask: what is this, really?" },
  { id: "what_is_behind_this_reaction", title: "What Is Behind This Reaction?", invitation: "Behind the reaction, what was the mind trying to protect or get?" },
  { id: "what_am_i_seeking", title: "What Am I Seeking?", invitation: "Notice what this seeking is reaching for, and let it rest there for a moment." },
  { id: "what_am_i_avoiding", title: "What Am I Avoiding?", invitation: "Meet the thing being quietly avoided, and ask what it would mean to stay with it." },
  { id: "what_is_actually_happening", title: "What Is Actually Happening?", invitation: "Strip away the interpretation, and name only what is undeniably happening." },
  { id: "difference_between_me_and_my_thought", title: "Me and My Thought", invitation: "If you are not the thought, then who is the one hearing it?" },
];

const INQUIRY_THIS_OBJECTS = [
  "emotion", "reaction", "urge", "fear", "desire", "pain", "sensation", "image",
  "voice", "story", "belief", "expectation", "judgment", "question", "memory",
  "identity", "role", "relationship", "need", "craving", "resistance", "numbness",
  "excitement", "peace", "confusion", "longing", "shame", "guilt", "envy", "hope",
  "sadness", "loneliness", "boredom", "nostalgia", "indecision", "procrastination",
  "laziness", "tiredness", "sleeplessness", "distraction", "a drawn boundary",
];

const INQUIRY_THIS_METHODS = INQUIRY_THIS_OBJECTS.map((o) => ({
  id: `what_is_this_${o}`,
  title: `What Is This ${capitalize(o)}?`,
  invitation: `Look at this ${o} — and ask, gently, what is it, really?`,
}));

const INQUIRY_WHO_ARE = [
  "aware", "watcher", "observer", "noticer", "one who feels", "one who thinks",
  "one who is changing", "the self", "the one who knows", "the chooser",
];

const INQUIRY_WHO_METHODS = INQUIRY_WHO_ARE.map((w) => ({
  id: `who_is_${w}`,
  title: `Who Is ${w} ?`,
  invitation: `If you are not the ${w} you usually name, then who is the one aware of ${w}ing?`,
}));

const INQUIRY_AM_I_AWARE = [
  "this thought", "this emotion", "this body", "this feeling", "this pain",
  "this fear", "this desire", "this story", "this memory", "this reaction",
];

const INQUIRY_AM_I_METHODS = INQUIRY_AM_I_AWARE.map((a) => ({
  id: `am_i_aware_of_${a.replace(/ /g, "_")}`,
  title: `Am I Aware of ${a[0].toUpperCase()}${a.slice(1)}?`,
  invitation: `Notice ${a} — and ask, is awareness already here, knowing it?`,
}));

const INQUIRY_MISC = [
  { id: "what_remains", title: "What Remains?", invitation: "Let go of everything you can let go of, and notice what is still here." },
  { id: "who_notices", title: "Who Is the One Who Notices?", invitation: "Notice that you can notice — and ask who is behind the noticing." },
  { id: "what_do_i_want_most", title: "What Do I Want Most?", invitation: "Beneath the wanting, what is the deepest wish asking to be met?" },
  { id: "what_would_remain", title: "What Would Remain?", invitation: "If everything that could pass did pass, what would stay unshaken?" },
  { id: "what_am_i_holding", title: "What Am I Holding?", invitation: "Notice what is being quietly held, and ask what would loosen it." },
  { id: "what_am_i_protecting", title: "What Am I Protecting?", invitation: "Meet the part being protected, and ask what it is most afraid of." },
  { id: "what_is_true_now", title: "What Is True Right Now?", invitation: "Name only what is undeniably true in this moment, before any judgment." },
  { id: "what_is_the_border", title: "What Is the Border?", invitation: "Notice the edge you draw around what is yours — and ask who drew it." },
  { id: "what_is_under_the_urgency", title: "What Is Under the Urgency?", invitation: "Notice the urgency, and ask what would happen if it were slightly less urgent." },
  { id: "what_is_under_the_compare", title: "What Is Under the Comparison?", invitation: "Notice the comparison, and ask what it is quietly asking for." },
  { id: "what_is_the_smallest_thing", title: "What Is the Smallest Thing?", invitation: "Notice what feels overwhelming, and ask: what is the one smallest, truest step?" },
  { id: "what_is_the_question_behind_the_question", title: "The Question Behind the Question", invitation: "Notice the question being asked, and ask: what question is it standing in for?" },
  { id: "what_is_the_real_want", title: "What Is the Real Wanting?", invitation: "Notice the wanting, and ask what it truly seeks beneath the specific shape it took." },
  { id: "what_does_this_moment_ask", title: "What Does This Moment Ask?", invitation: "Notice this moment, and ask what it is actually requiring of you." },
  { id: "what_does_the_younger_one_know", title: "What Does the Younger One Know?", invitation: "Notice the younger self within, and ask what they still cannot see." },
  { id: "who_is_quiet", title: "Who Is Quiet?", invitation: "Notice the quiet within, and ask: who is this, beneath all the movement?" },
];

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildSelfInquiryMethods(): ExplorationMethod[] {
  const all = [...INQUIRY_CORE, ...INQUIRY_THIS_METHODS, ...INQUIRY_WHO_METHODS, ...INQUIRY_AM_I_METHODS, ...INQUIRY_MISC];
  return all.map((m) =>
    inq(
      m.id,
      m.title,
      m.invitation,
      "Ask the question and let the mind look for itself. Do not supply an answer — let the question do the work. When a feeling or thought arises, turn toward it and ask again.",
      ["self-inquiry"],
    ),
  );
}

// ---------------------------------------------------------------------------
// C. NETI NETI (~40)
// ---------------------------------------------------------------------------

const NETI_NOT_OBJECTS: Array<{ obj: string; slug: string; label: string }> = [
  { obj: "this thought", slug: "this_thought", label: "Thought" },
  { obj: "this emotion", slug: "this_emotion", label: "Emotion" },
  { obj: "this reaction", slug: "this_reaction", label: "Reaction" },
  { obj: "these expectations", slug: "these_expectations", label: "Expectations" },
  { obj: "these memories", slug: "these_memories", label: "Memories" },
  { obj: "these roles", slug: "these_roles", label: "Roles" },
  { obj: "this body", slug: "this_body", label: "Body" },
  { obj: "this story", slug: "this_story", label: "Story" },
  { obj: "these beliefs", slug: "these_beliefs", label: "Beliefs" },
  { obj: "these relationships", slug: "these_relationships", label: "Relationships" },
  { obj: "these achievements", slug: "these_achievements", label: "Achievements" },
  { obj: "these failures", slug: "these_failures", label: "Failures" },
  { obj: "this past", slug: "this_past", label: "Past" },
  { obj: "this future", slug: "this_future", label: "Future" },
  { obj: "these labels", slug: "these_labels", label: "Labels" },
  { obj: "this identity", slug: "this_identity", label: "Identity" },
  { obj: "this personality", slug: "this_personality", label: "Personality" },
  { obj: "these desires", slug: "these_desires", label: "Desires" },
  { obj: "these fears", slug: "these_fears", label: "Fears" },
  { obj: "this conditioning", slug: "this_conditioning", label: "Conditioning" },
  { obj: "this nationality", slug: "this_nationality", label: "Nationality" },
  { obj: "this profession", slug: "this_profession", label: "Profession" },
  { obj: "these opinions", slug: "these_opinions", label: "Opinions" },
  { obj: "these possessions", slug: "these_possessions", label: "Possessions" },
  { obj: "this pain", slug: "this_pain", label: "Pain" },
  { obj: "this pleasure", slug: "this_pleasure", label: "Pleasure" },
  { obj: "this self-image", slug: "this_self_image", label: "Self-Image" },
  { obj: "this age", slug: "this_age", label: "Age" },
  { obj: "this gender", slug: "this_gender", label: "Gender" },
  { obj: "this language", slug: "this_language", label: "Language" },
  { obj: "this geography", slug: "this_geography", label: "Geography" },
  { obj: "this education", slug: "this_education", label: "Education" },
  { obj: "this wealth", slug: "this_wealth", label: "Wealth" },
  { obj: "this desire to be seen", slug: "this_desire_to_be_seen", label: "Desire to Be Seen" },
];

function buildNetiNetiMethods(): ExplorationMethod[] {
  const core = [
    { id: "explore_identification", title: "Explore Identification", invitation: "Notice what you have been taking to be yourself, and ask: am I this, or am I aware of it?" },
    { id: "explore_attachment", title: "Explore Attachment", invitation: "Notice what you are holding onto, and ask: if I let go, what is left that is still me?" },
    { id: "explore_sense_of_self", title: "Explore the Sense of Self", invitation: "Notice the sense of 'me' — and ask, who is holding this sense, and from where?" },
    { id: "not_this_not_this", title: "Explore I Am Not This, Not This", invitation: "Repeat the inquiry: I am not this thought, I am not this feeling — what is it that knows them?" },
    { id: "neti_neti_pure_awareness", title: "Rest as Pure Awareness", invitation: "Let go of everything you can name, and rest as the knowing that remains." },
    { id: "neti_neti_who_is_the_seeker", title: "Who Is the Seeker?", invitation: "Notice who is searching for the truth — and ask, who is the one searching?" },
  ];
  const matrix = NETI_NOT_OBJECTS.map((n) => ({
    id: `i_am_not_${n.slug}`,
    title: `I Am Not This ${n.label}`,
    invitation: `If you are not ${n.obj}, then who is the one who can point to it as 'this'?`,
  }));
  return [...core, ...matrix].map((m) =>
    neti(
      m.id,
      m.title,
      m.invitation,
      "This is an invitation to inquiry, not a way to suppress feeling. Gently point past the object to the aware presence that remains — the 'I am' that stays when all that can be seen is set aside.",
      ["neti-neti", "inquiry"],
    ),
  );
}

// ---------------------------------------------------------------------------
// D. EMOTIONAL (~45)
// ---------------------------------------------------------------------------

const EMOTIONAL_CORE = [
  { id: "explore_emotion", title: "Explore an Emotion", invitation: "Name the emotion that is present, and sit with it as it is." },
  { id: "understand_anger", title: "Understand Anger", invitation: "Meet anger, and ask what boundary or injustice it is pointing to." },
  { id: "explore_fear", title: "Explore Fear", invitation: "Sit with the fear, and ask what it is trying to protect you from." },
  { id: "explore_sadness", title: "Explore Sadness", invitation: "Let sadness be felt fully, and ask what it is a response to." },
  { id: "explore_loneliness", title: "Explore Loneliness", invitation: "Meet the ache of loneliness, and ask what it is truly reaching for." },
  { id: "explore_joy", title: "Explore Joy", invitation: "Notice joy, and ask what made it arise, and whether you can let it stay." },
  { id: "explore_gratitude", title: "Explore Gratitude", invitation: "Let gratitude rise, and ask what it reveals about what you already have." },
  { id: "emotional_contradictions", title: "Explore Emotional Contradictions", invitation: "Notice two feelings held at once, and ask what each one is trying to protect." },
  { id: "emotional_triggers", title: "Explore Emotional Triggers", invitation: "Notice the trigger, and ask what deeper need or wound it is touching." },
];

const EMOTIONAL_MORE = [
  ["anxiety", "the tightness of anxiety"],
  ["guilt", "the weight of guilt"],
  ["shame", "the hidden ache of shame"],
  ["envy", "the sting of envy"],
  ["hope", "the tender reaching of hope"],
  ["peace", "the stillness of peace"],
  ["confusion", "the fog of confusion"],
  ["longing", "the ache of longing"],
  ["numbness", "the emptiness of numbness"],
  ["boredom", "the dull ache of boredom"],
  ["awe", "the vastness of awe"],
  ["tenderness", "the soft ache of tenderness"],
  ["pride", "the warmth of pride"],
  ["surprise", "the flicker of surprise"],
  ["ambivalence", "the pull of ambivalence"],
  ["grief", "the heaviness of grief"],
  ["relief", "the release of relief"],
  ["disappointment", "the gap of disappointment"],
  ["excitement", "the restless energy of excitement"],
  ["contentment", "the quiet fullness of contentment"],
  ["disgust", "the rejection of disgust"],
  ["nostalgia", "the sweet ache of nostalgia"],
  ["inspiration", "the pull of inspiration"],
  ["vulnerability", "the open ache of vulnerability"],
];

function buildEmotionalMethods(): ExplorationMethod[] {
  const all = [...EMOTIONAL_CORE, ...EMOTIONAL_MORE.map(([n, d]) => ({ id: `explore_${n}`, title: `Explore ${capitalize(n)}`, invitation: `Sit with ${d}, and ask what it is trying to tell you.` } as const))];
  return all.map((m) =>
    guided(
      m.id,
      m.title,
      m.invitation,
      [
        `Notice ${(m.title.includes("Anger") ? "anger" : m.title.split(" ").pop() ?? "it").toLowerCase()} as it is, without trying to change it.`,
        "Where does it live in the body? Notice its texture, weight, and temperature.",
        "What is it trying to protect, reach, or tell you?",
        "Stay with it a little longer, and let it teach you what it can.",
      ],
      "Sit with the chosen emotion with kindness. Let it be felt without judgment, and ask what it is trying to protect, reach, or reveal.",
      ["emotional"],
      "emotional",
    ),
  );
}

// ---------------------------------------------------------------------------
// E. COGNITIVE (~55)
// ---------------------------------------------------------------------------

const COGNITIVE_CORE = [
  { id: "repeated_thinking", title: "Repeated Thinking", invitation: "Notice the thought that keeps circling back, and ask what it is trying to solve." },
  { id: "mental_narratives", title: "Mental Narratives", invitation: "Watch the story the mind keeps telling, and ask who it is trying to be." },
  { id: "belief_exploration", title: "Belief Exploration", invitation: "Notice a belief you hold, and ask: how true is it, and where did it come from?" },
  { id: "assumption_mapping", title: "Assumption Mapping", invitation: "Notice the assumption behind the feeling, and ask: what would change if it were false?" },
  { id: "internal_conflict", title: "Internal Conflict", invitation: "Notice the two parts pulling in different directions, and ask what each one wants." },
  { id: "comparison_loops", title: "Comparison Loops", invitation: "Notice the comparison, and ask what standard is being applied, and by whom." },
  { id: "expectations", title: "Expectations", invitation: "Notice the expectation behind the disappointment, and ask what it is protecting." },
  { id: "attention_patterns", title: "Attention Patterns", invitation: "Notice where attention keeps landing, and ask what it is trying to avoid being still with." },
];

const COGNITIVE_PATTERNS = [
  ["thought_deconstruction", "Thought Deconstruction", "Look at the thought, and ask: can I test it for reality?"],
  ["is_this_thought_true", "Is This Thought True?", "Notice the thought, and ask: can I touch the floor with it being true?"],
  ["evidence_check", "Evidence Check", "Notice the thought, and ask: what evidence supports it, and what contradicts it?"],
  ["worst_case", "Worst Case", "Notice the worry, and ask: what is the absolute worst that could happen, and could you still cope?"],
  ["fortune_telling", "Fortune Telling", "Notice the prediction, and ask: is this a fact, or a feeling dressed as one?"],
  ["mind_reading", "Mind Reading", "Notice the assumption about another's mind, and ask: what else could be true?"],
  ["labeling", "Labeling", "Notice the label, and ask: am I confusing a description with the whole truth?"],
  ["all_or_nothing", "All or Nothing", "Notice the either/or, and ask: is there a middle that is being left out?"],
  ["personalization", "Personalization", "Notice who is being blamed, and ask: what else could explain this?"],
  ["should_statements", "Should-Statements", "Notice the 'should', and ask: whose voice is this, and what loosens its grip?"],
  ["emotional_reasoning", "Emotional Reasoning", "Notice the feeling presented as fact, and ask: is a feeling the same as a truth?"],
  ["discounting_positives", "Discounting the Positive", "Notice what is being brushed aside, and ask: what would it change to notice it?"],
  ["rumination_loop", "Rumination Loop", "Notice the replay, and ask: what would I do differently if the mind stopped circling?"],
  ["worry_loop", "Worry Loop", "Notice the worry, and ask: is this entirely under my control, or partly not?"],
  ["analysis_paralysis", "Analysis Paralysis", "Notice the need to be certain, and ask: what would change with a good enough answer?"],
  ["future_catastrophizing", "Future Catastrophizing", "Notice the worst case, and ask: how likely, really, and how would I meet it?"],
  ["inner_critic_dialogue", "Inner Critic Dialogue", "Notice the voice of criticism, and ask: whose standards is it borrowing?"],
  ["mental_time_travel", "Mental Time Travel", "Notice the mind leaping to the future, and ask: what is true right now, beside the prediction?"],
  ["decision_paralysis", "Decision Paralysis", "Notice the need to choose perfectly, and ask: what is a good enough next step?"],
  ["regret_replay", "Regret Replay", "Notice the replay of the past, and ask: what would I do differently with the benefit of now?"],
  ["anticipation_loop", "Anticipation Loop", "Notice the anticipation, and ask: is the mind's picture the same as reality?"],
  ["narrative_rewrite", "Narrative Rewrite", "Notice the story you tell, and ask: what is another honest way to frame this?"],
  ["belief_origin", "Belief Origin", "Notice the belief, and ask: when first did I learn this about myself?"],
  ["core_belief", "Core Belief", "Notice the deepest assumption, and ask: is this a fact, or a conclusion drawn long ago?"],
  ["values_clarification", "Values Clarification", "Notice what you are reaching for, and ask: is this really mine, or borrowed?"],
  ["priority_sort", "Priority Sort", "Notice what demands attention, and ask: what matters most, here and now?"],
  ["attention_narrowing", "Attention Narrowing", "Notice how attention narrows to threat, and ask: what else is present that is being missed?"],
  ["catastrophe_proximity", "Proximity of Catastrophe", "Notice how near the worst case feels, and ask: how far away is it, actually?"],
  ["past_replay", "Past Replay", "Notice the replay of what happened, and ask: does replaying it change anything now?"],
  ["future_owe", "The Future Debt", "Notice the future being held as a debt, and ask: what does this tomorrow actually require of me?"],
  ["perfection_gap", "The Perfection Gap", "Notice the distance between what is and what should be, and ask: who set that distance?"],
  ["comparison_axis", "The Axis of Comparison", "Notice the axis you measure yourself along, and ask: who chose it?"],
  ["fairness_accounting", "Fairness Accounting", "Notice the internal ledger of what you deserve, and ask: who is keeping the books?"],
  ["tribal_belonging", "Belonging Accounting", "Notice the weighing of whether you belong, and ask: what would it take to stop counting?"],
  ["motivation_dependence", "Motivation Dependence", "Notice the wait for motivation, and ask: what could move without it?"],
  ["certainty_need", "Certainty Need", "Notice the pull toward certainty, and ask: could a good-enough answer do?"],
  ["past_self_prison", "Past Self Prison", "Notice the sentence you've given yourself, and ask: could the verdict be re-examined?"],
  ["future_fiction", "Future Fiction", "Notice the story about how it will go, and ask: how much of this is written already?"],
  ["identity_prediction", "Identity Prediction", "Notice the prediction about who you'll be, and ask: how might this story already be out of date?"],
];

function buildCognitiveMethods(): ExplorationMethod[] {
  const all = [...COGNITIVE_CORE, ...COGNITIVE_PATTERNS.map(([id, title, invitation]) => ({ id, title, invitation }))];
  return all.map((m) =>
    guided(
      m.id,
      m.title,
      m.invitation,
      [
        "Notice the pattern as it is, without trying to fix or judge it.",
        "What is the mind quietly assuming, and what does it take for granted?",
        "Ask a gentle question that might loosen its grip, and notice what shifts.",
        "Let the mind reframe itself — you do not need to force a new answer.",
      ],
      "Examine the mind's pattern with curiosity, not to eliminate it but to understand it. The mind's own inquiry loosens the grip.",
      ["cognitive"],
      "cognitive",
    ),
  );
}

// ---------------------------------------------------------------------------
// F. MEMORY (~30)
// ---------------------------------------------------------------------------

const MEMORY_CORE = [
  { id: "revisit_memory", title: "Revisit a Memory", invitation: "Let a memory surface, and visit it with the wisdom you hold now, not then." },
  { id: "connect_past_present", title: "Connect Past and Present", invitation: "Notice a current feeling, and ask: what older moment does it resemble?" },
  { id: "recurring_memories", title: "Explore Recurring Memories", invitation: "Notice the memory that keeps returning, and ask what it keeps asking you to notice." },
  { id: "similar_experiences", title: "Discover Similar Experiences", invitation: "Notice this experience, and ask: have I felt something like this before?" },
  { id: "changing_interpretations", title: "Explore Changing Interpretations", invitation: "Notice how your reading of a memory has shifted, and ask what changed." },
];

const MEMORY_MORE = [
  ["earliest_memory", "Earliest Memory", "the earliest memory the mind offers, and what it reveals about the young self"],
  ["memory_emotion", "Memory Emotion", "the feeling held inside a memory, and what it is still trying to resolve"],
  ["memory_body", "Memory & the Body", "how a memory lives in the body, and what it is still protecting"],
  ["memory_lesson", "Memory Lesson", "the lesson a memory keeps offering, and whether it has been learned"],
  ["memory_pattern", "Memory Pattern", "the recurring pattern a memory is trying to teach"],
  ["memory_relationship", "Memory & Relationship", "how an old relationship shapes how you are relating now"],
  ["memory_self_image", "Memory & Self-Image", "how a memory built the image you hold of yourself"],
  ["memory_reframe", "Memory Reframe", "a gentler, more honest way to read a memory you once found painful"],
  ["gratitude_memory", "Gratitude Memory", "a memory worth being grateful for, and why it matters"],
  ["difficult_memory", "Difficult Memory", "a difficult memory held with kindness, and what it is asking"],
  ["memory_integration", "Memory Integration", "letting a memory settle into the wider story of you"],
  ["what_memory_returns", "What the Memory Returns", "what keeps returning to a memory, and why it matters now"],
  ["who_i_was", "Who I Was", "the person you were, and what has changed since"],
  ["who_i_am", "Who I Am Now", "who you are now, beside the story of who you used to be"],
];

function buildMemoryMethods(): ExplorationMethod[] {
  const all = [...MEMORY_CORE, ...MEMORY_MORE.map(([id, title, invitation]) => ({ id, title, invitation }))];
  return all.map((m) =>
    guided(
      m.id,
      m.title,
      m.invitation,
      [
        "Let the memory surface gently, and rest your attention there.",
        "Notice what you felt then, and what you feel now — the same, or different?",
        "Ask: what would the wiser, kinder you say to the younger self?",
        "Notice if anything softens, shifts, or becomes clearer.",
      ],
      "Revisit a memory with a wiser, kinder presence than the one that lived it. The memory is the same; the self that holds it has grown.",
      ["memory"],
      "memory",
    ),
  );
}

// ---------------------------------------------------------------------------
// G. INTEGRATION (~35)
// ---------------------------------------------------------------------------

const INTEGRATION_CORE = [
  { id: "what_did_i_discover", title: "What Did I Discover?", invitation: "Notice what surfaced, and let the discovery be stated plainly, without defense." },
  { id: "what_changed", title: "What Changed?", invitation: "Compare now to before, and notice what shifted, honestly." },
  { id: "what_do_i_want_to_practice", title: "What Do I Want to Practice?", invitation: "Notice the smallest next step that feels true, and let it be enough." },
  { id: "what_can_i_observe_tomorrow", title: "What Can I Observe Tomorrow?", invitation: "Notice one thing to keep an eye on, and let it be a quiet curiosity, not a task." },
  { id: "what_remains_unclear", title: "What Remains Unclear?", invitation: "Notice what is still a question, and let it stay open without forcing an answer." },
];

const INTEGRATION_MORE = [
  ["daily_reflection", "Daily Reflection", "close the day with a gentle look at what unfolded"],
  ["weekly_review", "Weekly Review", "turn back the week, and notice the quiet threads that kept returning"],
  ["discovery_journal", "Discovery Journal", "carry the day's discoveries in one honest sentence"],
  ["one_question_to_carry", "One Question to Carry", "let one question travel with you into the day"],
  ["intention_setting", "Intention Setting", "set one quiet intention, not as a task but as a direction"],
  ["practice_tracker", "Practice Tracker", "notice which practices returned, and how they landed"],
  ["closing_ritual", "Closing Ritual", "close this exploration with a gesture of gratitude toward yourself"],
  ["integration_note", "Integration Note", "write back to yourself what you want to remember"],
  ["insight_into_practice", "Insight into Practice", "turn one insight into a small, honest action"],
  ["what_to_release", "What to Release", "notice what you can set down, and let it go without force"],
  ["what_to_invite", "What to Invite", "notice one quality you want to allow in, and how it might arrive"],
  ["one_small_thing", "One Small Thing", "let one small thing carry the whole of what you've learned"],
];

function buildIntegrationMethods(): ExplorationMethod[] {
  const all = [...INTEGRATION_CORE, ...INTEGRATION_MORE.map(([id, title, invitation]) => ({ id, title, invitation }))];
  return all.map((m) =>
    guided(
      m.id,
      m.title,
      m.invitation,
      [
        "Notice what has been discovered in this exploration.",
        "What, honestly, has changed — in the body, the mind, or the way things look?",
        "What is one small, true next step you could take today?",
        "Notice what remains open, and let it rest as a question rather than a problem.",
      ],
      "Carry what has been discovered into practice. Integration is gentle: one small, honest step, and the patience to notice what changes.",
      ["integration"],
      "integration",
    ),
  );
}

// ---------------------------------------------------------------------------
// Assemble the full registry.
// ---------------------------------------------------------------------------

export const EXPLORATION_METHODS: ExplorationMethod[] = [
  ...buildObservationMethods(),
  ...buildSelfInquiryMethods(),
  ...buildNetiNetiMethods(),
  ...buildEmotionalMethods(),
  ...buildCognitiveMethods(),
  ...buildMemoryMethods(),
  ...buildIntegrationMethods(),
];

export function getExplorationMethod(id: string): ExplorationMethod | undefined {
  return EXPLORATION_METHODS.find((m) => m.id === id);
}

export function methodsByFamily(family: ExplorationFamily): ExplorationMethod[] {
  return EXPLORATION_METHODS.filter((m) => m.family === family);
}

export function searchExplorations(query: string): ExplorationMethod[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return EXPLORATION_METHODS.filter(
    (m) =>
      m.id.includes(q) ||
      m.title.toLowerCase().includes(q) ||
      m.invitation.toLowerCase().includes(q) ||
      m.tags.some((t) => t.includes(q)),
  );
}

export const EXPLORATION_METHOD_COUNT = EXPLORATION_METHODS.length;