export interface GuideMode {
  id: string;
  label: string;
  emoji: string;
  description: string;
  placeholder: string;
}

export const GUIDE_MODES: GuideMode[] = [
  {
    id: "companion",
    label: "Just Talk",
    emoji: "🫂",
    description: "Talk about anything — studies, friends, parents, fears, dreams",
    placeholder: "What's going on in your life right now?",
  },
  {
    id: "study_buddy",
    label: "Study Buddy",
    emoji: "📚",
    description: "Understand any subject — math, science, history, in your words",
    placeholder: "What subject or topic is stuck?",
  },
  {
    id: "homework_helper",
    label: "Homework Helper",
    emoji: "✏️",
    description: "Walks you through problems — never just gives the answer",
    placeholder: "Paste the problem or describe what you're stuck on…",
  },
  {
    id: "exam_nerves",
    label: "Exam Nerves",
    emoji: "😰",
    description: "Calm the fear before a test, and make one plan for tonight",
    placeholder: "What's the exam? When?",
  },
  {
    id: "friend_trouble",
    label: "Friend Trouble",
    emoji: "🫱🏻‍🫲🏽",
    description: "Something happened with a friend — sort it out here first",
    placeholder: "What happened?",
  },
  {
    id: "parents",
    label: "Parents",
    emoji: "🏠",
    description: "A fight, a distance, a misunderstanding at home",
    placeholder: "What was the moment with them?",
  },
  {
    id: "crush_love",
    label: "Crush / Love",
    emoji: "💗",
    description: "Talk honestly about who's on your mind",
    placeholder: "Who's on your mind?",
  },
  {
    id: "cant_sleep",
    label: "Can't Sleep",
    emoji: "🌙",
    description: "Park the looping thoughts so the body can rest",
    placeholder: "What's looping in your head?",
  },
  {
    id: "bored_lost",
    label: "Bored / Lost",
    emoji: "🌫️",
    description: "Everything feels flat — find one small spark again",
    placeholder: "What feels flat?",
  },
  {
    id: "science_curious",
    label: "Curious Mind",
    emoji: "🔭",
    description: "Ask any 'why' or 'how' — universe, brain, body, tech",
    placeholder: "Ask anything you're curious about…",
  },
  {
    id: "career_future",
    label: "Career / Future",
    emoji: "🧭",
    description: "What excites you, what scares you, one real step",
    placeholder: "What are you weighing about your future?",
  },
  {
    id: "open",
    label: "Open Chat",
    emoji: "💬",
    description: "Free-flowing conversation",
    placeholder: "What's on your mind?",
  },
  {
    id: "self_inquiry",
    label: "Self-Inquiry",
    emoji: "🔍",
    description: "Who am I? Deep Socratic exploration",
    placeholder: "Ask a question about yourself...",
  },
  {
    id: "pattern_finder",
    label: "Pattern Finder",
    emoji: "🔄",
    description: "Detect loops & recurring behaviors",
    placeholder: "Describe a situation that keeps repeating...",
  },
  {
    id: "shadow_work",
    label: "Shadow Work",
    emoji: "🌑",
    description: "Explore hidden emotions & denied parts",
    placeholder: "What triggers you or feels uncomfortable?",
  },
  {
    id: "therapy",
    label: "Emotional Support",
    emoji: "🤗",
    description: "Safe space for processing feelings",
    placeholder: "How are you feeling right now?",
  },
  {
    id: "dream_analysis",
    label: "Dream Analysis",
    emoji: "🌙",
    description: "Explore dream symbols & meanings",
    placeholder: "Describe your dream...",
  },
  {
    id: "gratitude",
    label: "Gratitude & Joy",
    emoji: "✨",
    description: "Celebrate wins & cultivate appreciation",
    placeholder: "What are you grateful for today?",
  },
  {
    id: "somatic",
    label: "Body Scan",
    emoji: "🧘",
    description: "Body awareness & somatic exploration",
    placeholder: "Where do you feel tension right now?",
  },
  {
    id: "philosophy",
    label: "Wisdom",
    emoji: "📜",
    description: "Vedanta, Stoicism, Buddhism & more",
    placeholder: "What existential question is alive in you?",
  },
  {
    id: "theory",
    label: "Theory",
    emoji: "🎓",
    description: "Learn consciousness concepts & frameworks",
    placeholder: "What concept do you want to understand?",
  },
  {
    id: "relationship",
    label: "Relationship Mirror",
    emoji: "🪞",
    description: "Explore patterns, projections & triggers in relationships",
    placeholder: "What relationship dynamic is on your mind?",
  },
  {
    id: "creative",
    label: "Creative Flow",
    emoji: "🎨",
    description: "Unlock creativity & artistic expression",
    placeholder: "What wants to be expressed through you?",
  },
  {
    id: "decision",
    label: "Decision Clarity",
    emoji: "⚖️",
    description: "Values-based clarity for life decisions",
    placeholder: "What decision are you sitting with?",
  },
  {
    id: "breathwork",
    label: "Breathwork",
    emoji: "🌬️",
    description: "Pranayama techniques & guided breathing",
    placeholder: "How is your breath right now?",
  },
  {
    id: "inner_child",
    label: "Inner Child",
    emoji: "🧒",
    description: "Heal childhood wounds & reparenting",
    placeholder: "What does your younger self need to hear?",
  },
  {
    id: "manifestation",
    label: "Manifestation",
    emoji: "🎯",
    description: "Set intentions & sankalpa practice",
    placeholder: "What do you want to create in your life?",
  },
  {
    id: "anger",
    label: "Anger Alchemy",
    emoji: "🔥",
    description: "Transform anger safely — not suppress",
    placeholder: "What is making you angry or frustrated?",
  },
  {
    id: "death_meditation",
    label: "Death Meditation",
    emoji: "💀",
    description: "Mortality contemplation for perspective",
    placeholder: "What would matter if today was your last day?",
  },
  {
    id: "consciousness_checkin",
    label: "Consciousness Check-in",
    emoji: "🔮",
    description: "Periodic deep assessment of your inner state",
    placeholder: "Let the Guru guide you through a consciousness check-in...",
  },
  {
    id: "task_giver",
    label: "Task Giver",
    emoji: "🎯",
    description: "Get real-life awareness tasks for your current situation",
    placeholder: "Tell me what's happening — a meeting, conversation, challenge...",
  },
  {
    id: "future_self",
    label: "Future Self",
    emoji: "🔮",
    description: "Talk to the wisest version of yourself from the future",
    placeholder: "Ask your future self anything...",
  },
  {
    id: "loop_explorer",
    label: "Loop Explorer",
    emoji: "🔬",
    description: "Deep-dive into a specific behavioral loop — understand it fully",
    placeholder: "Which pattern or loop do you want to understand?",
  },
  {
    id: "evening_intention",
    label: "Evening Intention",
    emoji: "🌆",
    description: "Set one powerful intention for the remaining evening",
    placeholder: "What would make this evening meaningful?",
  },
  {
    id: "evening_reflection",
    label: "Evening Reflection",
    emoji: "🌙",
    description: "Guided 3–5 min reflection to close your day with awareness",
    placeholder: "Take a breath… the reflection will begin.",
  },
  {
    id: "observation",
    label: "Observation",
    emoji: "👁️",
    description: "Observe, report, and deepen awareness",
    placeholder: "What did you observe?",
  },
  {
    id: "story",
    label: "Story Mode",
    emoji: "📖",
    description: "Every reply comes as a story that quietly mirrors your situation",
    placeholder: "Tell me where you are right now…",
  },
  {
    id: "council",
    label: "Council of Masters",
    emoji: "🕊️",
    description: "Two or three lineage voices answer the same question, then the Elder weaves them",
    placeholder: "Ask the council what you need to hear…",
  },
];

export function getModeById(id: string): GuideMode {
  return GUIDE_MODES.find((m) => m.id === id) || GUIDE_MODES[0];
}

/** Families keep 37 modes human — six doors, not a wall of options. */
export interface GuideModeFamily {
  id: string;
  label: string;
  blurb: string;
  modes: string[];
}

export const GUIDE_MODE_FAMILIES: GuideModeFamily[] = [
  {
    id: "life",
    label: "Life & Talk",
    blurb: "Friends, parents, sleep, curiosity — anything alive in the day.",
    modes: [
      "companion", "friend_trouble", "parents", "crush_love",
      "cant_sleep", "bored_lost", "science_curious", "career_future", "open",
    ],
  },
  {
    id: "focus",
    label: "Study & Focus",
    blurb: "Understand a subject, work through a problem, calm the nerves.",
    modes: ["study_buddy", "homework_helper", "exam_nerves"],
  },
  {
    id: "healing",
    label: "Feelings & Healing",
    blurb: "Stay with what you feel and let it move.",
    modes: [
      "therapy", "gratitude", "inner_child", "anger",
      "dream_analysis", "relationship", "death_meditation",
    ],
  },
  {
    id: "inquiry",
    label: "Inquiry & Shadow",
    blurb: "See the pattern, meet the hidden part, choose clearly.",
    modes: [
      "self_inquiry", "pattern_finder", "shadow_work", "loop_explorer",
      "future_self", "consciousness_checkin", "decision",
    ],
  },
  {
    id: "wisdom",
    label: "Wisdom & Story",
    blurb: "A teaching, a story, a wider view.",
    modes: ["philosophy", "theory", "story", "creative", "manifestation", "council"],
  },
  {
    id: "body",
    label: "Body & Practice",
    blurb: "Come back to the body, the breath and the day.",
    modes: [
      "somatic", "breathwork", "observation", "task_giver",
      "evening_intention", "evening_reflection",
    ],
  },
];

/** Every mode id belongs to exactly one family (verified in tests). */
export function getModeFamily(modeId: string): GuideModeFamily | undefined {
  return GUIDE_MODE_FAMILIES.find((f) => f.modes.includes(modeId));
}

/** Families populated with the real GuideMode objects (skips unknown ids). */
export function getModeFamilies(): Array<GuideModeFamily & { entries: GuideMode[] }> {
  return GUIDE_MODE_FAMILIES.map((f) => ({
    ...f,
    entries: f.modes
      .map((id) => GUIDE_MODES.find((m) => m.id === id))
      .filter((m): m is GuideMode => Boolean(m)),
  }));
}
