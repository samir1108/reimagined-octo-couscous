/**
 * selection.ts — metadata-aware widget selection (E1).
 *
 * The engines used to pick from their pool with only "already used" in mind,
 * which is how a can't-sleep sitting could open with "Start a Micro-Act" and a
 * crisis sitting could land on "Pause with Anger". Selection now reads the
 * widget's own metadata (family, engine, intensity, tags) together with the
 * sitting's context (gate, energy, role, grounding, objective/universe).
 *
 * It is still a pick, not a lookup: the candidates within a small band of the
 * best score are chosen from with the seeded RNG, so variety survives.
 */

import { getStepWidget } from "@/lib/session-shell/widgets/catalog";
import type { StepWidgetDefinition, WidgetFamily } from "@/lib/session-shell/widgets/types";
import { pick } from "./seededRandom";
import type { SlotContext } from "./types";

/** Widgets that ground the body and the senses; safe for crisis/rest sittings. */
export const GROUNDING_IDS = new Set<string>([
  "body_ground_close",
  "body_contact_sensation",
  "body_scan_sensation",
  "body_orientation",
  "body_palms",
  "body_seat",
  "body_hands",
  "body_tension",
  "body_release",
  "body_posture",
  "body_shoulders",
  "body_jaw",
  "body_balance",
  "move_chair_press",
  "arrival_posture",
  "sense_anchor_choice",
  "breath_comfortable_pace",
  "breath_long_exhale",
  "breath_sigh",
  "breath_hum",
  "rest_stop",
  "rest_comfort",
  "rest_breath",
]);

interface SemanticRule {
  match: RegExp;
  families: WidgetFamily[];
  weight: number;
}

const SEMANTIC_RULES: SemanticRule[] = [
  { match: /\b(sleep|insomnia|bedtime|bed|awake|restless)\b/, families: ["sleep", "stillness"], weight: 4 },
  { match: /\b(anxi\w*|panic\w*|worry|worried|overwhelm\w*|nervous|fear\w*|stress\w*)\b/, families: ["breath", "body", "stillness"], weight: 2.5 },
  { match: /\b(anger|angry|rage|irritat\w*|frustrat\w*|resent\w*)\b/, families: ["body", "breath", "stillness"], weight: 2 },
  { match: /\b(grief|loss|sad\w*|lonel\w*|heartbreak|hurt)\b/, families: ["heart", "relational"], weight: 2.5 },
  { match: /\b(relationship\w*|partner|marriage|family|friend\w*|conflict|argument|conversation)\b/, families: ["relational", "heart"], weight: 2.5 },
  { match: /\b(focus|attention|distract\w*|concentrat\w*|procrastinat\w*|scattered)\b/, families: ["focus", "stillness"], weight: 2.5 },
  { match: /\b(work|job|career|deadline|boss|money|finance\w*|salary|business)\b/, families: ["focus", "integration", "mind"], weight: 2 },
  { match: /\b(creativ\w*|art|idea\w*|stuck|block)\b/, families: ["mind", "nature", "movement"], weight: 2 },
  { match: /\b(purpose|meaning|direction|values|decision|choice)\b/, families: ["integration", "devotion", "stillness"], weight: 2 },
  { match: /\b(pain|ache|sick|health|somati\w*|tension|breath)\b/, families: ["body", "breath"], weight: 2.5 },
  { match: /\b(devotion\w*|prayer|faith|surrender|gratitude|thanks)\b/, families: ["devotion", "heart", "sound"], weight: 2.5 },
  { match: /\b(ground\w*|safe\w*|numb|dissociat\w*)\b/, families: ["body", "breath"], weight: 2.5 },
];

const SLEEP_INTENT = /\b(sleep|insomnia|bedtime|bed|can't sleep|cant sleep|awake)\b|\bnight\b.*\b(rest|sleep|wind)\b/;
const CALM_FAMILIES: WidgetFamily[] = ["stillness", "breath", "body", "nature"];
const ACTIVE_FAMILIES: WidgetFamily[] = ["energy", "movement", "challenge", "focus"];

/** How well a widget fits the sitting it is being considered for. Higher is better. */
export function scoreWidgetForContext(widget: StepWidgetDefinition | undefined, ctx: SlotContext): number {
  if (!widget) return -100;
  let score = 0;
  const tags = new Set(widget.tags.map((tag) => tag.toLowerCase()));
  const gate = String(ctx.gate ?? "").toLowerCase();
  const energy = String(ctx.energy ?? "").toLowerCase();
  const intent = `${ctx.objective ?? ""} ${ctx.universe ?? ""}`.toLowerCase();

  // Intensity agreement: gentle sittings should not receive demanding widgets.
  if (widget.intensity > ctx.intensity) score -= (widget.intensity - ctx.intensity) * 5;
  else score -= Math.abs(ctx.intensity - widget.intensity) * 0.4;

  // Gate: explicit tag first, then the rhythm of the hour.
  if (gate && gate !== "any") {
    if (tags.has(gate)) score += 4;
    if (gate === "night") {
      if (widget.family === "sleep" || widget.family === "stillness") score += 3;
      if (widget.family === "energy" || widget.family === "challenge") score -= 4;
      if (widget.engine === "breath_hold") score -= 3;
    } else if (gate === "morning") {
      if (widget.family === "energy" || widget.family === "focus") score += 2;
      if (widget.family === "sleep") score -= 3;
      if (widget.family === "stillness") score += 1;
    } else if (gate === "evening") {
      if (widget.family === "heart" || widget.family === "stillness" || widget.family === "integration") score += 2;
      if (widget.family === "challenge") score -= 3;
    } else if (gate === "midday") {
      if (widget.family === "focus") score += 2;
      if (widget.family === "sleep") score -= 3;
    }
  }

  // Energy: explicit tag, then effort expectations.
  if (energy) {
    if (tags.has(energy)) score += 3;
    if (energy === "low") {
      if (widget.intensity > 2) score -= 4;
      if (CALM_FAMILIES.includes(widget.family)) score += 1;
    } else if (energy === "high") {
      if (ACTIVE_FAMILIES.includes(widget.family)) score += 2;
      if (widget.engine === "breath_hold") score += 1;
    }
  }

  // Role rhythm: openings settle, closings integrate, expression relates.
  if (ctx.role === "arrive" || ctx.role === "settle") {
    if (CALM_FAMILIES.includes(widget.family)) score += 1.5;
    if (widget.intensity > 2) score -= 2;
  } else if (ctx.role === "integrate") {
    if (widget.family === "integration" || widget.family === "relational" || widget.family === "mind") score += 1.5;
  } else if (ctx.role === "express") {
    if (widget.family === "relational" || widget.family === "heart" || widget.family === "mind") score += 1;
  }

  // Grounding sittings: known grounding practices first; never arousing work.
  if (ctx.groundingOnly) {
    if (GROUNDING_IDS.has(widget.id)) score += 6;
    if (widget.family === "challenge" || widget.family === "energy") score -= 6;
    if (["body", "breath", "stillness"].includes(widget.family)) score += 2;
    if (widget.engine === "breath_hold") score -= 10;
  }

  // Intent / universe affinity — the words the reader actually used.
  for (const rule of SEMANTIC_RULES) {
    if (rule.match.test(intent) && rule.families.includes(widget.family)) score += rule.weight;
  }
  if (SLEEP_INTENT.test(intent)) {
    if (widget.family === "sleep") score += 4;
    if (/(sleep|rest|unload|stillness|wind)/i.test(widget.id)) score += 2;
    if (widget.family === "energy" || widget.family === "challenge") score -= 3;
  }

  return score;
}

/**
 * Pick a widget from an engine's pool for this slot context.
 *
 * Hard ceiling first: if the pool holds widgets gentle enough for the reader's
 * intensity, the ones above it are removed before scoring. Within the best
 * scoring band the seeded pick keeps the sitting from being a lookup table.
 */
export function selectWidgetForContext(pool: readonly string[], ctx: SlotContext, seed: string): string {
  const candidates = pool.map((id) => ({ id, widget: getStepWidget(id) }));
  const fresh = candidates.filter((c) => !ctx.avoid.includes(c.id));
  let usable = fresh.length > 0 ? fresh : candidates;

  if (usable.length === 0) return pool[0] ?? "";

  const gentle = usable.filter((c) => (c.widget?.intensity ?? 3) <= ctx.intensity);
  if (gentle.length > 0) usable = gentle;

  if (ctx.groundingOnly) {
    const calm = usable.filter(
      (c) => (c.widget?.intensity ?? 3) <= 2 && c.widget?.family !== "challenge" && c.widget?.family !== "energy",
    );
    if (calm.length > 0) usable = calm;
  }

  const scored = usable.map((c) => ({ id: c.id, score: scoreWidgetForContext(c.widget, ctx) }));
  const best = Math.max(...scored.map((s) => s.score));
  const band = 1.5;
  const top = scored.filter((s) => s.score >= best - band).map((s) => s.id);
  return pick(top.length > 0 ? top : usable.map((c) => c.id), seed);
}
