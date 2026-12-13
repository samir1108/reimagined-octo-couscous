/**
 * patternGraph.ts — the human pattern graph (HISE Phase 6).
 *
 * A loop definition already contains a causal story in pieces: what triggers
 * it, how it shows, how you notice it, and the way out. This module assembles
 * those pieces into the ordered chain
 *
 *   trigger → story → manifestation → noticing → intervention
 *
 * so any surface (Loops layer, History, Guide) can show HOW a pattern runs,
 * not just that it exists. Every node is a catalog field read verbatim —
 * nothing is invented, and a missing field reads as absent, never filled in.
 *
 * Root causes stay hypotheses: the chain ends with an explicitly-labelled
 * hypothesis linking trigger to dimension, to be explored with the reader —
 * never asserted as fact about them.
 */

import { getLoopById, type LoopDefinition } from "@/data/loops";

export type PatternNodeKind = "trigger" | "story" | "manifestation" | "noticing" | "intervention";

export interface PatternNode {
  kind: PatternNodeKind;
  /** The catalog text for this step, verbatim. */
  label: string;
  /** How many sibling entries exist beyond the one shown, when relevant. */
  alsoCount?: number;
}

export interface PatternChain {
  loopId: string;
  name: string;
  category: string;
  dimension: LoopDefinition["related_dimension"];
  chakraKey: string;
  severity: LoopDefinition["severity_default"];
  nodes: PatternNode[];
  /** Explicit hypothesis linking trigger to dimension — explore, don't obey. */
  hypothesis: string;
}

function firstWithCount(items: readonly string[] | undefined): { label: string; alsoCount: number } {
  const label = items?.[0] ?? "";
  return { label, alsoCount: Math.max(0, (items?.length ?? 0) - 1) };
}

/** Project one catalog loop into its ordered pattern chain. Pure. */
export function chainForLoop(loop: LoopDefinition): PatternChain {
  const trigger = firstWithCount(loop.triggers);
  const manifestation = firstWithCount(loop.manifestations);
  const noticing = firstWithCount(loop.awareness_markers);

  const nodes: PatternNode[] = [
    { kind: "trigger", label: trigger.label, alsoCount: trigger.alsoCount },
    { kind: "story", label: loop.description },
    { kind: "manifestation", label: manifestation.label, alsoCount: manifestation.alsoCount },
    { kind: "noticing", label: noticing.label, alsoCount: noticing.alsoCount },
    { kind: "intervention", label: loop.dissolution_path },
  ];

  const hypothesis = trigger.label
    ? `Hypothesis: when ${trigger.label} shows up, the ${loop.related_dimension} pattern "${loop.name}" tends to run. Worth noticing — not obeying.`
    : `Hypothesis: the ${loop.related_dimension} pattern "${loop.name}" may be running. Worth noticing — not obeying.`;

  return {
    loopId: loop.id,
    name: loop.name,
    category: loop.category,
    dimension: loop.related_dimension,
    chakraKey: loop.related_chakra,
    severity: loop.severity_default,
    nodes,
    hypothesis,
  };
}

/**
 * Resolve detected loop ids (e.g. from three-lens `loops_detected`) into
 * chains. Unknown ids are reported, never silently dropped — a detection the
 * catalog cannot explain is itself information.
 */
export function chainsForLoops(loopIds: readonly string[]): { chains: PatternChain[]; unknown: string[] } {
  const chains: PatternChain[] = [];
  const unknown: string[] = [];
  const seen = new Set<string>();
  for (const id of loopIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const loop = getLoopById(id);
    if (loop) chains.push(chainForLoop(loop));
    else unknown.push(id);
  }
  return { chains, unknown };
}
