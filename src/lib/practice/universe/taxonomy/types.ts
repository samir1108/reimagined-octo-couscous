export type PracticeFamilyId =
  | "classical-yoga"
  | "kriya-pranayama"
  | "meditation-mindfulness"
  | "self-inquiry-vedanta"
  | "bhakti-devotion"
  | "tantra-energy"
  | "nath-siddha"
  | "karma-seva"
  | "psychology-neuroscience"
  | "philosophy-wisdom"
  | "lost-ancient-arts"
  | "modern-therapy"
  | "occult-mystic-arts"
  | "ai-channeled"
  | "loop-master"
  | "life-domain"
  | "youth-modern"
  | "sacred-feminine-masculine";

export interface PracticeTaxonomyFamily {
  id: PracticeFamilyId;
  name: string;
  shortName: string;
  domainRange: string;
  objective: string;
  emoji: string;
}

export interface PracticeTaxonomyDomain {
  id: string;
  number: number;
  familyId: PracticeFamilyId;
  name: string;
  emoji: string;
  objective: string;
  capabilities: string[];
  keywords: string[];
}
