import type { PracticeWidgetKind } from "../types";

export interface CategoryFlavor {
  /** Preferred practice widget for this category. */
  widget: PracticeWidgetKind;
  /** Short noun used in instructions. */
  anchor: string;
  /** First step: how the category begins the practice. */
  open: string;
  /** Fourth step: the category-specific action. Supports {method} and {keyword}. */
  action: string;
  /** Final step: how the category closes and records. */
  close: string;
}

export const CATEGORY_FLAVOR: Record<string, CategoryFlavor> = {
  "classical-yoga": {
    widget: "movement",
    anchor: "posture",
    open: "Stand or sit with the spine long and the jaw soft.",
    action: "Move slowly through one posture that expresses {method}, breathing into the place that stretches.",
    close: "Pause at the end and notice the body's new tone.",
  },
  "kriya-pranayama": {
    widget: "breath",
    anchor: "breath",
    open: "Sit tall, close the eyes and let the first breath arrive on its own.",
    action: "Do three gentle rounds of counted breathing that carry {method} — equal in, longer out, never forcing.",
    close: "Sit for a few breaths after and notice the mind's quietness.",
  },
  "meditation-mindfulness": {
    widget: "observation",
    anchor: "awareness",
    open: "Sit comfortably, let the body settle and lower or close the eyes.",
    action: "Rest the attention on the breath and, with {method} in mind, simply note whatever arises.",
    close: "When you open the eyes, carry the same gentle attention into the next minute.",
  },
  "self-inquiry-vedanta": {
    widget: "knowledge",
    anchor: "self-inquiry",
    open: "Sit upright and turn the attention from the world back to yourself.",
    action: "Hold the question 'Who am I?' alongside {method}, and ask: to whom does this thought arise?",
    close: "Rest for a moment in whatever remains when the question settles.",
  },
  "bhakti-devotion": {
    widget: "reflection",
    anchor: "devotion",
    open: "Place a hand on the heart and soften the chest.",
    action: "Repeat a name or verse that carries {method}, letting the meaning sink in.",
    close: "Offer the practice and any remaining feeling to the Beloved.",
  },
  "tantra-energy": {
    widget: "breath",
    anchor: "energy",
    open: "Sit with a long spine and let the pelvis feel heavy and grounded.",
    action: "Visualise a warm current rising with the in-breath and settling with the out-breath, holding {method} in the heart.",
    close: "Let the energy settle and sense the body as one field.",
  },
  "nath-siddha": {
    widget: "breath",
    anchor: "inner technique",
    open: "Sit steady, chin slightly tucked, and take three slow breaths.",
    action: "Use the technique of {method} — gentle locks, slow retention and attention resting at the brow.",
    close: "Release the effort and sit motionless for a few breaths.",
  },
  "karma-seva": {
    widget: "social",
    anchor: "act of service",
    open: "Bring to mind one person whose life you can lighten today.",
    action: "Do one concrete act that expresses {method}, with full attention and no expectation of return.",
    close: "Notice who acted, and let the result go.",
  },
  "psychology-neuroscience": {
    widget: "reflection",
    anchor: "pattern",
    open: "Sit with a notebook and name plainly what is happening right now.",
    action: "Map the trigger, the thought and the behaviour, then test the reframe that {method} points to.",
    close: "Record one small experiment you will run before the next session.",
  },
  "philosophy-wisdom": {
    widget: "knowledge",
    anchor: "contemplation",
    open: "Take a single idea and hold it like a stone in the hand.",
    action: "Turn {method} over — write the claim, its evidence and its opposite, then choose your position.",
    close: "Write one sentence you would defend to a friend.",
  },
  "lost-ancient-arts": {
    widget: "reflection",
    anchor: "ritual",
    open: "Create a small ritual space — quiet, dim and intentional.",
    action: "Perform one symbolic act that carries {method}, letting the gesture speak.",
    close: "Record the image, feeling or insight that arrived.",
  },
  "modern-therapy": {
    widget: "reflection",
    anchor: "felt sense",
    open: "Sit or lie down and let the body show you what it is carrying.",
    action: "Notice the felt sense of {method}, describe it in words, then take one small caring step.",
    close: "Write one sentence of kindness to yourself about what surfaced.",
  },
  "occult-mystic-arts": {
    widget: "reflection",
    anchor: "symbol",
    open: "Choose a symbol, planet or image that matches today's theme.",
    action: "Gaze at or draw it while holding {method}, then listen inwardly for the response.",
    close: "Note what the symbol showed, without judging accuracy.",
  },
  "loop-master": {
    widget: "observation",
    anchor: "loop",
    open: "Recall the moment the loop usually begins.",
    action: "Interrupt the pattern with one small replacement that carries {method}.",
    close: "Note when it fired and how the interruption went.",
  },
  "life-domain": {
    widget: "decision",
    anchor: "next action",
    open: "Open to today's practical question and write it down plainly.",
    action: "Turn {method} into one concrete next action: what, when and where.",
    close: "Schedule it in your calendar before leaving the practice.",
  },
  "youth-modern": {
    widget: "movement",
    anchor: "experiment",
    open: "Set a timer for two minutes and start before you feel ready.",
    action: "Run one playful experiment with {method} and see what changes.",
    close: "Share or jot down the one thing you learned.",
  },
  "sacred-feminine-masculine": {
    widget: "reflection",
    anchor: "cycle",
    open: "Sit with a hand low on the belly and feel the rhythm of the day.",
    action: "Reflect on how {method} moves through your cycles, lineage and roles.",
    close: "Offer one word of gratitude to your body and your line.",
  },
  "ai-channeled": {
    widget: "reflection",
    anchor: "reflection",
    open: "Open a calm, honest conversation with the inner voice you trust.",
    action: "Ask what {method} means for you specifically today and write the answer.",
    close: "Keep one line of the answer as a bookmark.",
  },
};

export function categoryFlavor(category: string): CategoryFlavor {
  return (
    CATEGORY_FLAVOR[category] ?? {
      widget: "reflection",
      anchor: "practice",
      open: "Find a quiet moment and let the attention settle on the body.",
      action: "Explore {method} slowly and without forcing anything.",
      close: "Note one line about what you noticed.",
    }
  );
}
