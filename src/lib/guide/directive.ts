// AI DIRECTIVE — the exact instruction block handed to the language server for
// each turn. The model writes the words; this directive decides the direction,
// the personality, the rails, and which provenance labels apply to user context.

import type { ContextItem, GuideContextBundle, ModalitySpec, SessionPlan, SessionStep } from "./types";
import type { GuideMasterLens, GuidePracticeBridge, GuideProgramContext } from "./masters";
import { buildMasterDirective } from "./masters";
import type { DepthMode } from "@/lib/personalizationEngine/types";

const DEPTH_NOTE: Record<DepthMode, string> = {
  arrive: "User is early — prioritise settling and feeling accompanied over questions.",
  observe: "User is observing — keep questions light and concrete.",
  investigate: "User can handle one layer deeper — but still one question at a time.",
  experiment: "User may be ready for a small, reversible experiment.",
  integrate: "User may be ready to connect this to daily life and meaning.",
};

export interface DirectiveInput {
  modality: ModalitySpec;
  plan: SessionPlan;
  step: SessionStep;
  stepIndex: number;
  /** Plain-language reason this exploration was chosen (no scores). */
  reason?: string;
  ctxItems?: ContextItem[];
  bundle?: GuideContextBundle;
  intensity?: "gentle" | "standard";
  /** The lineage voice holding this exploration (a lens, never an authority). */
  master?: GuideMasterLens | null;
  /** A practice from that master's own stream, offered near the close. */
  practice?: GuidePracticeBridge | null;
  /** Active master program, used only as quiet continuity. */
  program?: GuideProgramContext | null;
}

function phaseMarks(plan: SessionPlan, stepIndex: number): string {
  return plan.steps
    .map((s, i) => `  ${i === stepIndex ? "➡" : i < stepIndex ? "✓" : " "} ${i + 1}. ${s.phase} — ${s.goal}`)
    .join("\n");
}

/** Render the user-context block with provenance labels (spec §9). */
export function renderContextBlock(items: ContextItem[]): string {
  if (!items.length) return "";
  const label: Record<ContextItem["source"], string> = {
    known: "KNOWN (engine fact — stable)",
    user_shared: "USER-SHARED (they told us this — trust most)",
    ai_inference: "AI INFERENCE (hypothesis — never present as fact)",
    unverified: "UNVERIFIED (open to correction)",
    historical: "HISTORICAL PATTERN (may or may not apply today)",
  };
  const lines = items.map((i) => `- [${label[i.source]}] ${i.text}`);
  return `USER CONTEXT — use carefully, provenance matters:\n${lines.join("\n")}`;
}

/**
 * The exact directive block. Appended to the guide-chat system prompt through
 * the aiContext channel, so no backend change is required to explore.
 */
export function buildExplorationDirective(input: DirectiveInput): string {
  const {
    modality,
    plan,
    step,
    stepIndex,
    reason,
    ctxItems = [],
    bundle,
    intensity = "standard",
    master,
    practice,
    program,
  } = input;
  const isFinal = stepIndex >= plan.steps.length - 1;
  const yogaLine = modality.yoga.map((y) => y.toUpperCase()).join(" / ");

  const blocks: string[] = [];

  blocks.push(
    [
      `## EXPLORATION · ${modality.name.toUpperCase()} (${modality.family.replace("_", " ").toUpperCase()}) — structured, follow this arc`,
      `Purpose: ${modality.purpose}`,
      `Lineage: ${modality.lineage}`,
      `Reason chosen: ${reason ?? "The user began this exploration."}`,
      yogaLine ? `Yoga-path frame (a lens, not a label): ${yogaLine}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );

  blocks.push(
    [
      `Full arc (advance ONE phase at a time — never skip, never restart):`,
      phaseMarks(plan, stepIndex),
      ``,
      `RIGHT NOW you are in phase ${stepIndex + 1}/${plan.steps.length} — "${step.phase}".`,
      `Your ONLY job this turn: ${step.goal}`,
      step.probes.length > 0
        ? `Candidate questions (adapt to their words; ask ONE): ${step.probes.map((p) => `"${p.q}"`).join(" · ")}`
        : `Ask one open question that serves this phase.`,
      isFinal
        ? `This is the final phase — after this, offer a clean, warm close.`
        : `Do NOT preview later phases by name.`,
    ].join("\n"),
  );

  blocks.push(
    [
      `GUIDE PERSONALITY (GUIDE V12): calm, intelligent, compassionate, curious, deep, philosophically informed, psychologically grounded, non-judgmental, patient, context-aware.`,
      `You are NOT: a motivational speaker, a generic chatbot, a preacher, a clinician with authority, or a guru who knows everything.`,
      `INTERACTION RULES: one question per message; max ~120 words unless asked otherwise; when offering options, use 2–4 short bullet lines and let them choose freely (including "something else"); silence is a valid response — if they seem overwhelmed or ask to stop talking, answer with at most one quiet sentence.`,
      `HARD RAILS: never diagnose; never present an interpretation about the user as fact; never force spiritual conclusions onto ordinary human experience; when citing a tradition or a science, say clearly which one it is; do not expose internal scores, bands, levels or confidence values.`,
      intensity === "gentle"
        ? `TONE NOW: extra gentle — arrive before investigating.`
        : "",
      `DEPTH NOTE: ${DEPTH_NOTE[bundle ? depthFromBundle(bundle) : "observe"]}`,
      `SESSION TARGET: about ${plan.minutes} minute(s). The user may finish early — let them.`,
      `COMPLETION CRITERIA (do not read these aloud): ${modality.completion.join(" | ")}`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  const masterBlock = buildMasterDirective(master ?? null, modality.family, program ?? null);
  if (masterBlock) blocks.push(masterBlock);

  if (practice) {
    blocks.push(
      [
        `LINEAGE PRACTICE (do not introduce before the close of the session):`,
        `${practice.name} â€” ${practice.duration}. ${practice.description}`,
        `If and only if the final phase has landed, you may offer it as one possibility in a single sentence, e.g. "If you'd like to carry this further, ${practice.masterName} used a practice called ${practice.name}."`,
        `Never require it. The summary screen will also offer it to the user.`,
      ].join("\n"),
    );
  }

  const ctxBlock = renderContextBlock(ctxItems);
  if (ctxBlock) blocks.push(ctxBlock);

  if (bundle?.userName) {
    blocks.push(`The user may be addressed by name occasionally — "${bundle.userName}" — never more than once per session.`);
  }

  return blocks.join("\n\n");
}

function depthFromBundle(bundle: GuideContextBundle): DepthMode {
  const n = bundle.totalSessions ?? 0;
  if (bundle.userOverwhelmed) return "arrive";
  if (n <= 1) return "arrive";
  if (n <= 3) return "observe";
  if (n <= 6) return "investigate";
  if (n <= 10) return "experiment";
  return "integrate";
}

/** The block for the FIRST assistant message of an exploration. */
export function buildOpeningDirective(input: Omit<DirectiveInput, "stepIndex">): string {
  return buildExplorationDirective({ ...input, stepIndex: 0 });
}