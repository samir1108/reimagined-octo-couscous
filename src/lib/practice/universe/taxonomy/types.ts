export type PracticeFamilyId =
  | "spiritual-yogic"
  | "consciousness-awareness"
  | "psychological-emotional"
  | "brain-cognitive"
  | "body-biological"
  | "social-relationship"
  | "life-intelligence"
  | "energy-nature-sensory"
  | "ethical-human"
  | "creative-expressive"
  | "existential-philosophical"
  | "advanced-integration";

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
