import type { PracticeSeed } from "../composer";
import type { DomainSeeds } from "./types";

const p = (
  name: string,
  objective: string,
  instructions: string[],
  minutes?: number,
): PracticeSeed => ({
  name,
  objective,
  instructions,
  ...(minutes !== undefined ? { minutes } : {}),
});

export const PRIORITY_SEEDS_1: DomainSeeds = {
  observation: {
    L0: [
      p(
        "30-second surroundings observation",
        "Notice what is actually present around you for thirty seconds.",
        [
          "Stop and look around without labelling.",
          "Notice three colours, shapes or textures.",
          "Let one sound reach you without naming it.",
          "Notice what your body is touching.",
          "Write one line about what you saw.",
        ],
        0.5,
      ),
    ],
    L1: [
      p(
        "2-minute thought observation",
        "Watch thoughts arise and pass without following them.",
        [
          "Sit comfortably for two minutes.",
          "Let thoughts come and go without chasing them.",
          "Label each thought softly as thinking.",
          "Return to simply watching.",
          "Note how busy or quiet the mind felt.",
        ],
        2,
      ),
    ],
    L2: [
      p(
        "5-minute thought watching",
        "Stay with the stream of thoughts as an observer.",
        [
          "Sit for five minutes with eyes closed or lowered.",
          "Notice each thought arising.",
          "Do not suppress or elaborate, only watch.",
          "When pulled in, return to the observing position.",
          "Write one observation about the pattern you saw.",
        ],
        5,
      ),
    ],
    L3: [
      p("Emotion and thought separation", "Notice the difference between a thought and the feeling underneath it.", [
        "Bring a mildly charged situation to mind.",
        "Name the thought in one sentence.",
        "Notice the feeling that accompanies it in the body.",
        "Hold both without choosing one.",
        "Write what changed when you separated them.",
      ]),
    ],
    L4: [
      p("Real-time reaction observation", "Catch a reaction as it happens during ordinary life.", [
        "Choose one ordinary interaction today.",
        "Notice the moment before you react.",
        "Pause for one breath and observe the impulse.",
        "Act deliberately or wait.",
        "Record the situation and what you noticed.",
      ]),
    ],
    L5: [
      p("Sustained witness practice in daily life", "Carry the observing stance through a whole day.", [
        "Set an intention to observe yourself during the day.",
        "At three checkpoints, pause and name what is happening.",
        "Notice thoughts, feelings and body without identifying with them.",
        "Return to the witness again and again.",
        "At day's end, write a short summary of the day.",
      ]),
    ],
  },

  "self-inquiry": {
    L0: [
      p("What am I thinking?", "Notice the current thought and question it gently.", [
        "Pause and ask: what am I thinking right now?",
        "Write the thought in one sentence.",
        "Ask: is this a fact or an interpretation?",
        "Notice who is aware of the thought.",
        "Stay curious without needing an answer.",
      ]),
    ],
    L1: [
      p("Who is experiencing this thought?", "Turn attention from the thought to the one aware of it.", [
        "Notice a thought as it appears.",
        "Ask: who is experiencing this thought?",
        "Let attention rest on the sense of I am.",
        "Do not answer mentally, simply remain curious.",
        "Note what you noticed.",
      ]),
    ],
    L2: [
      p("Am I my thoughts or the observer?", "Investigate whether you are the changing thought or the steady observer.", [
        "Sit quietly and watch thoughts come and go.",
        "Ask: am I the thought or the one aware of it?",
        "Notice what stays constant while thoughts change.",
        "Rest in that noticing.",
        "Write one honest line about what remains.",
      ]),
    ],
    L3: [
      p("Explore identity beyond roles", "Look at the roles you carry and who remains beyond them.", [
        "List three roles you identify with.",
        "Ask: who am I without this role?",
        "Notice what feels threatened when a role is questioned.",
        "Rest in the awareness that is not a role.",
        "Note what you discovered.",
      ]),
    ],
    L4: [
      p("Investigate ego and identification", "Notice where the sense of me clings and loosen its grip.", [
        "Bring to mind a moment when you felt personally attacked.",
        "Observe what exactly felt threatened.",
        "Ask: what is this me being defended?",
        "Stay with the question without forcing an answer.",
        "Write what softened or stayed unclear.",
      ]),
    ],
    L5: [
      p("Sustained self-inquiry in daily life", "Let the question who am I walk with you through the day.", [
        "Hold the question gently in the background.",
        "When a reaction occurs, ask who is reacting.",
        "Return to the sense of awareness behind experience.",
        "Do not seek mental answers, stay in the questioning.",
        "Write a closing reflection at day's end.",
      ]),
    ],
  },

  "bhakti-yoga": {
    L0: [
      p(
        "Gratitude to something meaningful",
        "Open the heart by appreciating something larger than yourself.",
        [
          "Name one thing you feel genuinely grateful for.",
          "Notice where you feel that gratitude in your body.",
          "Offer a simple thank you, silently or aloud.",
          "Let the feeling settle for a few breaths.",
          "Write one line about what you received.",
        ],
        2,
      ),
    ],
    L1: [
      p(
        "Daily 5-minute prayer",
        "Set aside five quiet minutes to remember what you hold sacred.",
        [
          "Find a quiet place and sit comfortably.",
          "Bring to mind the divine, a teacher, or life itself.",
          "Speak or think your prayer simply and honestly.",
          "Listen for a moment in the silence afterwards.",
          "Notice what changed in your heart.",
        ],
        5,
      ),
    ],
    L2: [
      p(
        "Mantra or nama-japa",
        "Repeat a sacred name or phrase with attention.",
        [
          "Choose a name or mantra that feels meaningful.",
          "Repeat it slowly, aloud or mentally.",
          "When the mind wanders, return to the sound.",
          "Let the repetition become steady and natural.",
          "End in one silent breath.",
        ],
        5,
      ),
    ],
    L3: [
      p("Devotional contemplation", "Focus the heart and mind on a single devotional theme.", [
        "Choose a quality such as love, compassion or surrender.",
        "Sit and contemplate that quality in a form that moves you.",
        "Let other thoughts pass; return to the theme.",
        "Notice any resistance and meet it gently.",
        "Write one sentence from the heart.",
      ]),
    ],
    L4: [
      p("Seva and surrender-based reflection", "Offer action and outcome to something greater than self.", [
        "Choose one small act of service for today.",
        "Before acting, set the intention to serve.",
        "Afterwards, let go of how it was received.",
        "Notice any wish for recognition.",
        "Write what you could offer more freely.",
      ]),
    ],
    L5: [
      p("Integrating devotion into daily actions", "Let every ordinary action carry a thread of devotion.", [
        "Begin the day by remembering what matters most.",
        "Before chores and meetings, silently offer the action.",
        "Return to the sense of offering when you lose it.",
        "Close the day with gratitude.",
        "Write a short reflection on your practice.",
      ]),
    ],
  },

  "karma-yoga": {
    L0: [
      p("One conscious helpful action", "Act for someone's benefit once today without expecting anything.", [
        "Choose one small helpful action you can complete today.",
        "Do it with full attention.",
        "Notice any expectation or reward you were hoping for.",
        "Let the action be enough in itself.",
        "Write one line about what you noticed.",
      ]),
    ],
    L1: [
      p("Do one task without distraction", "Give one ordinary task your full and undivided attention.", [
        "Choose a simple task.",
        "Put distractions away before starting.",
        "Work on it slowly and completely.",
        "Notice the urge to switch or hurry.",
        "Note what quality of attention felt like.",
      ]),
    ],
    L2: [
      p("Perform work without seeking immediate reward", "Practise working well for its own sake.", [
        "Select a task you usually do for recognition.",
        "Do it carefully as the work itself deserves.",
        "Notice thoughts about praise or outcomes.",
        "Return to the quality of the action.",
        "Write what motivated you underneath.",
      ]),
    ],
    L3: [
      p("Observe attachment to results", "Watch how your peace rises or falls with outcomes.", [
        "Choose a task and name the result you want.",
        "Do the work well, then watch your reaction.",
        "Notice where worry or pride attaches to the outcome.",
        "Remind yourself: effort is yours, results are not fully yours.",
        "Record what you observed.",
      ]),
    ],
    L4: [
      p("Service without recognition", "Offer service that no one sees or praises.", [
        "Find one small act of service done anonymously.",
        "Do it cleanly without leaving a trace.",
        "Notice the urge to be noticed.",
        "Allow the quiet of unseen work.",
        "Write what it revealed.",
      ]),
    ],
    L5: [
      p("Integrate selfless action into daily life", "Bring the spirit of karma yoga into your whole day.", [
        "Begin with an intention to act for the whole.",
        "Offer each task fully and release the outcome.",
        "When striving or ego appears, return to the work itself.",
        "End the day with a review of motivation.",
        "Write one lesson you want to keep.",
      ]),
    ],
  },

  "jnana-yoga": {
    L0: [
      p("Read one philosophical concept", "Meet one idea that questions your assumptions.", [
        "Choose one short philosophical passage or concept.",
        "Read it slowly, twice.",
        "Write the idea in your own words.",
        "Notice what it makes you question.",
        "Stay with one open question.",
      ]),
    ],
    L1: [
      p("Reflect on what you learned", "Turn understanding into firsthand reflection.", [
        "Return to an idea you have studied.",
        "Ask: what does this mean for how I live?",
        "Write three unpolished lines of reflection.",
        "Notice where the idea feels true or doubtful.",
        "Keep the inquiry open.",
      ]),
    ],
    L2: [
      p("Distinguish facts from assumptions", "Separate what is known from what is assumed.", [
        "Choose a belief you hold about yourself or life.",
        "Write what you know as fact.",
        "Write what you assume or infer.",
        "Question the assumption gently.",
        "Note what becomes clearer.",
      ]),
    ],
    L3: [
      p("Neti-Neti contemplation", "Explore what you are by noticing what you are not.", [
        "Sit quietly and repeat: not this, not this.",
        "Notice: I am not these thoughts.",
        "I am not these feelings. I am not this body.",
        "Rest in what remains when you let each go.",
        "Write one line about the sense of remaining.",
      ]),
    ],
    L4: [
      p("Study and contemplate Atman and Brahman", "Contemplate the teachings on the inner self and the whole.", [
        "Recall the meaning of Atman and Brahman.",
        "Sit with the question: what is the self?",
        "Notice any boundary between inside and outside.",
        "Stay with the unknowable without forcing belief.",
        "Write what you understood today.",
      ]),
    ],
    L5: [
      p("Integrate discernment into lived experience", "Let thoughtful discernment guide daily choices.", [
        "Before one important choice today, pause and ask what is real here.",
        "Notice assumptions, projections and fear.",
        "Choose from the clearest understanding you have.",
        "Review later what was true.",
        "Write one line of wisdom to keep.",
      ]),
    ],
  },

  "raja-yoga": {
    L0: [
      p(
        "Observe breath",
        "Take the first step into mind training by watching the breath.",
        [
          "Sit comfortably with the spine upright.",
          "Notice the natural breath entering and leaving.",
          "Do not control it; simply observe.",
          "When the mind wanders, bring it back.",
          "Sit for a few calm minutes.",
        ],
        2,
      ),
    ],
    L1: [
      p(
        "3-minute concentration",
        "Fix attention on one point for three minutes.",
        [
          "Choose a simple focus such as the breath or a candle flame.",
          "Keep attention there.",
          "When it moves, return without judgment.",
          "Stay until the timer ends.",
          "Note how many times attention wandered.",
        ],
        3,
      ),
    ],
    L2: [
      p(
        "5-minute Dharana",
        "Sustain single-pointed concentration for five minutes.",
        [
          "Sit with a chosen object of focus.",
          "Hold the attention steady.",
          "Label any distraction softly and return.",
          "Let the mind settle into one channel.",
          "Record your steadiness.",
        ],
        5,
      ),
    ],
    L3: [
      p(
        "10-minute meditation",
        "Practise a longer, steady dhyana sitting.",
        [
          "Settle the body and breath.",
          "Let the mind rest on one anchor.",
          "Allow thoughts to settle naturally.",
          "Stay seated for the full time.",
          "Finish with a moment of quiet.",
        ],
        10,
      ),
    ],
    L4: [
      p(
        "Longer sustained meditation",
        "Extend your sitting beyond the familiar and stay with it.",
        [
          "Prepare a quiet, comfortable place.",
          "Begin with five slow breaths.",
          "Sit through the full period, returning to the anchor.",
          "Notice the point where restlessness appears.",
          "Write what sustained you.",
        ],
        15,
      ),
    ],
    L5: [
      p("Consistent contemplative discipline", "Keep a daily contemplative rhythm that stands on its own.", [
        "Choose a fixed time and seat for practice.",
        "Sit daily for the same duration.",
        "Let each sitting begin without pressure.",
        "Review the week without judging missed days.",
        "Write a short record of your practice.",
      ]),
    ],
  },

  "kriya-yoga": {
    L0: [
      p("Notice breath and energy", "Discover the link between breath and inner energy.", [
        "Sit comfortably and rest one hand on the belly.",
        "Notice one full breath cycle.",
        "Notice where you feel energy or calm.",
        "Do not force the breath.",
        "Write one line about the connection.",
      ]),
    ],
    L1: [
      p("Notice energy before and after breathing", "Observe how a few slow breaths change your state.", [
        "Pause and notice your energy level.",
        "Take five slow, gentle breaths.",
        "Notice what changed in your body and mind.",
        "Return to normal breathing.",
        "Record the difference.",
      ]),
    ],
    L2: [
      p("Practise a steady, even breath rhythm", "Build discipline through a balanced breath.", [
        "Sit upright and relax the shoulders.",
        "Breathe in and out evenly for several minutes.",
        "Keep the breath smooth and quiet.",
        "Return to the rhythm when it drifts.",
        "Note how steady it felt.",
      ]),
    ],
    L3: [
      p("Regulate energy through slow exhalation", "Use a longer exhale to calm and steady the system.", [
        "Settle into a comfortable seat.",
        "Inhale gently for a count of three.",
        "Exhale slowly for a count of five.",
        "Continue, never straining.",
        "Notice what happens to your energy.",
      ]),
    ],
    L4: [
      p("Bring kriya-inspired discipline into your routine", "Keep a simple daily breath practice inside ordinary life.", [
        "Choose a fixed cue such as waking or before a meal.",
        "Pause at that cue for a short breath practice.",
        "Let the practice be consistent but undramatic.",
        "Notice how it carries into your day.",
        "Write where it fits best.",
      ]),
    ],
    L5: [
      p("Sustain an independent kriya practice", "Lead your own steady breath-and-energy practice.", [
        "Choose one safe breathing rhythm to practise daily.",
        "Keep the breath gentle and natural.",
        "Sit at a regular time.",
        "Adjust the length to your state.",
        "Reflect weekly on steadiness and energy.",
      ]),
    ],
  },

  tantra: {
    L0: [
      p("Five senses observation", "Meet the world through sight, sound, touch, smell and taste.", [
        "Close your eyes for one breath.",
        "Open them and notice what you see.",
        "Notice the sounds around you.",
        "Notice what you touch and smell.",
        "Write one sensory detail you might have missed.",
      ]),
    ],
    L1: [
      p("Sensory awareness meditation", "Rest in the opening of the senses without judging.", [
        "Sit comfortably with eyes softly open or closed.",
        "Let sounds, sensations and images arrive.",
        "Receive them without labelling or grasping.",
        "If thoughts pull you in, return to the senses.",
        "Note the quality of experience.",
      ]),
    ],
    L2: [
      p("Sound and breath awareness", "Join breath and sound into a single field of attention.", [
        "Listen to the quietest sound you can find.",
        "Let the breath continue naturally.",
        "Notice sound arising and fading with the breath.",
        "Stay open without strain.",
        "Write what the experience felt like.",
      ]),
    ],
    L3: [
      p("Body and sensation contemplation", "Stay present with sensation without avoiding or chasing it.", [
        "Choose a part of the body that feels alive.",
        "Bring steady attention to it.",
        "Meet any discomfort with an open gaze.",
        "Notice how the sensation changes.",
        "Record what you observed.",
      ]),
    ],
    L4: [
      p("Integrating awareness into everyday experiences", "Bring open, non-judgmental awareness into a daily activity.", [
        "Choose a routine activity such as eating or walking.",
        "Slow down enough to notice the sensory field.",
        "Meet each sensation without preference.",
        "Continue until the activity ends.",
        "Write one sentence about the difference.",
      ]),
    ],
    L5: [
      p("Sustained non-judgmental awareness", "Let awareness stay open and uncontrived through the day.", [
        "Set an intention to meet experience as it is.",
        "At two checkpoints, pause and open to the senses.",
        "Notice judgment or avoidance without fighting it.",
        "Return to simple awareness again and again.",
        "Write what you learned today.",
      ]),
    ],
  },

  neuroscience: {
    L0: [
      p("Learn basic brain anatomy", "Get a first map of the brain's main regions.", [
        "Read a short overview of the brain's main parts.",
        "Write the names of three regions in your own words.",
        "Match each to one simple function.",
        "Notice what surprises you.",
        "Note one question to explore later.",
      ]),
    ],
    L1: [
      p("Understand attention and memory", "Notice how attention shapes what gets remembered.", [
        "Learn one simple fact about attention or memory.",
        "Recall a recent moment you remembered clearly.",
        "Ask: what made that moment memorable?",
        "Write one observation about your memory.",
        "Note one question you still have.",
      ]),
    ],
    L2: [
      p("Track learning and habit formation", "Watch a new behaviour as your brain builds a pathway.", [
        "Choose a small habit to observe for a week.",
        "Record when you do it and how easy it feels.",
        "Notice cues that trigger the behaviour.",
        "Compare the first attempt with a later one.",
        "Write what changed.",
      ]),
    ],
    L3: [
      p("Practice cognitive flexibility", "Deliberately shift perspective and stay curious.", [
        "Take one belief you hold firmly.",
        "Argue the opposite side fairly for two minutes.",
        "Notice what feels uncomfortable.",
        "Return to your original view with new information.",
        "Write what changed in your thinking.",
      ]),
    ],
    L4: [
      p("Build adaptive learning routines", "Design a routine that fits how your brain actually learns.", [
        "Review your current learning routine.",
        "Identify one part that causes fatigue or avoidance.",
        "Change one thing to make it easier to sustain.",
        "Try it for a few study sessions.",
        "Note what worked.",
      ]),
    ],
    L5: [
      p("Evaluate behavioural changes using evidence", "Use observation rather than wishful thinking to assess change.", [
        "Choose one behaviour you have been changing.",
        "Record what actually happened over the last week.",
        "Look for evidence for and against progress.",
        "Adjust your approach based on the evidence.",
        "Write a short conclusion.",
      ]),
    ],
  },

  "emotional-intelligence": {
    L0: [
      p("Name current emotion", "Build emotional vocabulary by naming what is here now.", [
        "Pause and notice what you are feeling.",
        "Choose the most accurate word you can.",
        "Notice where you feel it in the body.",
        "Ask: how strong is it from one to ten?",
        "Write the word down.",
      ]),
    ],
    L1: [
      p("Identify emotional triggers", "Notice the moments that spark strong feeling.", [
        "Recall one moment today when emotion rose.",
        "Name the emotion and the trigger.",
        "Notice what you told yourself about it.",
        "Check whether the story matched the facts.",
        "Write one pattern you spotted.",
      ]),
    ],
    L2: [
      p("Map emotion to body sensations", "Connect feeling to its physical expression.", [
        "Choose an emotion you are feeling.",
        "Scan the body for changes in sensation.",
        "Describe location, temperature and movement.",
        "Breathe with the sensation for a few moments.",
        "Write down the map.",
      ]),
    ],
    L3: [
      p("Practice emotional regulation", "Respond with steadiness instead of being carried away.", [
        "Notice the moment emotion begins to rise.",
        "Pause and take two slow breaths.",
        "Name the emotion and what it needs.",
        "Choose a response that fits your values.",
        "Notice how the choice felt.",
      ]),
    ],
    L4: [
      p("Respond rather than react", "Create a gap between trigger and response in real life.", [
        "Recall a recent trigger.",
        "Replay it slowly in your mind.",
        "Notice the first impulse.",
        "Imagine a deliberate response.",
        "Write what you would do next time.",
      ]),
    ],
    L5: [
      p("Apply emotional intelligence in difficult situations", "Use awareness, naming and choice under pressure.", [
        "Bring to mind a current difficult situation.",
        "Name what you feel and what the other person might feel.",
        "Identify your main goal in the situation.",
        "Choose one wise, respectful action.",
        "Write what you will do and when.",
      ]),
    ],
  },

  "relationship-intelligence": {
    L0: [
      p("Identify important relationships", "Notice who shapes your life and how.", [
        "List the five people who matter most to you.",
        "Write a word for what each relationship gives you.",
        "Notice which one you take for granted.",
        "Notice which needs attention.",
        "Choose one person to appreciate today.",
      ]),
    ],
    L1: [
      p("Observe communication patterns", "Watch how you and others speak to each other.", [
        "Choose one recent conversation.",
        "Notice your tone, pace and listening.",
        "Notice how the other person responded.",
        "Ask: what worked and what did not?",
        "Write one pattern you noticed.",
      ]),
    ],
    L2: [
      p("Practice active listening", "Hear another person fully before replying.", [
        "In your next conversation, let the other person finish.",
        "Reflect back what you heard in one sentence.",
        "Ask one clarifying question.",
        "Keep your advice to yourself unless asked.",
        "Note how the exchange felt.",
      ]),
    ],
    L3: [
      p("Express needs and boundaries", "Say what you need clearly and respectfully.", [
        "Identify one need you have been holding back.",
        "Write a clear, respectful sentence to express it.",
        "Notice the fear or resistance that arises.",
        "Practise saying it aloud once.",
        "Choose when to say it for real.",
      ]),
    ],
    L4: [
      p("Resolve disagreements constructively", "Address a real disagreement with care for both sides.", [
        "Choose one current or recent disagreement.",
        "Write what you need and what the other person might need.",
        "Find one point of genuine agreement.",
        "Plan a calm opening sentence.",
        "Write what you will say first.",
      ]),
    ],
    L5: [
      p("Build consistent trust and mutual understanding", "Make reliability and listening a steady habit.", [
        "Pick one relationship to strengthen this week.",
        "Keep one small promise you make.",
        "Ask one curious question each day.",
        "Notice what builds or erodes trust.",
        "Write a short weekly review.",
      ]),
    ],
  },

  "financial-intelligence": {
    L0: [
      p("Track daily spending", "Bring attention to where your money actually goes.", [
        "Record every amount you spend today.",
        "Write what you bought and why.",
        "Notice one purchase you barely remember making.",
        "Add the total.",
        "Write one sentence about what you see.",
      ]),
    ],
    L1: [
      p("Identify spending triggers", "Understand the feelings and cues behind spending.", [
        "Look at today's or this week's spending.",
        "For one purchase, ask what you were feeling.",
        "Name the trigger: boredom, stress, reward, habit.",
        "Notice one alternative way to meet that need.",
        "Write what you noticed.",
      ]),
    ],
    L2: [
      p("Create a basic budget", "Give every part of your income a simple purpose.", [
        "List your income for the month.",
        "List fixed expenses.",
        "Set a realistic amount for flexible spending.",
        "Assign an amount to savings.",
        "Write the plan where you will see it.",
      ]),
    ],
    L3: [
      p("Develop saving habits", "Turn saving into a small, regular practice.", [
        "Choose a specific goal or emergency fund.",
        "Set a fixed amount to save on a set day.",
        "Automate it if possible.",
        "Track your progress each week.",
        "Note any resistance you feel.",
      ]),
    ],
    L4: [
      p("Learn risk, investing and financial planning", "Study the basics of protecting and growing money.", [
        "Read one reliable article on risk or investing.",
        "Write three key ideas in your own words.",
        "Review your current risk exposure.",
        "Identify one planning question you still have.",
        "Note one safe next step.",
      ]),
    ],
    L5: [
      p("Develop long-term financial decision-making", "Make money decisions from a clear long-term view.", [
        "Review your current financial direction.",
        "Choose one major decision you face.",
        "Write the trade-offs over one, five and ten years.",
        "Choose the path that fits your values.",
        "Plan a review date.",
      ]),
    ],
  },
};
