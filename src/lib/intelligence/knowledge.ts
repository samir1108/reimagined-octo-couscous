/**
 * knowledge.ts — a knowledge graph that never lies about what it knows.
 *
 * The app draws on three very different kinds of claim and has, historically,
 * presented them the same way. This module refuses that. Every node carries one
 * of three labels, and the label travels wherever the node is shown:
 *
 *   EMPIRICAL — something measured or experimentally supported.
 *   CONSTRUCT — a psychological construct, validated as a way of talking about
 *               experience, not a physical thing.
 *   TRADITION — a teaching from a contemplative tradition, valuable as a
 *               framework, never presented as neuroscience.
 *
 * A "chakra" is TRADITION. "Rumination" is CONSTRUCT. "Heart-rate variability"
 * is EMPIRICAL. Blurring those three is how a wellness app becomes untrustworthy.
 */

export type KnowledgeLabel = "empirical" | "construct" | "tradition";

export interface KnowledgeNode {
  id: string;
  label: string;
  kind: KnowledgeLabel;
  /** Where the claim comes from. */
  source: string;
  /** One line a reader can see that keeps the claim honest. */
  note: string;
  /** Loose topic words for retrieval. */
  topics: string[];
}

export interface KnowledgeEdge {
  from: string;
  to: string;
  relation: "relates_to" | "practised_by" | "described_in";
}

export interface KnowledgeGraph {
  nodes: Record<string, KnowledgeNode>;
  edges: KnowledgeEdge[];
}

/** A small, real seed graph. Every entry is laballed honestly. */
export const SEED_NODES: KnowledgeNode[] = [
  {
    id: "rumination",
    label: "Rumination",
    kind: "construct",
    source: "cognitive psychology",
    note: "A construct for repetitive negative thinking; useful, not a thing you can point at.",
    topics: ["overthinking", "worry", "thoughts", "mind"],
  },
  {
    id: "hrv",
    label: "Heart-rate variability",
    kind: "empirical",
    source: "psychophysiology",
    note: "A measurable physiological signal. It indexes arousal; it does not measure awareness.",
    topics: ["heart", "body", "breath", "stress", "physiology"],
  },
  {
    id: "witnessing",
    label: "Witnessing (Sakshi)",
    kind: "tradition",
    source: "Advaita Vedanta",
    note: "A traditional contemplative framing of observation, not a neurological finding.",
    topics: ["observation", "awareness", "self", "witness"],
  },
  {
    id: "thought-observation",
    label: "Thought observation",
    kind: "construct",
    source: "mindfulness research",
    note: "The skill of noticing a thought as a thought; studied as a construct.",
    topics: ["observation", "thoughts", "mind", "focus"],
  },
  {
    id: "chakra-heart",
    label: "Heart chakra",
    kind: "tradition",
    source: "yogic tradition",
    note: "A traditional map of experience. Not a measured anatomical structure.",
    topics: ["heart", "energy", "body"],
  },
  {
    id: "coherent-breathing",
    label: "Resonant breathing",
    kind: "empirical",
    source: "breath research",
    note: "Slow breathing near resonance increases HRV; a measured effect.",
    topics: ["breath", "heart", "calm", "stress"],
  },
];

export const SEED_EDGES: KnowledgeEdge[] = [
  { from: "rumination", to: "thought-observation", relation: "practised_by" },
  { from: "thought-observation", to: "witnessing", relation: "described_in" },
  { from: "coherent-breathing", to: "hrv", relation: "relates_to" },
  { from: "chakra-heart", to: "witnessing", relation: "relates_to" },
];

export function seedGraph(): KnowledgeGraph {
  return {
    nodes: Object.fromEntries(SEED_NODES.map((node) => [node.id, node])),
    edges: [...SEED_EDGES],
  };
}

/** Plain-language explanation of what a label permits. */
export function labelMeaning(kind: KnowledgeLabel): string {
  switch (kind) {
    case "empirical":
      return "Measured or experimentally supported.";
    case "construct":
      return "A validated way of describing experience, not a physical object.";
    case "tradition":
      return "A teaching from a contemplative tradition; a framework, not a finding.";
  }
}

/** True when a node may be presented to a reader as a scientific claim. */
export function isScientificClaim(node: KnowledgeNode): boolean {
  return node.kind === "empirical";
}

/**
 * Retrieve nodes for a query by topic overlap.
 *
 * Leaves the label attached in the result, because retrieval that strips the
 * label is retrieval that lets a tradition node read as a finding.
 */
export function retrieve(graph: KnowledgeGraph, query: string, limit = 5): KnowledgeNode[] {
  const terms = query.toLowerCase().split(/[^a-z]+/).filter((term) => term.length > 2);
  if (terms.length === 0) return [];
  return Object.values(graph.nodes)
    .map((node) => {
      const haystack = `${node.label} ${node.topics.join(" ")}`.toLowerCase();
      const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
      return { node, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.node);
}

/** Nodes a given node connects to, whichever direction the edge points. */
export function neighbours(graph: KnowledgeGraph, id: string): KnowledgeNode[] {
  const ids = graph.edges
    .filter((edge) => edge.from === id || edge.to === id)
    .map((edge) => (edge.from === id ? edge.to : edge.from));
  return ids.map((neighbour) => graph.nodes[neighbour]).filter((node): node is KnowledgeNode => Boolean(node));
}

/** A retrieval result that keeps the label visible. */
export function explain(node: KnowledgeNode): string {
  return `${node.label} — ${labelMeaning(node.kind)} (${node.source}).`;
}