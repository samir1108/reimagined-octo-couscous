/**
 * personaSeeds.ts — 20 human archetypes from the app's own vocabulary.
 *
 * The Session Genome plan needs a way to turn "a software engineer" into a
 * real state vector. A persona is not a stereotype card: it is a small seed
 * that names the life domains a role usually weights, the loop categories it
 * commonly runs, the developmental levels it typically starts at, and the
 * paths/gates it leans toward. The Persona Engine reads these plus the reader's
 * living Twin to produce one SessionIntent.
 */

export type PersonaDomain =
  | "work"
  | "relationship"
  | "health"
  | "growth"
  | "family"
  | "money"
  | "creativity"
  | "spirit";

export type PersonaPathSlug = "bhakti" | "jnana" | "karma" | "raja";
export type PersonaGate = "morning" | "midday" | "evening" | "night";

export interface PersonaSeed {
  id: string;
  label: string;
  note: string;
  /** Relative weight of each life domain for this role (0–1). */
  domains: Partial<Record<PersonaDomain, number>>;
  /** Loop categories (from the 650-loop catalog) this role commonly runs. */
  loopCategories: string[];
  /** Development levels 1–7 the role usually starts at. */
  observationLevel: number;
  selfInquiryLevel: number;
  bandRange: [number, number];
  /** Preferred paths, most preferred first. */
  paths: PersonaPathSlug[];
  /** Usual practice gates. */
  gates: PersonaGate[];
  typicalMinutes: number;
}

export const PERSONA_SEEDS: PersonaSeed[] = [
  {
    id: "software_engineer",
    label: "Software Engineer",
    note: "Deep work, shipping under pressure, and the loop that runs between the two.",
    domains: { work: 1, growth: 0.7, health: 0.5 },
    loopCategories: ["productivity", "comparison", "validation", "cognitive_bias"],
    observationLevel: 3,
    selfInquiryLevel: 2,
    bandRange: [2, 5],
    paths: ["karma", "jnana"],
    gates: ["evening", "night"],
    typicalMinutes: 8,
  },
  {
    id: "founder",
    label: "Startup Founder",
    note: "A mind that will not stop planning, and a body that keeps paying for it.",
    domains: { work: 1, growth: 0.9, money: 0.6 },
    loopCategories: ["control", "survival", "productivity", "identity", "comparison"],
    observationLevel: 2,
    selfInquiryLevel: 2,
    bandRange: [3, 6],
    paths: ["karma", "raja"],
    gates: ["morning", "evening"],
    typicalMinutes: 10,
  },
  {
    id: "student",
    label: "Student",
    note: "Comparison, distraction, and the search for a direction that feels like yours.",
    domains: { growth: 1, work: 0.5 },
    loopCategories: ["comparison", "validation", "motivation", "attention"],
    observationLevel: 1,
    selfInquiryLevel: 1,
    bandRange: [0, 3],
    paths: ["jnana", "raja"],
    gates: ["morning", "night"],
    typicalMinutes: 6,
  },
  {
    id: "doctor",
    label: "Doctor",
    note: "Care under pressure — the perfectionism and survival loops that come with it.",
    domains: { work: 1, health: 0.8 },
    loopCategories: ["survival", "control", "identity", "purpose"],
    observationLevel: 3,
    selfInquiryLevel: 2,
    bandRange: [3, 5],
    paths: ["karma", "raja"],
    gates: ["evening", "night"],
    typicalMinutes: 8,
  },
  {
    id: "parent",
    label: "Parent",
    note: "Guilt, control, and the constant calls on attention.",
    domains: { family: 1, relationship: 0.8 },
    loopCategories: ["control", "validation", "relationship", "emotional"],
    observationLevel: 2,
    selfInquiryLevel: 1,
    bandRange: [2, 4],
    paths: ["bhakti", "karma"],
    gates: ["morning", "evening"],
    typicalMinutes: 6,
  },
  {
    id: "artist",
    label: "Artist / Creator",
    note: "Making things and surviving comparison.",
    domains: { creativity: 1, growth: 0.7 },
    loopCategories: ["comparison", "identity", "validation", "creativity"],
    observationLevel: 3,
    selfInquiryLevel: 3,
    bandRange: [2, 6],
    paths: ["bhakti", "jnana"],
    gates: ["evening", "night"],
    typicalMinutes: 8,
  },
  {
    id: "manager",
    label: "Manager",
    note: "Holding a team together — authority, pressure, and being seen.",
    domains: { work: 1, relationship: 0.7 },
    loopCategories: ["control", "validation", "relationship", "social"],
    observationLevel: 2,
    selfInquiryLevel: 2,
    bandRange: [3, 5],
    paths: ["karma", "raja"],
    gates: ["morning", "midday"],
    typicalMinutes: 6,
  },
  {
    id: "teacher",
    label: "Teacher",
    note: "Giving to others all day; the quiet question of who holds you.",
    domains: { work: 0.9, growth: 0.8 },
    loopCategories: ["validation", "comparison", "purpose", "emotional"],
    observationLevel: 2,
    selfInquiryLevel: 2,
    bandRange: [2, 4],
    paths: ["jnana", "bhakti"],
    gates: ["morning", "evening"],
    typicalMinutes: 6,
  },
  {
    id: "freelancer",
    label: "Freelancer",
    note: "Freedom and insecurity in the same hour.",
    domains: { work: 1, money: 0.7 },
    loopCategories: ["survival", "avoidance", "productivity", "control"],
    observationLevel: 2,
    selfInquiryLevel: 1,
    bandRange: [1, 4],
    paths: ["karma", "raja"],
    gates: ["morning", "evening"],
    typicalMinutes: 8,
  },
  {
    id: "caregiver",
    label: "Nurse / Caregiver",
    note: "Care that runs out — burnout, guilt, and attachment.",
    domains: { family: 0.9, work: 0.8 },
    loopCategories: ["attachment", "emotional", "relationship", "survival"],
    observationLevel: 2,
    selfInquiryLevel: 1,
    bandRange: [2, 4],
    paths: ["bhakti", "karma"],
    gates: ["evening", "night"],
    typicalMinutes: 6,
  },
  {
    id: "researcher",
    label: "Researcher",
    note: "A mind trained to doubt everything except the loop it is in.",
    domains: { work: 1, growth: 0.8 },
    loopCategories: ["attention", "cognitive_bias", "comparison", "learning"],
    observationLevel: 4,
    selfInquiryLevel: 3,
    bandRange: [3, 6],
    paths: ["jnana", "raja"],
    gates: ["evening", "night"],
    typicalMinutes: 10,
  },
  {
    id: "sales_marketing",
    label: "Sales / Marketing",
    note: "Attention is the work — being seen and being rejected.",
    domains: { work: 1, relationship: 0.8 },
    loopCategories: ["validation", "comparison", "social", "identity"],
    observationLevel: 2,
    selfInquiryLevel: 1,
    bandRange: [2, 4],
    paths: ["karma", "bhakti"],
    gates: ["morning", "midday"],
    typicalMinutes: 6,
  },
  {
    id: "athlete",
    label: "Athlete / Trainer",
    note: "The body is the instrument and sometimes the loop.",
    domains: { health: 1, work: 0.5 },
    loopCategories: ["comparison", "body", "energy", "behavioral"],
    observationLevel: 3,
    selfInquiryLevel: 1,
    bandRange: [2, 5],
    paths: ["karma", "raja"],
    gates: ["morning", "evening"],
    typicalMinutes: 8,
  },
  {
    id: "writer",
    label: "Writer",
    note: "Living in words, and sometimes hiding in them.",
    domains: { creativity: 1, growth: 0.7 },
    loopCategories: ["identity", "comparison", "narrative", "creativity"],
    observationLevel: 3,
    selfInquiryLevel: 3,
    bandRange: [2, 5],
    paths: ["jnana", "bhakti"],
    gates: ["evening", "night"],
    typicalMinutes: 10,
  },
  {
    id: "job_seeker",
    label: "Between Jobs",
    note: "Scarcity, identity and the waiting room.",
    domains: { work: 1, money: 0.8 },
    loopCategories: ["survival", "identity", "validation", "control"],
    observationLevel: 1,
    selfInquiryLevel: 2,
    bandRange: [0, 3],
    paths: ["karma", "jnana"],
    gates: ["morning", "midday"],
    typicalMinutes: 8,
  },
  {
    id: "retiree",
    label: "Retired",
    note: "Time opens — and sometimes so does the question of who you are without work.",
    domains: { growth: 0.9, family: 0.7 },
    loopCategories: ["identity", "spiritual", "purpose", "narrative"],
    observationLevel: 4,
    selfInquiryLevel: 4,
    bandRange: [3, 7],
    paths: ["bhakti", "jnana"],
    gates: ["morning", "midday"],
    typicalMinutes: 10,
  },
  {
    id: "lawyer",
    label: "Lawyer",
    note: "Trained to win arguments — including the ones inside.",
    domains: { work: 1, growth: 0.5 },
    loopCategories: ["control", "belief", "mental", "identity"],
    observationLevel: 2,
    selfInquiryLevel: 3,
    bandRange: [3, 6],
    paths: ["jnana", "karma"],
    gates: ["evening", "night"],
    typicalMinutes: 8,
  },
  {
    id: "small_business_owner",
    label: "Small Business Owner",
    note: "Everything runs through you; the loop is never feeling done.",
    domains: { work: 1, money: 0.6, health: 0.5 },
    loopCategories: ["survival", "control", "productivity", "energy"],
    observationLevel: 1,
    selfInquiryLevel: 1,
    bandRange: [1, 4],
    paths: ["karma", "bhakti"],
    gates: ["morning", "evening"],
    typicalMinutes: 6,
  },
  {
    id: "seeker",
    label: "Long-time Seeker",
    note: "Has tried many doors — the work now is depth, not novelty.",
    domains: { spirit: 1, growth: 0.9 },
    loopCategories: ["spiritual", "identity", "purpose", "belief"],
    observationLevel: 5,
    selfInquiryLevel: 5,
    bandRange: [4, 8],
    paths: ["raja", "jnana"],
    gates: ["morning", "night"],
    typicalMinutes: 12,
  },
  {
    id: "new_parent",
    label: "New Parent",
    note: "Little sleep, a new love, and everything leaning on you at once.",
    domains: { family: 1, health: 0.8 },
    loopCategories: ["attachment", "emotional", "relationship", "survival"],
    observationLevel: 1,
    selfInquiryLevel: 1,
    bandRange: [1, 3],
    paths: ["bhakti", "raja"],
    gates: ["night", "morning"],
    typicalMinutes: 5,
  },
];

export function getPersona(id: string): PersonaSeed | undefined {
  return PERSONA_SEEDS.find((p) => p.id === id);
}

export function topDomain(persona: PersonaSeed): PersonaDomain {
  const entries = Object.entries(persona.domains) as Array<[PersonaDomain, number]>;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0]?.[0] ?? "growth";
}
