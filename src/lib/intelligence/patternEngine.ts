/**
 * patternEngine.ts — one detector for loops, triggers, avoidance and
 * associations (F16).
 *
 * Wires the existing, separately-tested modules (`patternGraph`,
 * `lifePatterns`, `discovery`) into one output shape. Every pattern is a
 * hypothesis with a caveat — never a diagnosis, never causation.
 */
import { chainsForLoops, type PatternChain } from "./patternGraph";
import { detectAvoidance, detectTriggers } from "./lifePatterns";
import {
  discoverPatterns,
  isPresentable,
  type Observation as DiscoveryObservation,
} from "./discovery";

export type PatternKind = "loop" | "trigger" | "avoidance" | "association";

export interface DetectedPattern {
  kind: PatternKind;
  id: string;
  label: string;
  confidence: number;
  caveat: string | null;
  evidenceIds: string[];
  chain?: PatternChain;
}

export interface PatternEngineInput {
  loopIds?: readonly string[];
  loopEvidence?: Record<string, string[]>;
  triggerEvents?: ReadonlyArray<{ context: string; response: string }>;
  namedDomains?: readonly string[];
  practisedCounts?: Record<string, number>;
  observations?: DiscoveryObservation[];
}

const round2 = (v: number) => Math.round(v * 100) / 100;

export function detectPatterns(input: PatternEngineInput): DetectedPattern[] {
  const patterns: DetectedPattern[] = [];

  // 1. Behavioural loops → pattern chains
  const loopIds = input.loopIds ?? [];
  if (loopIds.length > 0) {
    const { chains, unknown } = chainsForLoops(loopIds);
    for (const chain of chains) {
      patterns.push({
        kind: "loop",
        id: `loop:${chain.loopId}`,
        label: chain.name,
        confidence: 0.55,
        caveat: chain.hypothesis,
        evidenceIds: input.loopEvidence?.[chain.loopId] ?? [],
        chain,
      });
    }
    for (const id of unknown) {
      patterns.push({
        kind: "loop",
        id: `loop:${id}`,
        label: id,
        confidence: 0.2,
        caveat: "unmapped loop id — detected but not in the catalog",
        evidenceIds: input.loopEvidence?.[id] ?? [],
      });
    }
  }

  // 2. Triggers (context precedes response — not causal)
  if (input.triggerEvents?.length) {
    for (const reading of detectTriggers([...input.triggerEvents], 2)) {
      patterns.push({
        kind: "trigger",
        id: `trigger:${reading.context}->${reading.response}`,
        label: `${reading.context} → ${reading.response} (${reading.support}x)`,
        confidence: round2(reading.confidence),
        caveat: "context comes before the response — not causal",
        evidenceIds: [],
      });
    }
  }

  // 3. Avoidance (named but not practised)
  if (input.namedDomains?.length) {
    for (const reading of detectAvoidance([...input.namedDomains], input.practisedCounts ?? {})) {
      if (!reading.avoided) continue;
      patterns.push({
        kind: "avoidance",
        id: `avoidance:${reading.domain}`,
        label: reading.note,
        confidence: 0.5,
        caveat: "named in words, not practised yet",
        evidenceIds: [],
      });
    }
  }

  // 4. Statistical associations (holdout-gated)
  if (input.observations?.length) {
    for (const found of discoverPatterns(input.observations).filter(isPresentable)) {
      patterns.push({
        kind: "association",
        id: `association:${found.a}|${found.b}`,
        label: found.sentence,
        confidence: round2(found.confidence),
        caveat:
          found.alternatives.length > 0
            ? `possible confounds: ${found.alternatives.join(", ")}`
            : "hypothesis — correlation, not causation",
        evidenceIds: [],
      });
    }
  }

  return patterns.sort((a, b) => b.confidence - a.confidence || a.id.localeCompare(b.id));
}
