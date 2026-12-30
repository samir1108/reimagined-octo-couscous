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

export const PRIORITY_SEEDS_2: DomainSeeds = {
  "work-intelligence": {
    L0: [
      p("Identify daily priorities", "Name the few things that matter most today.", [
        "List everything on your mind for today.",
        "Choose the three tasks that matter most.",
        "Write them in order of importance.",
        "Notice how it feels to decide.",
        "Keep the list visible.",
      ]),
    ],
    L1: [
      p(
        "15-minute focused work",
        "Work on one task with full attention for fifteen minutes.",
        [
          "Choose one important task.",
          "Remove your phone and extra tabs.",
          "Set a timer for fifteen minutes.",
          "Work only on that task.",
          "Note where your attention wandered.",
        ],
        15,
      ),
    ],
    L2: [
      p(
        "Deep-work sessions",
        "Protect a longer block of uninterrupted concentration.",
        [
          "Schedule a 45-minute block.",
          "Decide the exact output before starting.",
          "Close all distractions.",
          "Work until the timer ends.",
          "Write what you finished.",
        ],
        45,
      ),
    ],
    L3: [
      p("Manage distractions", "Notice and manage the things that pull your attention away.", [
        "List your three most common distractions.",
        "Choose one to reduce today.",
        "Notice the urge before you act on it.",
        "Return to the task.",
        "Write what helped.",
      ]),
    ],
    L4: [
      p("Build systems and workflows", "Design a repeatable way to get important work done.", [
        "Pick a task you repeat regularly.",
        "Write the steps in order.",
        "Remove one unnecessary step.",
        "Try the workflow once.",
        "Note what to refine.",
      ]),
    ],
    L5: [
      p("Sustainable high-quality execution", "Deliver consistent good work without burning out.", [
        "Review last week's work rhythm.",
        "Identify one source of depletion.",
        "Adjust your plan.",
        "Set a sustainable pace.",
        "Write your personal quality standard.",
      ]),
    ],
  },

  "health-intelligence": {
    L0: [
      p("Basic health awareness", "Know the basics of your own health.", [
        "List the main areas: sleep, food, movement, stress.",
        "Rate each from one to ten.",
        "Notice which one needs attention.",
        "Write one question for a professional if needed.",
        "Choose one small focus.",
      ]),
    ],
    L1: [
      p("Track sleep, movement and energy", "Observe the basics daily.", [
        "Write last night's sleep hours.",
        "Note today's movement minutes.",
        "Rate your energy this morning.",
        "Record the numbers for a few days.",
        "Look for one pattern.",
      ]),
    ],
    L2: [
      p("Build consistent movement routines", "Make movement regular and sustainable.", [
        "Pick a movement you enjoy.",
        "Choose a fixed time and place.",
        "Start with a small daily amount.",
        "Mark each day you did it.",
        "Adjust so it stays easy.",
      ]),
    ],
    L3: [
      p("Develop sustainable sleep and nutrition habits", "Create habits that support daily recovery.", [
        "Choose one sleep habit to improve.",
        "Choose one nutrition habit to improve.",
        "Make each habit small and specific.",
        "Track them for several days.",
        "Note what helped them stick.",
      ]),
    ],
    L4: [
      p("Integrate physical and mental wellness", "Connect body care with emotional steadiness.", [
        "Notice how stress appears in your body.",
        "Choose one movement or breath practice.",
        "Do it when tension rises.",
        "Note the effect on your mind.",
        "Write what worked.",
      ]),
    ],
    L5: [
      p("Maintain evidence-based lifelong health habits", "Use evidence to keep your health on track over time.", [
        "Review your health routine honestly.",
        "Check one claim against a reliable source.",
        "Change one thing that is not working.",
        "Plan a periodic review.",
        "Write your lasting health principles.",
      ]),
    ],
  },

  "shadow-work": {
    L0: [
      p("Identify discomfort", "Notice what you avoid feeling or facing.", [
        "Pause and recall a recent discomfort.",
        "Name the feeling and the situation.",
        "Notice the urge to distract or dismiss it.",
        "Stay with it for one breath.",
        "Write what you noticed.",
      ]),
    ],
    L1: [
      p("Notice triggers", "Catch the moments that provoke a strong reaction.", [
        "Recall one strong reaction from today or recently.",
        "Name the trigger precisely.",
        "Notice the feeling underneath.",
        "Ask what it reminds you of.",
        "Write the trigger pattern.",
      ]),
    ],
    L2: [
      p("Journal patterns", "See repeating themes in your reactions.", [
        "Look over several recent reactions.",
        "Write what keeps repeating.",
        "Name the pattern in your own words.",
        "Notice what need sits beneath it.",
        "Ask one honest question.",
      ]),
    ],
    L3: [
      p("Explore projections", "See what you judge in others and own it back.", [
        "Choose someone who irritates you.",
        "Name the quality you dislike.",
        "Ask where that quality lives in you.",
        "Find a small, honest example.",
        "Write what you can own.",
      ]),
    ],
    L4: [
      p("Change responses", "Practise a new response to an old trigger.", [
        "Recall a familiar trigger.",
        "Notice your usual response.",
        "Write one alternative response.",
        "Rehearse it in your mind.",
        "Try it the next time it happens.",
      ]),
    ],
    L5: [
      p("Integrate insights", "Bring what you have learnt into a more whole self.", [
        "Review your shadow-work notes.",
        "Name one pattern you have softened.",
        "Notice how it now shows up.",
        "Choose one small act of integration.",
        "Write a short reflection.",
      ]),
    ],
  },

  memory: {
    L0: [
      p("Recall 3 things", "Exercise recall by retrieving three things you know.", [
        "Think of a topic you know well.",
        "Recall three facts without checking.",
        "Check whether you were right.",
        "Notice what was easy or hard.",
        "Write the three things.",
      ]),
    ],
    L1: [
      p("Memory journaling", "Write to strengthen memory and awareness.", [
        "At the end of the day, write what you learned.",
        "Note one thing you want to remember.",
        "Explain it in your own words.",
        "Write why it matters.",
        "Review the entry tomorrow.",
      ]),
    ],
    L2: [
      p("Active recall", "Test yourself instead of re-reading.", [
        "Choose a topic you are learning.",
        "Close the source.",
        "Write everything you remember.",
        "Check what you missed.",
        "Review only those gaps.",
      ]),
    ],
    L3: [
      p("Spaced repetition", "Review material at growing intervals.", [
        "Pick a set of items to remember.",
        "Review them today.",
        "Schedule reviews for tomorrow and next week.",
        "Test recall before looking.",
        "Note what sticks.",
      ]),
    ],
    L4: [
      p("Connect concepts", "Link new ideas to what you already know.", [
        "Take a new idea you learned.",
        "Find two things you already know to link it to.",
        "Draw or write the connection.",
        "Explain why the link makes sense.",
        "Use the connection in a real example.",
      ]),
    ],
    L5: [
      p("Independent learning", "Direct your own learning with evidence of progress.", [
        "Choose a learning goal.",
        "Break it into smaller steps.",
        "Set a weekly schedule.",
        "Test yourself regularly.",
        "Review and adjust the plan.",
      ]),
    ],
  },

  "creative-thinking": {
    L0: [
      p("Observe an object", "Train your eye by looking closely at ordinary things.", [
        "Pick an ordinary object.",
        "Look at it for one full minute.",
        "Notice details you usually miss.",
        "Write five words that describe it.",
        "Find one surprising quality.",
      ]),
    ],
    L1: [
      p("Generate ideas", "Practise producing many ideas without judging.", [
        "Pick a simple prompt or problem.",
        "Set a timer for three minutes.",
        "Write as many ideas as you can.",
        "Do not edit or judge.",
        "Circle the two most interesting.",
      ]),
    ],
    L2: [
      p("Create something", "Make a small finished thing from an idea.", [
        "Choose one idea.",
        "Decide what small thing you can make.",
        "Make a rough first version.",
        "Notice what works.",
        "Show or save it.",
      ]),
    ],
    L3: [
      p("Experiment", "Try something without needing it to succeed.", [
        "Pick one creative idea.",
        "Change the rules or constraints.",
        "Try a version you have never done.",
        "Notice what surprises you.",
        "Write what you learned.",
      ]),
    ],
    L4: [
      p("Complete projects", "Carry a creative project through to finished.", [
        "Choose one unfinished project.",
        "Define what done means for it.",
        "Work on it in a single session.",
        "Finish and publish or share.",
        "Note how completion felt.",
      ]),
    ],
    L5: [
      p("Consistent creative output", "Create regularly as a steady practice.", [
        "Choose a regular creative time.",
        "Set a small, repeatable output.",
        "Keep going even on low days.",
        "Review your work weekly.",
        "Share one thing you made.",
      ]),
    ],
  },

  compassion: {
    L0: [
      p("Notice suffering", "See when someone is struggling.", [
        "Look around today for someone who is struggling.",
        "Notice the situation without turning away.",
        "Name what they might be feeling.",
        "Notice your own heart's response.",
        "Write one sentence.",
      ]),
    ],
    L1: [
      p("Kindness reflection", "Warm the heart toward yourself and others.", [
        "Sit quietly and think of someone you care about.",
        "Repeat silently: may you be well.",
        "Think of someone neutral.",
        "Repeat the same wish.",
        "Notice how the heart feels.",
      ]),
    ],
    L2: [
      p("Small helpful act", "Turn care into a concrete action.", [
        "Identify one small need you can meet.",
        "Do it today.",
        "Do it with attention, not for credit.",
        "Notice the other person's response.",
        "Write what you did.",
      ]),
    ],
    L3: [
      p("Perspective taking", "Imagine another person's point of view accurately.", [
        "Think of a conflict or distance in a relationship.",
        "Describe the situation from their side.",
        "Ask what they might need or fear.",
        "Notice where your view was incomplete.",
        "Write one thing you now understand.",
      ]),
    ],
    L4: [
      p("Compassionate communication", "Speak with honesty and care when it matters.", [
        "Choose a difficult conversation.",
        "Write what you want to say honestly.",
        "Add care for the other person.",
        "Balance firmness and kindness.",
        "Practise it aloud once.",
      ]),
    ],
    L5: [
      p("Consistent compassionate action", "Let care become a steady habit.", [
        "Choose one person or cause you want to support.",
        "Decide a small repeating action.",
        "Keep it up for the week.",
        "Notice when you resist.",
        "Write what changed.",
      ]),
    ],
  },

  discipline: {
    L0: [
      p("Complete one task", "Take the first step: finish one small task.", [
        "Pick one small task.",
        "Do it now.",
        "Finish it before starting anything else.",
        "Tick it off.",
        "Notice how it felt.",
      ]),
    ],
    L1: [
      p("Daily routine", "Anchor your day with a simple structure.", [
        "Write three things you want to do daily.",
        "Choose a time for each.",
        "Follow the order today.",
        "Check them off.",
        "Notice what disrupted the routine.",
      ]),
    ],
    L2: [
      p("Habit tracking", "Track a habit to make it visible.", [
        "Choose one habit.",
        "Write it where you will see it.",
        "Mark each day you do it.",
        "Review the week without judgment.",
        "Adjust the plan.",
      ]),
    ],
    L3: [
      p("Remove friction", "Make the good habit easier to start.", [
        "Look at your chosen habit.",
        "Find what makes it hard to start.",
        "Remove one obstacle.",
        "Put the cue in plain sight.",
        "Test it today.",
      ]),
    ],
    L4: [
      p("Maintain routine", "Keep the routine going through low motivation.", [
        "Review your routine.",
        "Notice where you slipped.",
        "Plan a smaller version for hard days.",
        "Keep the streak alive.",
        "Write what helped.",
      ]),
    ],
    L5: [
      p("Self-directed consistency", "Sustain your discipline on your own terms.", [
        "Review your last four weeks.",
        "Identify what systems worked.",
        "Set your own standard.",
        "Adjust for what matters now.",
        "Write your personal commitment.",
      ]),
    ],
  },

  "fear-intelligence": {
    L0: [
      p("Name fear", "Bring fear into the light by naming it.", [
        "Pause and notice any fear or worry.",
        "Write exactly what you fear.",
        "Rate how strong it feels from one to ten.",
        "Notice where it sits in the body.",
        "Breathe once.",
      ]),
    ],
    L1: [
      p("Identify trigger", "Notice what sparks fear.", [
        "Recall a moment fear arose.",
        "Name the specific trigger.",
        "Notice what you told yourself it meant.",
        "Rate the actual danger.",
        "Write what you found.",
      ]),
    ],
    L2: [
      p("Explore assumptions", "Question the predictions fear makes.", [
        "Take one fear.",
        "Write the worst-case story in full.",
        "Ask how likely it really is.",
        "Ask what you could do if it happened.",
        "Write one more reasonable expectation.",
      ]),
    ],
    L3: [
      p("Gradual safe exposure", "Approach fear in small, safe steps.", [
        "Choose one manageable fear.",
        "Write a small first step.",
        "Do that step only.",
        "Notice what actually happened.",
        "Record what you learned.",
      ]),
    ],
    L4: [
      p("Make values-based decisions", "Choose action by what matters, not by fear.", [
        "Name one decision you are avoiding.",
        "Write what fear recommends.",
        "Write what your values recommend.",
        "Choose the smaller brave action.",
        "Do it.",
      ]),
    ],
    L5: [
      p("Adaptive response", "Respond to fear with steadiness.", [
        "Notice fear as it arises.",
        "Take one slow breath.",
        "Ask: what does this moment ask of me?",
        "Choose a grounded response.",
        "Write what helped.",
      ]),
    ],
  },

  communication: {
    L0: [
      p("Observe speech", "Notice how you speak and how others respond.", [
        "In your next conversation, listen to your own words.",
        "Notice your tone and pace.",
        "Notice the effect on the other person.",
        "Identify one thing to improve.",
        "Write it down.",
      ]),
    ],
    L1: [
      p("Listen carefully", "Give another person your full attention.", [
        "In one conversation, put your phone away.",
        "Keep your attention on the speaker.",
        "Do not interrupt.",
        "Summarise what you heard.",
        "Notice the difference.",
      ]),
    ],
    L2: [
      p("Clear expression", "Say what you mean simply and clearly.", [
        "Think of something you need to say.",
        "Write it in one clear sentence.",
        "Remove unnecessary words.",
        "Say it in a real conversation.",
        "Notice the response.",
      ]),
    ],
    L3: [
      p("Assertive communication", "Speak your needs respectfully and firmly.", [
        "Choose a situation where you need to say no or set a limit.",
        "Write a clear, calm sentence.",
        "Practise it aloud.",
        "Say it when ready.",
        "Note how it felt.",
      ]),
    ],
    L4: [
      p("Handle difficult conversations", "Have the conversation you have been avoiding.", [
        "Choose one difficult conversation.",
        "Write your opening line.",
        "Decide what outcome matters most.",
        "Have the conversation calmly.",
        "Write what happened.",
      ]),
    ],
    L5: [
      p("Adapt communication to context", "Communicate well with different people and settings.", [
        "Notice who you find hard to communicate with.",
        "Consider what they need to hear.",
        "Adjust your tone and words.",
        "Try it.",
        "Write what improved.",
      ]),
    ],
  },

  resilience: {
    L0: [
      p("Identify challenge", "Name the challenge you are facing.", [
        "Write the biggest challenge you are facing now.",
        "Describe it honestly in a few lines.",
        "Notice what feels hardest.",
        "Ask what is in your control.",
        "Choose one small action.",
      ]),
    ],
    L1: [
      p("Notice response", "See how you react to difficulty.", [
        "Recall a recent difficulty.",
        "Notice what you did or wanted to do.",
        "Name the feeling behind it.",
        "Ask what helped.",
        "Write one thing you learned.",
      ]),
    ],
    L2: [
      p("Recovery routine", "Create a routine that restores you.", [
        "List two things that calm you.",
        "Choose one to do when stress rises.",
        "Plan when you will use it.",
        "Try it after a hard moment.",
        "Note the effect.",
      ]),
    ],
    L3: [
      p("Problem-solving", "Turn difficulty into solvable steps.", [
        "Write the problem in one sentence.",
        "Break it into smaller parts.",
        "Choose one part to work on today.",
        "Take one small step.",
        "Note what changed.",
      ]),
    ],
    L4: [
      p("Adapt to setbacks", "Adjust your plan without losing direction.", [
        "Recall a recent setback.",
        "Write what changed because of it.",
        "Adjust your plan.",
        "Choose a new next step.",
        "Do one thing today.",
      ]),
    ],
    L5: [
      p("Sustain adaptive coping", "Keep adapting with steadiness.", [
        "Review how you handled recent challenges.",
        "Notice what worked and what did not.",
        "Keep one helpful habit.",
        "Ask for support if needed.",
        "Write your personal coping principles.",
      ]),
    ],
  },

  purpose: {
    L0: [
      p("Identify interests", "Notice what genuinely interests you.", [
        "List five activities that absorb you.",
        "Note what they have in common.",
        "Notice which one you would do again.",
        "Ask why it draws you.",
        "Write a sentence about it.",
      ]),
    ],
    L1: [
      p("Explore values", "Clarify the values that matter most.", [
        "Choose five values from a shortlist.",
        "Narrow to three.",
        "Write why each matters.",
        "Notice where they show up today.",
        "Choose one to act on.",
      ]),
    ],
    L2: [
      p("Write purpose statement", "Put your purpose into words.", [
        "Use your values and interests.",
        "Complete: I want to live in a way that...",
        "Write a short purpose statement.",
        "Read it aloud.",
        "Let it be imperfect.",
      ]),
    ],
    L3: [
      p("Set meaningful goals", "Turn purpose into concrete goals.", [
        "Choose one goal that serves your purpose.",
        "Write what success looks like.",
        "Break it into steps.",
        "Set a deadline.",
        "Choose the first step.",
      ]),
    ],
    L4: [
      p("Align daily actions", "Connect your daily choices to purpose.", [
        "Look at today's plan.",
        "Ask which tasks serve your purpose.",
        "Adjust one choice.",
        "Complete one aligned task.",
        "Note how it felt.",
      ]),
    ],
    L5: [
      p("Reassess and sustain direction", "Keep your purpose alive as life changes.", [
        "Review your purpose statement.",
        "Notice what has changed.",
        "Update the wording.",
        "Check alignment in each life area.",
        "Write one commitment for the next month.",
      ]),
    ],
  },

  gratitude: {
    L0: [
      p("Name one thing", "Notice one thing you appreciate.", [
        "Think of one thing that went well today.",
        "Describe it in a sentence.",
        "Notice the feeling in your body.",
        "Say thank you silently.",
        "Write it down.",
      ]),
    ],
    L1: [
      p("Gratitude journal", "Build a daily gratitude habit.", [
        "Write three things you are grateful for.",
        "Write why each matters.",
        "Do it at the same time daily.",
        "Notice how it feels.",
        "Re-read yesterday's entry.",
      ]),
    ],
    L2: [
      p("Express appreciation", "Tell someone you appreciate them.", [
        "Think of someone who helped you.",
        "Write what you appreciate.",
        "Say or message it to them today.",
        "Notice their response.",
        "Record how it felt.",
      ]),
    ],
    L3: [
      p("Notice overlooked positives", "See the good you have stopped noticing.", [
        "Choose a routine part of your day.",
        "Look for something good in it.",
        "Name what sustains you there.",
        "Write it down.",
        "Do the same tomorrow.",
      ]),
    ],
    L4: [
      p("Practise gratitude during challenges", "Find what holds you up in difficulty.", [
        "Bring to mind a current difficulty.",
        "Look for one thing that is still good.",
        "Name it honestly.",
        "Notice the feeling.",
        "Write a line of thanks.",
      ]),
    ],
    L5: [
      p("Integrate appreciation into life", "Let gratitude become a steady lens.", [
        "Begin the day naming one thing you appreciate.",
        "During the day, pause to say thanks.",
        "At night, review without judgment.",
        "Write what changed in you.",
        "Keep the habit going.",
      ]),
    ],
  },
};
