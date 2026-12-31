import type {
  PracticeDomainDef,
  PracticeStageDef,
  PracticeWidgetKind,
  PracticeLevel,
} from "./types";

type DomainSeed = {
  number: number;
  name: string;
  objective: string;
  widget?: PracticeWidgetKind;
};

type FamilySeed = {
  id: string;
  name: string;
  familyObjective: string;
  widget: PracticeWidgetKind;
  domains: DomainSeed[];
};

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const ACTIONS: Record<PracticeLevel, string[]> = {
  L0: [
    "Notice {c} once today.",
    "Describe {c} without judgment.",
    "Explore one simple {c} exercise.",
    "Observe how {c} appears in your day.",
    "Record one honest experience of {c}.",
  ],
  L1: [
    "Practise {c} daily for one week.",
    "Build a simple {c} routine.",
    "Identify one obstacle to {c}.",
    "Track {c} in a short journal.",
    "Repeat one basic {c} exercise.",
  ],
  L2: [
    "Apply {c} in a challenging situation.",
    "Compare two approaches to {c}.",
    "Use {c} in a real conversation.",
    "Notice repeating patterns in {c}.",
    "Deepen {c} with a longer practice.",
  ],
  L3: [
    "Practise {c} under mild pressure.",
    "Design a weekly {c} challenge.",
    "Explain one idea about {c}.",
    "Review feedback about {c}.",
    "Integrate {c} into a difficult task.",
  ],
  L4: [
    "Create a personal framework for {c}.",
    "Study advanced {c} concepts.",
    "Evaluate your progress in {c}.",
    "Adapt {c} to changing conditions.",
    "Guide someone else in {c}.",
  ],
  L5: [
    "Build a long-term {c} practice.",
    "Create a portfolio of {c}.",
    "Evaluate {c} over ninety days.",
    "Integrate {c} into all areas of life.",
    "Teach {c} to another person.",
  ],
};

const LEVEL_NAMES: Record<PracticeLevel, string> = {
  L0: "Beginner: Awareness",
  L1: "Foundation: Routine",
  L2: "Developing: Application",
  L3: "Intermediate: Integration",
  L4: "Advanced: Mastery",
  L5: "Integrative: Transmission",
};

function makeStages(domainName: string): PracticeStageDef[] {
  const lower = domainName.toLowerCase();
  const concepts = [
    `${lower} basics`,
    `everyday ${lower}`,
    `${lower} under pressure`,
    `${lower} with others`,
    `teaching ${lower}`,
  ];
  return (["L0", "L1", "L2", "L3", "L4", "L5"] as PracticeLevel[]).map((level) => ({
    level,
    name: LEVEL_NAMES[level],
    focus: ACTIONS[level][0].replace("{c}", concepts[0]),
    practices: concepts.map((concept) => ACTIONS[level][concepts.indexOf(concept)].replace("{c}", concept)),
  }));
}

function buildFamily(seed: FamilySeed): PracticeDomainDef[] {
  return seed.domains.map((domain) => {
    const metrics = [
      `${domain.name} awareness`,
      "Practice consistency",
      "Self-observation",
      "Integration",
      "Confidence",
    ];
    return {
      id: `${seed.id}_${String(domain.number).padStart(3, "0")}`,
      number: domain.number,
      slug: slug(domain.name),
      name: domain.name,
      family: seed.name,
      familyId: seed.id,
      objective: domain.objective,
      widget: domain.widget ?? seed.widget,
      stages: makeStages(domain.name),
      metrics,
    };
  });
}

const SEEDS: FamilySeed[] = [
  {
    id: "awareness-consciousness",
    name: "Awareness & Consciousness Intelligence",
    familyObjective: "Cultivate direct awareness of experience, attention and the observing self.",
    widget: "observation",
    domains: [
      { number: 1, name: "Self-Awareness Intelligence", objective: "Notice thoughts, feelings, body and behaviour as they arise." },
      { number: 2, name: "Attention Intelligence", objective: "Direct, sustain and recover attention intentionally." },
      { number: 3, name: "Observation Intelligence", objective: "See experience clearly before labeling or judging it." },
      { number: 4, name: "Witness Intelligence", objective: "Rest as the observing awareness behind experience.", widget: "reflection" },
      { number: 5, name: "Presence Intelligence", objective: "Return from mental simulation to the actual moment." },
      { number: 6, name: "Self-Inquiry Intelligence", objective: "Question assumptions and trace experience back to its source.", widget: "reflection" },
      { number: 7, name: "Meta-Awareness", objective: "Notice the process of noticing and recognise awareness itself." },
      { number: 8, name: "Identity Intelligence", objective: "Examine self-image and discover identity beyond fixed labels.", widget: "reflection" },
      { number: 9, name: "Values Intelligence", objective: "Clarify values and notice when action aligns with them.", widget: "decision" },
      { number: 10, name: "Meaning & Purpose Intelligence", objective: "Explore what makes life feel meaningful and directionful.", widget: "reflection" },
    ],
  },
  {
    id: "mind-thought",
    name: "Mind & Thought Intelligence",
    familyObjective: "Understand thought, belief and mental patterns without being ruled by them.",
    widget: "knowledge",
    domains: [
      { number: 11, name: "Thought Awareness", objective: "Observe thoughts as events rather than commands." },
      { number: 12, name: "Mental Focus", objective: "Train the mind to settle and return to one chosen task." },
      { number: 13, name: "Cognitive Clarity", objective: "Reduce confusion and see situations more precisely." },
      { number: 14, name: "Belief Intelligence", objective: "Inspect beliefs and test whether they are true or useful." },
      { number: 15, name: "Mental Flexibility", objective: "Shift perspectives and adapt thinking to new evidence." },
      { number: 16, name: "Mindful Thinking", objective: "Think deliberately while remaining aware of the thinking process.", widget: "reflection" },
      { number: 17, name: "Self-Talk Intelligence", objective: "Notice inner dialogue and change its tone and accuracy.", widget: "reflection" },
      { number: 18, name: "Mental Resilience", objective: "Stay clear and grounded when thoughts become difficult." },
      { number: 19, name: "Learning Mindset", objective: "Approach challenge as information and skill-building." },
      { number: 20, name: "Open-Mindedness", objective: "Hold views lightly and consider evidence that challenges them." },
    ],
  },
  {
    id: "emotion-heart",
    name: "Emotion & Heart Intelligence",
    familyObjective: "Recognise, feel, understand and integrate emotion with wisdom and care.",
    widget: "reflection",
    domains: [
      { number: 21, name: "Emotion Recognition", objective: "Identify emotions accurately and notice their early signals.", widget: "body" },
      { number: 22, name: "Emotional Regulation", objective: "Respond to emotion without suppressing or being controlled by it.", widget: "breath" },
      { number: 23, name: "Emotional Granularity", objective: "Distinguish emotions with more precise and useful words." },
      { number: 24, name: "Emotional Resilience", objective: "Recover balance after emotional difficulty and stay connected." },
      { number: 25, name: "Self-Compassion", objective: "Meet personal pain with honesty and kindness." },
      { number: 26, name: "Joy Intelligence", objective: "Notice, savour and cultivate ordinary joy." },
      { number: 27, name: "Grief & Loss Awareness", objective: "Allow grief to move without rushing or suppressing it.", widget: "body" },
      { number: 28, name: "Anger Awareness", objective: "Understand anger's signal and choose a wise response.", widget: "body" },
      { number: 29, name: "Fear Awareness", objective: "Meet fear, separate danger from imagination and move wisely.", widget: "body" },
      { number: 30, name: "Emotional Integrity", objective: "Align inner feeling, honest expression and chosen action." },
    ],
  },
  {
    id: "energy-vitality",
    name: "Energy & Vitality Intelligence",
    familyObjective: "Work with breath, motivation, stress and recovery as an integrated energy system.",
    widget: "breath",
    domains: [
      { number: 31, name: "Breath Intelligence", objective: "Observe and regulate breath for steadiness and clarity." },
      { number: 32, name: "Prana Awareness", objective: "Notice subtle energy, vitality and inner rhythm.", widget: "body" },
      { number: 33, name: "Vitality Intelligence", objective: "Understand what genuinely energises and depletes you." },
      { number: 34, name: "Motivation Intelligence", objective: "Connect action to values, curiosity and intrinsic reward.", widget: "decision" },
      { number: 35, name: "Discipline Intelligence", objective: "Build sustainable structure without relying on intensity.", widget: "movement" },
      { number: 36, name: "Rest Awareness", objective: "Recognise fatigue early and recover before depletion." },
      { number: 37, name: "Stress Resilience", objective: "Meet stress skilfully and return to balance. ", widget: "breath" },
      { number: 38, name: "Relaxation Intelligence", objective: "Release unnecessary effort in body and mind." },
      { number: 39, name: "Daily Rhythm", objective: "Align activity and rest with your natural daily energy." },
      { number: 40, name: "Lifestyle Balance", objective: "Create a sustainable rhythm across work, rest and relationships." },
    ],
  },
  {
    id: "self-identity",
    name: "Self & Identity Intelligence",
    familyObjective: "Build a grounded, honest and flexible relationship with self.",
    widget: "reflection",
    domains: [
      { number: 41, name: "Self-Esteem Intelligence", objective: "Relate to yourself with honest worth rather than performance." },
      { number: 42, name: "Self-Trust Intelligence", objective: "Rebuild confidence in your own perception and choices." },
      { number: 43, name: "Authenticity Intelligence", objective: "Let outer expression align with inner truth." },
      { number: 44, name: "Shadow Awareness", objective: "See disowned patterns and reclaim hidden energy.", widget: "body" },
      { number: 45, name: "Inner Child Awareness", objective: "Listen to early needs, memories and protective patterns." },
      { number: 46, name: "Self-Boundary Intelligence", objective: "Protect your energy, time and values without closing the heart." },
      { number: 47, name: "Confidence Intelligence", objective: "Act from preparation and values rather than comparison.", widget: "movement" },
      { number: 48, name: "Self-Discipline Intelligence", objective: "Keep promises to yourself through gentle consistency.", widget: "movement" },
      { number: 49, name: "Personal Integrity", objective: "Bring honesty and consistency to your inner and outer life.", widget: "decision" },
      { number: 50, name: "Self-Leadership", objective: "Take responsibility for direction, choices and inner state.", widget: "decision" },
    ],
  },
  {
    id: "social-relationship",
    name: "Social & Relationship Intelligence",
    familyObjective: "Build clear, truthful and compassionate relationships with other people.",
    widget: "social",
    domains: [
      { number: 71, name: "Communication Intelligence", objective: "Say what is true clearly and listen with openness." },
      { number: 72, name: "Active Listening", objective: "Hear another person fully before preparing a response." },
      { number: 73, name: "Empathy Intelligence", objective: "Sense another person's experience without losing yourself." },
      { number: 74, name: "Relationship Intelligence", objective: "Understand patterns that support or strain relationships." },
      { number: 75, name: "Attachment Awareness", objective: "Notice attachment patterns and their influence on closeness." },
      { number: 76, name: "Conflict Resolution", objective: "Address disagreement with honesty and care for both sides." },
      { number: 77, name: "Boundary Intelligence", objective: "Set and hold limits while preserving connection." },
      { number: 78, name: "Trust Intelligence", objective: "Build trust through reliability, honesty and discernment." },
      { number: 79, name: "Collaboration Intelligence", objective: "Create shared work through listening, clarity and shared purpose." },
      { number: 80, name: "Social Awareness", objective: "Read group atmosphere, norms and unspoken needs." },
    ],
  },
  {
    id: "work-purpose",
    name: "Work, Purpose & Life Intelligence",
    familyObjective: "Bring clarity, skill and meaning to work, decisions and daily life.",
    widget: "decision",
    domains: [
      { number: 81, name: "Focus at Work", objective: "Create conditions for meaningful concentration at work.", widget: "focus" },
      { number: 82, name: "Productivity Intelligence", objective: "Produce value through clarity and priorities, not pressure." },
      { number: 83, name: "Career Clarity", objective: "Understand your strengths, values and direction in work." },
      { number: 84, name: "Leadership Intelligence", objective: "Lead through self-awareness, clarity and responsibility." },
      { number: 85, name: "Financial Intelligence", objective: "Relate to money with awareness, clarity and long-term thinking." },
      { number: 86, name: "Decision & Planning", objective: "Make thoughtful choices and plan in a grounded way." },
      { number: 87, name: "Creativity at Work", objective: "Bring originality and experimentation into practical work." },
      { number: 88, name: "Time Intelligence", objective: "Use time intentionally and notice how you spend attention." },
      { number: 89, name: "Purpose Intelligence", objective: "Clarify what you are here to learn, build and offer.", widget: "reflection" },
      { number: 90, name: "Life Balance", objective: "Build a life rhythm that sustains work, rest and relationships." },
    ],
  },
  {
    id: "wisdom-spiritual",
    name: "Wisdom & Spiritual Intelligence",
    familyObjective: "Deepen contemplative understanding and embody wisdom in ordinary life.",
    widget: "reflection",
    domains: [
      { number: 91, name: "Meditation Intelligence", objective: "Understand and stabilise the practice of meditation." },
      { number: 92, name: "Devotion Intelligence", objective: "Open the heart through gratitude, reverence and offering.", widget: "body" },
      { number: 93, name: "Karma Yoga Intelligence", objective: "Act fully without being owned by outcomes.", widget: "movement" },
      { number: 94, name: "Jnana Intelligence", objective: "See through mistaken identity through inquiry and discernment." },
      { number: 95, name: "Surrender Intelligence", objective: "Release what cannot be controlled and meet life as it is." },
      { number: 96, name: "Gratitude Intelligence", objective: "Recognise what is already given and receive it fully." },
      { number: 97, name: "Compassion Intelligence", objective: "Let empathy become wise, sustainable action." },
      { number: 98, name: "Forgiveness Intelligence", objective: "Release resentment without pretending harm did not happen." },
      { number: 99, name: "Impermanence Awareness", objective: "Relate honestly to change, endings and mortality.", widget: "body" },
      { number: 100, name: "Integration Intelligence", objective: "Weave insights into ordinary life and keep learning.", widget: "reflection" },
    ],
  },
];

export const ADDITIONAL_PRACTICE_DOMAINS: PracticeDomainDef[] = SEEDS.flatMap(buildFamily);

export const ADDITIONAL_FAMILIES = SEEDS.map((seed) => ({
  id: seed.id,
  name: seed.name,
  domains: `${seed.domains[0].number}-${seed.domains[seed.domains.length - 1].number}`,
  objective: seed.familyObjective,
}));
