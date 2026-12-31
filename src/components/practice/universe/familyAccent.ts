export interface FamilyAccent {
  /** Solid accent colour for text, borders and progress fills. */
  color: string;
  /** Low-alpha tint for surfaces and selected pills. */
  soft: string;
  /** Glow colour for shadows / blurred highlights. */
  glow: string;
}

const FAMILY_ACCENTS: Record<string, FamilyAccent> = {
  "spiritual-yogic": {
    color: "hsl(42 92% 58%)",
    soft: "hsl(42 92% 58% / 0.14)",
    glow: "hsl(42 92% 58% / 0.35)",
  },
  "consciousness-awareness": {
    color: "hsl(190 85% 55%)",
    soft: "hsl(190 85% 55% / 0.14)",
    glow: "hsl(190 85% 55% / 0.35)",
  },
  "psychological-emotional": {
    color: "hsl(340 82% 62%)",
    soft: "hsl(340 82% 62% / 0.14)",
    glow: "hsl(340 82% 62% / 0.35)",
  },
  "brain-cognitive": {
    color: "hsl(262 80% 66%)",
    soft: "hsl(262 80% 66% / 0.14)",
    glow: "hsl(262 80% 66% / 0.35)",
  },
  "body-biological": {
    color: "hsl(150 72% 50%)",
    soft: "hsl(150 72% 50% / 0.14)",
    glow: "hsl(150 72% 50% / 0.35)",
  },
  "social-relationship": {
    color: "hsl(14 88% 60%)",
    soft: "hsl(14 88% 60% / 0.14)",
    glow: "hsl(14 88% 60% / 0.35)",
  },
  "life-intelligence": {
    color: "hsl(210 88% 58%)",
    soft: "hsl(210 88% 58% / 0.14)",
    glow: "hsl(210 88% 58% / 0.35)",
  },
  "energy-nature-sensory": {
    color: "hsl(105 62% 52%)",
    soft: "hsl(105 62% 52% / 0.14)",
    glow: "hsl(105 62% 52% / 0.35)",
  },
  "ethical-human": {
    color: "hsl(285 72% 62%)",
    soft: "hsl(285 72% 62% / 0.14)",
    glow: "hsl(285 72% 62% / 0.35)",
  },
  "creative-expressive": {
    color: "hsl(315 84% 62%)",
    soft: "hsl(315 84% 62% / 0.14)",
    glow: "hsl(315 84% 62% / 0.35)",
  },
  "existential-philosophical": {
    color: "hsl(230 78% 66%)",
    soft: "hsl(230 78% 66% / 0.14)",
    glow: "hsl(230 78% 66% / 0.35)",
  },
  "advanced-integration": {
    color: "hsl(172 72% 48%)",
    soft: "hsl(172 72% 48% / 0.14)",
    glow: "hsl(172 72% 48% / 0.35)",
  },
};

const DEFAULT_ACCENT: FamilyAccent = {
  color: "hsl(var(--primary))",
  soft: "hsl(var(--primary) / 0.14)",
  glow: "hsl(var(--primary) / 0.35)",
};

export function familyAccent(familyId: string | null | undefined): FamilyAccent {
  if (!familyId) return DEFAULT_ACCENT;
  return FAMILY_ACCENTS[familyId] ?? DEFAULT_ACCENT;
}
