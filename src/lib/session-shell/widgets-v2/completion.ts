import type { WidgetFamily } from "./types";

/**
 * The line a family leaves behind when a practice is sealed. One honest
 * sentence per family — never a generic congratulations.
 */
export const COMPLETION_LINES: Record<WidgetFamily, string> = {
  arrival: "You landed before you moved.",
  breath: "The rhythm changed — the body will remember.",
  attention: "You noticed the wandering. That is the muscle.",
  body: "The body was heard, not fixed.",
  emotion: "It was named. It can move now.",
  inquiry: "The question opened wider than the answer.",
  journal: "One honest line is on the page.",
  wisdom: "You stopped at the line that caught you.",
  devotion: "The offering was made. Carry the warmth.",
  sound: "The room got quieter around you.",
  relational: "The space between you both changed.",
  behavior: "One small act, done without commentary.",
  integration: "Sealed. What was seen will not leak.",
  creative: "Something the mind cannot argue with exists now.",
  meta: "The container is yours to shape.",
  signals: "The body's signal was heard honestly.",
  consciousness: "The observer noticed the noticing.",
};

export function completionLine(family: WidgetFamily): string {
  return COMPLETION_LINES[family] ?? "Carried into the next step.";
}
