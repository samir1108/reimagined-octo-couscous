import type { PracticeTaxonomyFamily } from "./types";
import { buildDomains, type DomainTuple } from "./seed";

export const TAXONOMY_FAMILIES_2: PracticeTaxonomyFamily[] = [
  {
    id: "life-intelligence",
    name: "Life Intelligence",
    shortName: "Life",
    domainRange: "Domains 93-105",
    objective: "Build practical mastery across work, money, health, time and purpose.",
    emoji: "\u{1F331}",
  },
  {
    id: "energy-nature-sensory",
    name: "Energy, Nature & Sensory Exploration",
    shortName: "Sensory",
    domainRange: "Domains 106-115",
    objective: "Deepen connection with energy, nature and the senses.",
    emoji: "\u{1F33F}",
  },
  {
    id: "ethical-human",
    name: "Ethical & Human Development",
    shortName: "Ethics",
    domainRange: "Domains 116-125",
    objective: "Live with integrity, care and responsibility.",
    emoji: "\u2696\uFE0F",
  },
  {
    id: "creative-expressive",
    name: "Creative & Expressive Intelligence",
    shortName: "Creative",
    domainRange: "Domains 126-135",
    objective: "Create, express and bring beauty into life.",
    emoji: "\u{1F3A8}",
  },
  {
    id: "existential-philosophical",
    name: "Existential & Philosophical Exploration",
    shortName: "Philosophical",
    domainRange: "Domains 136-150",
    objective: "Contemplate meaning, reality and the human condition.",
    emoji: "\u{1F549}\uFE0F",
  },
  {
    id: "advanced-integration",
    name: "Advanced Integration",
    shortName: "Integration",
    domainRange: "Domains 151-160",
    objective: "Integrate mind, heart, body and life into one coherent practice.",
    emoji: "\u{1F517}",
  },
];

const LIFE_INTELLIGENCE_SEEDS: readonly DomainTuple[] = [
  ["work-intelligence", "Work Intelligence", "\u{1F4BC}", "Work with focus, quality and sustainable effort.", "Work performance|Prioritisation|Deep work|Quality", "work|productivity|career"],
  ["financial-intelligence", "Financial Intelligence", "\u{1F4B0}", "Make informed, sustainable money decisions.", "Money awareness|Budgeting|Saving|Planning", "finance|money|budget"],
  ["health-intelligence", "Health Intelligence", "\u{1FA7A}", "Make informed, sustainable health choices.", "Health literacy|Prevention|Habits|Self-awareness", "health|wellness"],
  ["purpose", "Purpose", "\u{1F9ED}", "Discover and live from a sense of direction.", "Values|Direction|Meaning|Intention", "purpose|meaning|direction"],
  ["time-intelligence", "Time Intelligence", "\u23F0", "Use time with clarity and intention.", "Time awareness|Prioritisation|Scheduling|Boundaries", "time|planning|focus"],
  ["discipline", "Discipline", "\u{1F4C6}", "Build consistent structure without relying on intensity.", "Consistency|Self-regulation|Routines|Follow-through", "discipline|routine|habits"],
  ["habit-engineering", "Habit Engineering", "\u2699\uFE0F", "Design cues, systems and repetition for new habits.", "Cue design|Repetition|Friction design|Tracking", "habits|systems"],
  ["productivity", "Productivity", "\u{1F4C8}", "Execute effectively with fewer wasted steps.", "Execution|Planning|Focus|Review", "productivity|execution"],
  ["entrepreneurship", "Entrepreneurship", "\u{1F680}", "Build ventures with clarity and resilience.", "Opportunity spotting|Experimentation|Risk|Ownership", "startup|venture|business"],
  ["career-intelligence", "Career Intelligence", "\u{1F9F3}", "Navigate work and career deliberately.", "Self-knowledge|Skills|Networking|Direction", "career|job|work"],
  ["decision-making", "Decision Making", "\u2705", "Make life decisions with clarity and accountability.", "Framing|Trade-offs|Timing|Review", "decisions|choices"],
  ["risk-intelligence", "Risk Intelligence", "\u{1F6E1}\uFE0F", "Understand and manage risk wisely.", "Risk awareness|Probability|Downside protection|Adaptation", "risk|uncertainty"],
  ["creativity-in-life", "Creativity in Life", "\u{1F308}", "Bring creative expression into ordinary life.", "Curiosity|Experimentation|Play|Expression", "creativity|life"],
];

const ENERGY_NATURE_SENSORY_SEEDS: readonly DomainTuple[] = [
  ["elemental-meditation", "Elemental Meditation", "\u{1F525}", "Contemplate earth, water, fire, air and space.", "Elemental awareness|Contemplation|Balance|Presence", "elements|meditation|nature"],
  ["sound-exploration", "Sound Exploration", "\u{1F3B6}", "Deepen awareness of sound and silence.", "Sound awareness|Listening|Sensitivity|Stillness", "sound|listening|nada"],
  ["light-awareness", "Light Awareness", "\u2600\uFE0F", "Train attention through light and visual forms.", "Visual attention|Observation|Sensitivity|Rest", "light|visual|sun"],
  ["nature-connection", "Nature Connection", "\u{1F333}", "Restore connection with the natural world.", "Nature observation|Awe|Grounding|Care", "nature|outdoors|ecology"],
  ["grounding", "Grounding", "\u{1FAA8}", "Return to the body and present through contact and stability.", "Body contact|Stability|Presence|Calm", "grounding|earth|stability"],
  ["movement-intelligence", "Movement Intelligence", "\u{1F3C3}", "Move consciously with awareness and control.", "Coordination|Awareness|Control|Flow", "movement|mindful movement"],
  ["rhythm-awareness", "Rhythm Awareness", "\u{1F941}", "Tune in to natural rhythms.", "Rhythm sensing|Entrainment|Timing|Flow", "rhythm|cycles|timing"],
  ["space-awareness", "Space Awareness", "\u{1F320}", "Sense space, distance and boundaries around and within.", "Spatial awareness|Boundary sense|Perspective|Openness", "space|awareness|spatial"],
  ["sensory-meditation", "Sensory Meditation", "\u{1F590}\uFE0F", "Meditate on raw sensory experience.", "Sensory observation|Non-judgment|Presence|Curiosity", "senses|meditation"],
  ["contemplative-art", "Contemplative Art", "\u{1F3A8}", "Reflect through simple artistic practice.", "Expression|Reflection|Presence|Creativity", "art|contemplation|drawing"],
];

const ETHICAL_HUMAN_SEEDS: readonly DomainTuple[] = [
  ["ahimsa", "Ahimsa", "\u{1F54A}\uFE0F", "Practise non-harming in thought, word and action.", "Non-harm|Compassion|Self-restraint|Care", "ahimsa|nonviolence"],
  ["satya", "Satya", "\u{1F5E3}\uFE0F", "Live with truthfulness and honesty.", "Honesty|Accuracy|Courage|Consistency", "truth|honesty"],
  ["asteya", "Asteya", "\u{1FAF1}", "Practise non-stealing of time, attention and resources.", "Respect|Contentment|Integrity|Boundaries", "asteya|non-stealing"],
  ["brahmacharya", "Brahmacharya", "\u{1F549}\uFE0F", "Use energy consciously and responsibly.", "Self-regulation|Energy conservation|Discipline|Clarity", "brahmacharya|energy|moderation"],
  ["aparigraha", "Aparigraha", "\u{1F33E}", "Practise non-possessiveness and simplicity.", "Non-attachment|Simplicity|Generosity|Contentment", "aparigraha|non-attachment|minimalism"],
  ["dharma", "Dharma", "\u2638\uFE0F", "Act according to responsibility and right action.", "Responsibility|Right action|Values|Discernment", "dharma|duty"],
  ["integrity", "Integrity", "\u{1F9E9}", "Align values, words and action.", "Honesty|Consistency|Accountability|Courage", "integrity|alignment"],
  ["gratitude", "Gratitude", "\u{1F64F}", "Notice and appreciate what sustains you.", "Appreciation|Savoring|Generosity|Perspective", "gratitude|thankfulness"],
  ["humility", "Humility", "\u{1FAE1}", "Hold ego lightly and stay open to learning.", "Ego awareness|Openness|Learning|Respect", "humility|ego"],
  ["generosity", "Generosity", "\u{1F381}", "Give time, attention and resources freely.", "Giving|Abundance|Kindness|Boundaries", "generosity|giving"],
];

const CREATIVE_EXPRESSIVE_SEEDS: readonly DomainTuple[] = [
  ["music-intelligence", "Music Intelligence", "\u{1F3BC}", "Develop sensitivity to music and rhythm.", "Listening|Rhythm|Expression|Appreciation", "music|rhythm"],
  ["dance-and-movement", "Dance & Movement", "\u{1F483}", "Express and feel through dance and movement.", "Body expression|Rhythm|Flow|Play", "dance|movement|expression"],
  ["writing-and-journaling", "Writing & Journaling", "\u270D\uFE0F", "Clarify experience through writing.", "Expression|Reflection|Clarity|Creativity", "writing|journaling"],
  ["visualisation", "Visualisation", "\u{1F5BC}\uFE0F", "Use imagination with intention.", "Mental imagery|Sensory detail|Goal rehearsal|Creativity", "visualization|imagery"],
  ["storytelling", "Storytelling", "\u{1F4D6}", "Tell and understand stories meaningfully.", "Narrative|Persuasion|Empathy|Memory", "storytelling|narrative"],
  ["artistic-expression", "Artistic Expression", "\u{1F3AD}", "Express experience through artistic forms.", "Expression|Craft|Sensitivity|Play", "art|expression|theater"],
  ["design-thinking", "Design Thinking", "\u{1F4D0}", "Solve problems with human-centred iteration.", "Empathy|Ideation|Prototyping|Testing", "design|thinking|innovation"],
  ["innovation", "Innovation", "\u{1F4A1}", "Turn ideas into useful new value.", "Curiosity|Experimentation|Execution|Learning", "innovation|invention"],
  ["play-intelligence", "Play Intelligence", "\u{1F3B2}", "Use play for learning, creativity and ease.", "Playfulness|Imagination|Fluency|Joy", "play|fun|creativity"],
  ["aesthetic-awareness", "Aesthetic Awareness", "\u{1F338}", "Notice beauty and refine taste.", "Aesthetic attention|Appreciation|Sensitivity|Expression", "aesthetics|beauty"],
];

const EXISTENTIAL_PHILOSOPHICAL_SEEDS: readonly DomainTuple[] = [
  ["mortality-awareness", "Mortality Awareness", "\u{1F480}", "Contemplate death to live with clarity.", "Mortality acceptance|Perspective|Priorities|Appreciation", "death|mortality|finitude"],
  ["meaning-of-life", "Meaning of Life", "\u{1F31F}", "Explore what makes life meaningful.", "Meaning-making|Values|Reflection|Direction", "meaning|purpose"],
  ["identity-and-ego", "Identity & Ego", "\u{1FA9E}", "Examine self-image and the sense of self.", "Self-observation|Ego awareness|Flexibility|Authenticity", "ego|identity|self"],
  ["free-will", "Free Will", "\u{1F9ED}", "Contemplate choice, agency and determinism.", "Agency|Reflection|Responsibility|Openness", "free will|choice|determinism"],
  ["consciousness-studies", "Consciousness Studies", "\u{1F30C}", "Study the nature of consciousness.", "Metacognition|Theory|Inquiry|Openness", "consciousness|mind|philosophy"],
  ["philosophy-of-mind", "Philosophy of Mind", "\u{1F9E0}", "Examine mind, brain and experience.", "Conceptual clarity|Inquiry|Critical thinking|Perspective", "philosophy|mind"],
  ["vedanta", "Vedanta", "\u{1F549}\uFE0F", "Study Vedantic inquiry into the self.", "Self-knowledge|Discrimination|Non-attachment|Inquiry", "vedanta|upanishad|advaita"],
  ["sankhya", "Sankhya", "\u{1F4DC}", "Explore Sankhya's map of experience and nature.", "Discrimination|Understanding|Reflection|Clarity", "sankhya|philosophy|purusha"],
  ["buddhist-philosophy", "Buddhist Philosophy", "\u2638\uFE0F", "Practise contemplative understanding from Buddhist thought.", "Insight|Ethics|Meditation|Compassion", "buddhism|dhamma|philosophy"],
  ["stoicism", "Stoicism", "\u{1F3DB}\uFE0F", "Apply Stoic principles to daily life.", "Equanimity|Virtue|Perspective|Acceptance", "stoicism|virtue|philosophy"],
  ["existentialism", "Existentialism", "\u{1F9F1}", "Confront freedom, absurdity and responsibility.", "Authenticity|Courage|Responsibility|Reflection", "existentialism|freedom|meaning"],
  ["ethics-and-morality", "Ethics & Morality", "\u2696\uFE0F", "Refine moral reasoning and ethical action.", "Moral reasoning|Empathy|Principles|Responsibility", "ethics|morality|values"],
  ["nature-of-reality", "Nature of Reality", "\u{1F52D}", "Investigate what is real and how we know.", "Metaphysical inquiry|Critical thinking|Openness|Wonder", "reality|metaphysics"],
  ["time-and-impermanence", "Time & Impermanence", "\u23F3", "Contemplate time, change and finitude.", "Time awareness|Acceptance|Perspective|Presence", "time|impermanence"],
  ["interconnectedness", "Interconnectedness", "\u{1F578}\uFE0F", "Recognise the web of relationships sustaining life.", "Systems awareness|Empathy|Gratitude|Perspective", "interconnectedness|connection|systems"],
];

const ADVANCED_INTEGRATION_SEEDS: readonly DomainTuple[] = [
  ["mind-body-integration", "Mind-Body Integration", "\u{1F9D8}", "Coordinate thought, emotion, breath and body.", "Somatic awareness|Attention|Coherence|Self-regulation", "mind body|integration"],
  ["emotion-thought-integration", "Emotion-Thought Integration", "\u{1F9E0}", "Bring thinking and feeling into dialogue.", "Emotional literacy|Cognitive clarity|Balance|Insight", "emotion thought|integration"],
  ["awareness-action-integration", "Awareness-Action Integration", "\u{1F3AF}", "Turn awareness into wise action.", "Intentional action|Reflection|Consistency|Courage", "awareness action|integration"],
  ["spiritual-integration", "Spiritual Integration", "\u{1FAB7}", "Embody spiritual insight in daily life.", "Practice|Values|Devotion|Integration", "spiritual|integration"],
  ["shadow-integration", "Shadow Integration", "\u{1F311}", "Integrate disowned parts into a whole self.", "Self-honesty|Compassion|Integration|Courage", "shadow|integration"],
  ["relationship-integration", "Relationship Integration", "\u{1F91D}", "Bring awareness and skill into relationships.", "Attunement|Communication|Boundaries|Repair", "relationship|integration"],
  ["life-domain-integration", "Life-Domain Integration", "\u{1F310}", "Align work, health, relationships and purpose.", "Balance|Prioritisation|Values|Systems thinking", "life domains|balance|integration"],
  ["intelligence-integration", "Intelligence Integration", "\u{1F9E9}", "Use cognitive, emotional and social intelligence together.", "Synthesis|Judgment|Flexibility|Wisdom", "intelligence|integration"],
  ["behaviour-integration", "Behaviour Integration", "\u{1F504}", "Align habits, environment and identity.", "Habit alignment|Consistency|Self-awareness|Design", "behavior|integration"],
  ["consciousness-integration", "Consciousness Integration", "\u267E\uFE0F", "Live from integrated awareness.", "Self-awareness|Presence|Wisdom|Compassion", "consciousness|integration|wholeness"],
];

export const TAXONOMY_DOMAINS_2 = [
  ...buildDomains("life-intelligence", 93, LIFE_INTELLIGENCE_SEEDS),
  ...buildDomains("energy-nature-sensory", 106, ENERGY_NATURE_SENSORY_SEEDS),
  ...buildDomains("ethical-human", 116, ETHICAL_HUMAN_SEEDS),
  ...buildDomains("creative-expressive", 126, CREATIVE_EXPRESSIVE_SEEDS),
  ...buildDomains("existential-philosophical", 136, EXISTENTIAL_PHILOSOPHICAL_SEEDS),
  ...buildDomains("advanced-integration", 151, ADVANCED_INTEGRATION_SEEDS),
];
