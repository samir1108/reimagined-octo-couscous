import type { ExplorationFamily, ExplorationFamilyId } from "./types";

/** The five exploration families of Guide V12 (spec §4). */
export const EXPLORATION_FAMILIES: ExplorationFamily[] = [
  {
    id: "observation",
    label: "Observation",
    sanskrit: "Sākṣī-bhāva · witness stance",
    blurb:
      "Notice thoughts, emotions, sensations and reactions as they are — without changing, judging or explaining them yet.",
    journalFamily: "observation",
  },
  {
    id: "self_inquiry",
    label: "Self-Inquiry",
    sanskrit: "Jnana · discrimination",
    blurb:
      "Turn attention toward the one who is experiencing — who am I, who is thinking, who is aware?",
    journalFamily: "self_inquiry",
  },
  {
    id: "emotional",
    label: "Emotional Space",
    sanskrit: "Bhāva · feeling",
    blurb:
      "Stay with what you feel — anger, fear, sadness, longing — and let it be understood rather than managed.",
    journalFamily: "emotional",
  },
  {
    id: "shadow",
    label: "Patterns & Shadow",
    sanskrit: "Chitta · the imprints",
    blurb:
      "Look at what repeats in your life — avoidance, people-pleasing, control — with curiosity instead of blame.",
    journalFamily: "cognitive",
  },
  {
    id: "wisdom",
    label: "Wisdom",
    sanskrit: "Prajñā · insight",
    blurb:
      "Bring perspective to your situation — contemplative traditions, philosophy, psychology and neuroscience, clearly separated.",
    journalFamily: "integration",
  },
];

export function getFamily(id: ExplorationFamilyId): ExplorationFamily {
  return EXPLORATION_FAMILIES.find((f) => f.id === id) ?? EXPLORATION_FAMILIES[0];
}