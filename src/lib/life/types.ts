// ============================================================
// LIFE V1 — Types & shared vocabulary
// The service boundaries described in the product spec:
//   LifeCaptureService / LifeAnalysisService / LifeIntelligenceService /
//   LifeGraphService / LifeDiscoveryService / LifeSessionBridge / LifeMemoryService
// All of them sit on top of the existing ConsciousOS journal infrastructure.
// ============================================================

/** A unified LIFE capture. Never a form — the user just writes or speaks. */
export type LifeCaptureKind =
  | "text"
  | "voice"
  | "thought"
  | "memory"
  | "dream"
  | "event"
  | "emotion"
  | "relationship"
  | "decision";

export const LIFE_CAPTURE_KINDS: { id: LifeCaptureKind; label: string; hint: string }[] = [
  { id: "thought", label: "Thought", hint: "Something passing through" },
  { id: "emotion", label: "Emotion", hint: "What you are feeling" },
  { id: "event", label: "Event", hint: "Something that happened" },
  { id: "memory", label: "Memory", hint: "Something from before" },
  { id: "dream", label: "Dream", hint: "Something you dreamed" },
  { id: "relationship", label: "Relationship", hint: "Something with someone" },
  { id: "decision", label: "Decision", hint: "Something you're weighing" },
  { id: "voice", label: "Voice", hint: "Say it out loud" },
  { id: "text", label: "Free write", hint: "No label at all" },
];

/** The 12 analyst modules named in the spec. */
export type LifeAnalyst =
  | "emotion"
  | "thought"
  | "behavior"
  | "belief"
  | "memory"
  | "relationship"
  | "trigger"
  | "decision"
  | "identity"
  | "shadow"
  | "growth"
  | "consciousness";

export const LIFE_ANALYSTS: { id: LifeAnalyst; label: string; lens: string }[] = [
  { id: "emotion", label: "Emotion Analyst", lens: "emotional landscape, intensity, and what the emotion is reaching for" },
  { id: "thought", label: "Thought Analyst", lens: "repeated thoughts, assumptions, internal conflict, self-talk, narratives" },
  { id: "behavior", label: "Behavior Analyst", lens: "recurring behavioral responses, avoidance, and action patterns" },
  { id: "belief", label: "Belief Analyst", lens: "belief hypotheses and where they may come from — never as fact" },
  { id: "memory", label: "Memory Analyst", lens: "memories referenced, and how they may color the present" },
  { id: "relationship", label: "Relationship Analyst", lens: "people, dynamics, and recurring relationship patterns" },
  { id: "trigger", label: "Trigger Analyst", lens: "what appears to precede a shift in state" },
  { id: "decision", label: "Decision Analyst", lens: "decisions being weighed, and what they are actually weighing between" },
  { id: "identity", label: "Identity Analyst", lens: "roles, self-image, and what the person identifies with" },
  { id: "shadow", label: "Shadow Analyst", lens: "what is being avoided, projected, or pushed out of view" },
  { id: "growth", label: "Growth Analyst", lens: "shifts, new strengths, and emerging capacities" },
  { id: "consciousness", label: "Consciousness Analyst", lens: "awareness, attention, and the observer itself" },
];

/** Graph node types in the LIFE knowledge graph. */
export type LifeNodeType =
  | "person"
  | "event"
  | "memory"
  | "thought"
  | "emotion"
  | "belief"
  | "goal"
  | "decision"
  | "relationship"
  | "pattern"
  | "discovery"
  | "place"
  | "theme";

export const LIFE_NODE_TYPES: Record<LifeNodeType, { label: string; color: string }> = {
  person: { label: "Person", color: "#7dd3fc" },
  event: { label: "Event", color: "#fbbf24" },
  memory: { label: "Memory", color: "#a78bfa" },
  thought: { label: "Thought", color: "#f0abfc" },
  emotion: { label: "Emotion", color: "#fb7185" },
  belief: { label: "Belief", color: "#facc15" },
  goal: { label: "Goal", color: "#34d399" },
  decision: { label: "Decision", color: "#60a5fa" },
  relationship: { label: "Relationship", color: "#c4b5fd" },
  pattern: { label: "Pattern", color: "#f97316" },
  discovery: { label: "Discovery", color: "#f472b6" },
  place: { label: "Place", color: "#4ade80" },
  theme: { label: "Theme", color: "#eab308" },
};

export type LifeRelationKind = "temporal" | "semantic" | "causal";

export const LIFE_RELATIONS: string[] = [
  "similar_to",
  "followed_by",
  "triggered_by",
  "associated_with",
  "contradicts",
  "evolved_into",
  "revisited_in",
  "explored_through",
  "involves",
  "arises_with",
];

/** An evidence-backed discovery produced by the LIFE intelligence engine. */
export interface LifeDiscoveryInput {
  title: string;
  statement: string;
  explanation: string;
  analyst: LifeAnalyst;
  supportingEntryIds: string[];
  evidence: { entryId: string; excerpt: string }[];
  confidence: number;
  domain?: string;
  windowDays?: number;
}

/** A graph node proposal from analysis. */
export interface LifeNodeInput {
  nodeType: LifeNodeType;
  label: string;
  summary?: string;
  entryId?: string;
  confidence?: number;
  metadata?: Record<string, unknown>;
}

export interface LifeEdgeInput {
  fromLabel: string;
  fromType: LifeNodeType;
  toLabel: string;
  toType: LifeNodeType;
  relation: string;
  relationKind: LifeRelationKind;
  entryId?: string;
  explanation?: string;
  confidence?: number;
}

/** A single analysis module result — always tentative, always evidenced. */
export interface LifeAnalysisFinding {
  analyst: LifeAnalyst;
  headline: string;
  detail: string;
  supportingEntryIds: string[];
  confidence: number;
  entryId: string;
}

/** Result of the full LIFE analysis pipeline for one entry. */
export interface LifeAnalysisResult {
  entryId: string;
  summary: string;
  findings: LifeAnalysisFinding[];
  nodes: LifeNodeInput[];
  edges: LifeEdgeInput[];
  explorations: { methodId: string; reason: string; family: string }[];
  uncertainties: string[];
  analystVersions: LifeAnalyst[];
}

export interface LifeConsent {
  analysisEnabled: boolean;
  voiceTranscription: boolean;
  graphEnabled: boolean;
  retentionDays: number | null;
}

export const DEFAULT_LIFE_CONSENT: LifeConsent = {
  analysisEnabled: true,
  voiceTranscription: true,
  graphEnabled: true,
  retentionDays: null,
};

export type LifeEntryKind = LifeCaptureKind;
export type LifeAnalysisStatus = "pending" | "analyzing" | "complete" | "failed" | "opted_out";

/** Normalize a label for the unique graph index. */
export function normalizeLabel(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}