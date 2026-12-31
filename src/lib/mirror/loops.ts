/**
 * loops.ts — pattern intelligence.
 *
 * A loop is more than a label. The Mirror shows the *architecture* of a loop:
 *
 *   trigger → thought → belief → emotion → body → impulse → action
 *           → consequence → reinforcement
 *
 * The catalog only knows a few of these stages, and the user's own record knows
 * different ones. Each stage carries a certainty: `inferred` when the catalog
 * describes it for this pattern, `observed` only when the user's own data says
 * it, and `unknown` when we genuinely do not know. We never fill a gap with a
 * plausible guess.
 */
import { getLoopById } from "@/data/loops";
import { chainForLoop } from "@/lib/intelligence/patternGraph";
import type { Certainty, EvidenceRef, LoopPattern, LoopRelation, LoopStage } from "./types";
import { clamp01 } from "./types";

export const SEVERITY_SCORE: Record<string, number> = {
  dormant: 0,
  mild: 25,
  moderate: 50,
  severe: 75,
  intense: 75,
  critical: 100,
};

const STAGE_LABELS: Record<LoopStage["key"], string> = {
  trigger: "Trigger",
  thought: "Thought",
  belief: "Belief",
  emotion: "Emotion",
  body: "Body",
  impulse: "Impulse",
  action: "Action",
  consequence: "Consequence",
  reinforcement: "Reinforcement",
};

function stage(key: LoopStage["key"], text: string, certainty: Certainty): LoopStage {
  return { key, label: STAGE_LABELS[key], text, certainty };
}

function unobserved(key: LoopStage["key"]): LoopStage {
  return stage(key, "Not yet observed for you.", "unknown");
}

export function loopName(loopId: string): string {
  const def = getLoopById(loopId);
  if (def?.name) return def.name;
  return String(loopId || "Unknown loop")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export interface UserLoopInput {
  loops?: any[];
  samskaras?: any[];
  loopSeverity?: Record<string, number> | null;
}

export function buildLoopPatterns(input: UserLoopInput): LoopPattern[] {
  const rows = (input.loops || []).filter((l) => l && l.loop_id);
  const seen = new Set<string>();
  const unique = rows.filter((l) => {
    if (seen.has(l.loop_id)) return false;
    seen.add(l.loop_id);
    return true;
  });

  const patterns = unique.map((row) => {
    const def = getLoopById(row.loop_id);
    const severity = String(row.severity || def?.severity_default || "mild");
    const severityScore =
      typeof input.loopSeverity?.[row.loop_id] === "number"
        ? Math.max(0, Math.min(100, input.loopSeverity[row.loop_id]))
        : SEVERITY_SCORE[severity] ?? 25;
    const awareness = clamp01(Number(row.awareness_score ?? 0));

    const stages: LoopStage[] = [];
    if (def) {
      const chain = chainForLoop(def);
      const byKind = (k: string) => chain.nodes.find((n) => n.kind === k);

      const trigger = def.triggers?.[0];
      stages.push(trigger ? stage("trigger", trigger, "inferred") : unobserved("trigger"));
      stages.push(
        def.description ? stage("thought", def.description, "inferred") : unobserved("thought"),
      );
      stages.push(unobserved("belief"));
      stages.push(unobserved("emotion"));
      stages.push(unobserved("body"));
      stages.push(unobserved("impulse"));
      const action = def.manifestations?.[0] || byKind("manifestation")?.label;
      stages.push(action ? stage("action", action, "inferred") : unobserved("action"));
      stages.push(unobserved("consequence"));
      stages.push(unobserved("reinforcement"));
    } else {
      for (const key of Object.keys(STAGE_LABELS) as LoopStage["key"][]) {
        stages.push(unobserved(key));
      }
    }

    const evidence: EvidenceRef[] = [];
    if (row.first_detected_at) {
      evidence.push({
        id: `${row.id ?? row.loop_id}-first`,
        source: "onboarding",
        label: `First noticed — ${loopName(row.loop_id)}`,
        at: row.first_detected_at,
      });
    }
    if (row.last_activated_at) {
      evidence.push({
        id: `${row.id ?? row.loop_id}-last`,
        source: "profile",
        label: "Last active",
        at: row.last_activated_at,
      });
    }
    if (row.detection_reason) {
      evidence.push({
        id: `${row.id ?? row.loop_id}-reason`,
        source: "profile",
        label: row.detection_reason,
        at: row.last_activated_at || row.first_detected_at || null,
      });
    }

    const lastSeen = row.last_activated_at || row.first_detected_at || null;
    const firstSeen = row.first_detected_at || null;
    let recurrence = 1;
    // Each linked samskara is a repeated trace of the same pattern.
    const linked = (input.samskaras || []).filter(
      (s: any) => Array.isArray(s?.connected_loop_ids) && s.connected_loop_ids.includes(row.loop_id),
    );
    recurrence += linked.length;
    if (firstSeen && lastSeen) {
      const spanDays = Math.max(
        0,
        (new Date(lastSeen).getTime() - new Date(firstSeen).getTime()) / 86_400_000,
      );
      if (spanDays > 30) recurrence += 1;
    }

    return {
      loopId: row.loop_id,
      name: loopName(row.loop_id),
      category: def?.category || "pattern",
      severity,
      severityScore,
      awareness: Math.round(awareness * 100) / 100,
      recurrence,
      lastSeen,
      stages,
      relations: [] as LoopRelation[],
      certainty: "inferred" as Certainty,
      evidence,
      nextStep: {
        label: "Explore this loop",
        kind: "tab" as const,
        target: "loops",
        reason: "See its full architecture and how to interrupt it.",
      },
    } satisfies LoopPattern;
  });

  // Relations: only shared-category / shared-trigger associations, never claims
  // of causation.
  for (const p of patterns) {
    const def = getLoopById(p.loopId);
    for (const other of patterns) {
      if (other.loopId === p.loopId) continue;
      const otherDef = getLoopById(other.loopId);
      if (!def || !otherDef) continue;
      const sharedTrigger = (def.triggers || []).find((t) => (otherDef.triggers || []).includes(t));
      if (sharedTrigger) {
        p.relations.push({
          loopId: other.loopId,
          name: other.name,
          basis: "shared-trigger",
          why: `Both tend to surface around "${sharedTrigger}".`,
        });
      } else if (def.category === otherDef.category) {
        p.relations.push({
          loopId: other.loopId,
          name: other.name,
          basis: "shared-category",
          why: `Both live in the same family of patterns (${def.category}).`,
        });
      }
    }
  }

  return patterns.sort((a, b) => b.severityScore - a.severityScore || a.awareness - b.awareness);
}
