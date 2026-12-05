/**
 * Surface-friendly catalog of loops grouped by category.
 * Sourced from loops_catalog table (single source of truth).
 * Used by the Mirror "Loop Mapping" questionnaire.
 */

import { fetchLoopsCatalog, fetchLoopCategories, LoopCatalogEntry, LoopCategoryView } from './loopsCatalog';

export interface LoopCatalogEntryClient {
  id: string;
  name: string;
  category: LoopCategoryKey;
  hint: string;
}

export type LoopCategoryKey =
  | "VAL" | "CTL" | "AVD" | "SRV" | "BOD" | "ENR"
  | "EMO" | "MEN" | "BHV" | "HAB" | "SOC" | "REL"
  | "IDN" | "EGO" | "BLF" | "PUR" | "SPR" | "PRD"
  | "COG" | "MOT";

export const LOOP_CATEGORIES: { key: LoopCategoryKey; label: string; emoji: string; blurb: string }[] = [
  { key: "VAL", label: "Validation & Worth", emoji: "🌀", blurb: "Patterns around approval, worth, perfectionism." },
  { key: "CTL", label: "Control & Worry", emoji: "🎛️", blurb: "Trying to control what cannot be controlled." },
  { key: "AVD", label: "Avoidance", emoji: "🚪", blurb: "Pushing away what wants to be felt." },
  { key: "SRV", label: "Survival", emoji: "🛡️", blurb: "Fight, flight, freeze, hypervigilance." },
  { key: "BOD", label: "Body", emoji: "🫀", blurb: "Tension, fatigue, somatic anxiety." },
  { key: "ENR", label: "Energy", emoji: "⚡", blurb: "Burnout, depletion, stimulants." },
  { key: "EMO", label: "Emotional", emoji: "💧", blurb: "Guilt, shame, jealousy, loneliness." },
  { key: "MEN", label: "Mental", emoji: "🧠", blurb: "Rumination, overthinking, imposter." },
  { key: "BHV", label: "Behavioral", emoji: "🔁", blurb: "Procrastination, avoidance behaviors." },
  { key: "HAB", label: "Habits", emoji: "📱", blurb: "Doom-scrolling, comfort eating." },
  { key: "SOC", label: "Social", emoji: "👥", blurb: "Masking, social anxiety, FOMO." },
  { key: "REL", label: "Relationships", emoji: "💞", blurb: "Attachment, codependency, distancing." },
  { key: "IDN", label: "Identity", emoji: "🪞", blurb: "Fixed roles you've locked into." },
  { key: "EGO", label: "Ego", emoji: "👑", blurb: "Defensiveness, needing to be right." },
  { key: "BLF", label: "Core Beliefs", emoji: "🪨", blurb: "'I'm not enough', 'I don't deserve...'" },
  { key: "PUR", label: "Purpose", emoji: "🧭", blurb: "Meaning, existential dread." },
  { key: "SPR", label: "Spiritual", emoji: "🕉️", blurb: "Bypassing, awakening addiction." },
  { key: "PRD", label: "Productivity", emoji: "📈", blurb: "Busy-ness as identity." },
  { key: "COG", label: "Cognitive Bias", emoji: "🔬", blurb: "Negativity bias, emotional reasoning." },
  { key: "MOT", label: "Motivation", emoji: "🎯", blurb: "Waiting for motivation or perfect conditions." },
];

// Dynamic catalog from database (async)
export async function getLoopCatalog(): Promise<LoopCatalogEntryClient[]> {
  const loops = await fetchLoopsCatalog();
  return loops.map(l => ({
    id: l.id,
    name: l.name,
    category: l.category as LoopCategoryKey,
    hint: l.hint || '',
  }));
}

export async function getLoopCategories(): Promise<LoopCategoryView[]> {
  return fetchLoopCategories();
}

export async function getLoopsByCategory(category: LoopCategoryKey): Promise<LoopCatalogEntryClient[]> {
  const loops = await fetchLoopsCatalog();
  return loops
    .filter(l => l.category === category)
    .map(l => ({
      id: l.id,
      name: l.name,
      category: l.category as LoopCategoryKey,
      hint: l.hint || '',
    }));
}

// Static fallback for backward compatibility (subset of catalog)
export const LOOP_CATALOG: LoopCatalogEntryClient[] = [
  // VAL
  { id: "VAL001", name: "People-Pleasing", category: "VAL", hint: "Hard to say no; afraid to disappoint." },
  { id: "VAL002", name: "Perfectionism", category: "VAL", hint: "It has to be flawless or it doesn't count." },
  { id: "VAL003", name: "External Validation", category: "VAL", hint: "Need to be seen, approved, recognized." },
  { id: "VAL004", name: "Achievement Treadmill", category: "VAL", hint: "Always chasing the next milestone." },
  { id: "VAL008", name: "Productivity Guilt", category: "VAL", hint: "Guilty when resting or pausing." },
  { id: "VAL009", name: "Spiritual Bypassing", category: "VAL", hint: "Using positivity to skip what hurts." },
  { id: "VAL025", name: "Comparison Shopping", category: "VAL", hint: "Evaluating self through constant comparison to peers" },
  { id: "VAL026", name: "Apology Reflex", category: "VAL", hint: "Apologizing for existing, taking space, having needs" },
  { id: "VAL028", name: "Identity Through Suffering", category: "VAL", hint: "Using pain and struggle as core identity" },
  { id: "VAL031", name: "Reassurance Seeking", category: "VAL", hint: "Constantly seeking others to confirm things are okay" },
  { id: "VAL035", name: "Overgiving", category: "VAL", hint: "Giving excessively to create obligation or prove worth" },
  // CTL
  { id: "CTL001", name: "Micromanaging", category: "CTL", hint: "Can't trust others to do it right." },
  { id: "CTL002", name: "Catastrophizing", category: "CTL", hint: "Imagining worst-case constantly." },
  { id: "CTL003", name: "Overthinking", category: "CTL", hint: "Mind won't stop spinning." },
  // AVD
  { id: "AVD001", name: "Emotional Avoidance", category: "AVD", hint: "Pushing feelings down to deal later." },
  { id: "AVD002", name: "Procrastination", category: "AVD", hint: "Putting off what matters most." },
  { id: "AVD003", name: "Deflection", category: "AVD", hint: "Joke or change subject when it gets real." },
  // SRV
  { id: "SRV001", name: "Hypervigilance", category: "SRV", hint: "Always scanning for danger." },
  { id: "SRV002", name: "Fight Response", category: "SRV", hint: "Quick to anger or attack." },
  { id: "SRV303", name: "Freeze Response", category: "SRV", hint: "Shutting down when overwhelmed." },
  // BOD
  { id: "BOD001", name: "Tension Hoarding", category: "BOD", hint: "Shoulders / jaw chronically tight." },
  { id: "BOD005", name: "Somatic Anxiety", category: "BOD", hint: "Heart racing, chest tight, stomach off." },
  { id: "BOD009", name: "Exercise Punishment", category: "BOD", hint: "Using exercise as punishment for eating or being 'lazy'" },
  { id: "BOD010", name: "Gut-Brain Anxiety Loop", category: "BOD", hint: "Anxiety creates gut issues which increase anxiety" },
  { id: "BOD011", name: "Touch Starvation", category: "BOD", hint: "Deep need for physical touch that goes unmet" },
  // EMO
  { id: "EMO001", name: "Emotional Flooding", category: "EMO", hint: "Drowning in too much feeling." },
  { id: "EMO002", name: "Guilt Recycling", category: "EMO", hint: "Can't forgive yourself; replays." },
  { id: "EMO005", name: "Shame Spiral", category: "EMO", hint: "Want to disappear; feel worthless." },
  { id: "EMO003", name: "Joy Sabotage", category: "EMO", hint: "Unconsciously destroying positive experiences" },
  { id: "EMO010", name: "Loneliness Loop", category: "EMO", hint: "Feeling lonely but pushing people away" },
  { id: "EMO015", name: "Toxic Positivity Loop", category: "EMO", hint: "Forcing positive reframing to avoid genuine processing" },
  // MEN
  { id: "MEN001", name: "Rumination", category: "MEN", hint: "Replaying the same thing on loop." },
  { id: "MEN003", name: "Analysis Paralysis", category: "MEN", hint: "Too many options; can't choose." },
  { id: "MEN014", name: "Imposter Syndrome", category: "MEN", hint: "They'll find out I'm a fraud." },
  { id: "MEN002", name: "Future Catastrophizing", category: "MEN", hint: "Creating detailed worst-case scenarios about the future" },
  { id: "MEN006", name: "Inner Monologue Tyranny", category: "MEN", hint: "Constant negative inner dialogue running like background noise" },
  { id: "MEN015", name: "Regret Loop", category: "MEN", hint: "Endlessly replaying past decisions and imagining alternatives" },
  // REL
  { id: "REL001", name: "Pursuer–Distancer", category: "REL", hint: "More you chase, more they pull away." },
  { id: "REL004", name: "Codependency", category: "REL", hint: "Can't function without them." },
  { id: "REL014", name: "Anxious Attachment", category: "REL", hint: "Why aren't they texting back?" },
  { id: "REL009", name: "Boundary Collapse", category: "REL", hint: "Losing all personal boundaries in intimate relationships" },
  { id: "REL015", name: "Avoidant Escape", category: "REL", hint: "Automatically creating distance when intimacy deepens" },
  // BLF
  { id: "BLF001", name: "I'm Not Enough", category: "BLF", hint: "Inadequate at the core." },
  { id: "BLF003", name: "I Don't Deserve Love", category: "BLF", hint: "Unlovable just as I am." },
  { id: "BLF005", name: "I Must Earn Rest", category: "BLF", hint: "Believing rest must be earned through productivity" },
  { id: "BLF006", name: "Vulnerability Is Weakness", category: "BLF", hint: "Belief that showing vulnerability makes you weak" },
  { id: "BLF007", name: "People Always Leave", category: "BLF", hint: "Core belief that everyone will eventually abandon you" },
  { id: "BLF012", name: "Asking Is Burdening", category: "BLF", hint: "Belief that asking for anything makes you a burden" },
  { id: "BLF015", name: "Time Is Running Out", category: "BLF", hint: "Chronic belief that you're running out of time" },
  // PUR
  { id: "PUR001", name: "Purpose Paralysis", category: "PUR", hint: "What's even the point?" },
  // SPR
  { id: "SPR001", name: "Awakening Addiction", category: "SPR", hint: "Chasing the next peak experience." },
  // PRD
  { id: "PRD001", name: "Busy-ness Addiction", category: "PRD", hint: "Idle time feels unsafe." },
  { id: "PRD003", name: "Productive Procrastination", category: "PRD", hint: "Doing easy productive tasks to avoid the hard important one" },
  { id: "PRD015", name: "Rest Guilt Loop", category: "PRD", hint: "Guilt about resting preventing actual rest, leaving you exhausted" },
  // COG
  { id: "COG003", name: "Negativity Bias", category: "COG", hint: "Only see what's wrong." },
  // MOT
  { id: "MOT001", name: "Motivation-Dependent", category: "MOT", hint: "Need to feel motivated to start." },
  { id: "MOT011", name: "Waiting for Perfect Conditions", category: "MOT", hint: "Postponing action until conditions are perfect" },
  // BHV
  { id: "BHV002", name: "Revenge Bedtime Procrastination", category: "BHV", hint: "Staying up late to reclaim 'me time' stolen by the day" },
  { id: "BHV007", name: "Social Media Reflex", category: "BHV", hint: "Opening social media apps without conscious decision" },
  // EGO
  { id: "EGO009", name: "Defensiveness Reflex", category: "EGO", hint: "Automatic defensive reaction to any feedback" },
  // ENR
  { id: "ENR001", name: "Boom-Bust Energy", category: "ENR", hint: "Extreme productivity bursts followed by total crashes" },
  // HAB
  { id: "HAB001", name: "Doom Scrolling", category: "HAB", hint: "Compulsive consumption of negative content on social media" },
  { id: "HAB002", name: "Comfort Eating", category: "HAB", hint: "Using food to manage emotions rather than hunger" },
  { id: "HAB008", name: "Screen Before Sleep", category: "HAB", hint: "Blue light and stimulation disrupting sleep quality" },
  // IDN
  { id: "IDN001", name: "Fixed Identity Lock", category: "IDN", hint: "Refusing experiences that don't match 'who I am'" },
  { id: "IDN002", name: "Wounded Identity", category: "IDN", hint: "Building entire identity around past trauma" },
  { id: "IDN005", name: "Strong Person Trap", category: "IDN", hint: "Identity built on being 'the strong one' that can't show weakness" },
  { id: "IDN014", name: "Success Identity Trap", category: "IDN", hint: "Identity entirely dependent on external success markers" },
  // SOC
  { id: "SOC001", name: "Social Chameleon", category: "SOC", hint: "Changing personality to match each social group" },
  { id: "SOC002", name: "Social Anxiety Avoidance", category: "SOC", hint: "Avoiding social situations due to anticipated discomfort" },
  { id: "SOC005", name: "FOMO Loop", category: "SOC", hint: "Fear of missing out driving compulsive participation" },
];

// Pre-computed loops grouped by category for synchronous access
export const loopsByCategory: Record<LoopCategoryKey, LoopCatalogEntryClient[]> = LOOP_CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.key] = LOOP_CATALOG.filter(l => l.category === cat.key);
    return acc;
  },
  {} as Record<LoopCategoryKey, LoopCatalogEntryClient[]>
);

// Trigger keywords for each loop (for questionnaire matching)
export const LOOP_TRIGGERS: Record<string, string[]> = LOOP_CATALOG.reduce(
  (acc, loop) => {
    const triggers = (loop as any).triggers;
    acc[loop.id] = triggers ? (Object.values(triggers).flat() as string[]) : [];
    return acc;
  },
  {} as Record<string, string[]>
);

// Intensity scale for the questionnaire (1..4). `label` is display copy;
// `status`/`severity`/`awareness` are the persisted user_loops values.
export const INTENSITY_LABELS = [
  { label: "Low", status: "active", severity: "mild", awareness: 0.2 },
  { label: "Medium", status: "active", severity: "mild", awareness: 0.35 },
  { label: "High", status: "active", severity: "moderate", awareness: 0.5 },
  { label: "Severe", status: "active", severity: "severe", awareness: 0.7 },
] as const;

export function getLoopById(id: string): LoopCatalogEntryClient | undefined {
  return LOOP_CATALOG.find(l => l.id === id);
}