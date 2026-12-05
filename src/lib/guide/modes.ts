// GUIDE MODE BRIDGE — maps a V12 exploration onto the existing 25+ Guide
// modes that the guide-chat endpoint already understands. This keeps one
// prompt system instead of inventing a second backend, while the V12
// directive still governs the exploration arc.

import type { ModalitySpec } from "./types";

/** Pick the legacy guide mode that best matches this modality. */
export function legacyModeForModality(modality: ModalitySpec): string {
  const id = modality.id;
  const interaction = modality.interaction;

  // Interaction format wins when it is more specific than the family.
  if (interaction === "breath") return "breathwork";
  if (interaction === "body_awareness") return "somatic";
  if (interaction === "relationship_map") return "relationship";
  if (interaction === "decision") return "decision";
  if (interaction === "thought_map") return "pattern_finder";
  if (interaction === "belief_exploration") return "shadow_work";
  if (interaction === "wisdom") return "philosophy";
  if (interaction === "silence") return "observation";

  // Specific moods inside a family.
  if (id.startsWith("emo_anger")) return "anger";
  if (id.startsWith("emo_")) return "therapy";
  if (id.startsWith("inq_")) return "self_inquiry";
  if (id.startsWith("obs_")) return "observation";
  if (id.startsWith("wis_")) return "philosophy";
  if (id.startsWith("sha_") || id.startsWith("shadow_")) {
    if (/relation|people|approval|boundary/.test(id)) return "relationship";
    if (/control|perfection/.test(id)) return "shadow_work";
    return "pattern_finder";
  }

  switch (modality.family) {
    case "self_inquiry":
      return "self_inquiry";
    case "emotional":
      return "therapy";
    case "shadow":
      return "shadow_work";
    case "wisdom":
      return "philosophy";
    case "observation":
    default:
      return "observation";
  }
}
