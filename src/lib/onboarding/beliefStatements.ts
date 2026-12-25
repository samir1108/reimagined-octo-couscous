/**
 * beliefStatements — the 10 belief Likert statements used in onboarding.
 * Shared by the Beliefs screen and the Starting Mirror so both read the same
 * statements and map each one to a core loop.
 */
import type { CoreLoopId } from "@/lib/framework/loops";

export interface BeliefStatement {
  id: string;
  text: string;
  loop: CoreLoopId;
  originHint: string;
}

export const BELIEF_STATEMENTS: BeliefStatement[] = [
  { id: "not_enough", text: "I am not enough as I am.", loop: "worth", originHint: "approval was the price of belonging" },
  { id: "earn_love", text: "I must please others to be loved.", loop: "connection", originHint: "love felt conditional" },
  { id: "must_control", text: "If I stop controlling, things fall apart.", loop: "power", originHint: "control kept things from unravelling" },
  { id: "not_safe", text: "The world is not safe — I must stay alert.", loop: "safety", originHint: "the world felt unpredictable" },
  { id: "no_self", text: "I don't really know who I am.", loop: "identity", originHint: "roles were safer than a self" },
  { id: "no_trust", text: "I can't trust that things will work out.", loop: "origin", originHint: "the earliest sense of support" },
  { id: "can_stop", text: "I can't stop this habit even when I want to.", loop: "compulsion", originHint: "the loop itself became the reward" },
  { id: "only_achieving", text: "I am only valuable when I achieve.", loop: "worth", originHint: "performance earned belonging" },
  { id: "no_needs", text: "I must not need anyone.", loop: "connection", originHint: "need was treated as weakness" },
  { id: "feelings_unsafe", text: "My feelings are not safe to show.", loop: "safety", originHint: "feelings were not welcome" },
];

export const BELIEF_LIKERT_LABELS = ["Not true", "Rarely", "Sometimes", "Often", "Very true"] as const;

export function beliefKey(id: string): string {
  return `belief_${id}`;
}
