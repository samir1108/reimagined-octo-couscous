export interface FamilyAccent {
  /** Solid accent colour for text, borders and progress fills. */
  color: string;
  /** Low-alpha tint for surfaces and selected pills. */
  soft: string;
  /** Glow colour for shadows / blurred highlights. */
  glow: string;
}

function accent(hue: number, saturation: number, lightness: number): FamilyAccent {
  const base = `hsl(${hue} ${saturation}% ${lightness}%)`;
  return {
    color: base,
    soft: `hsl(${hue} ${saturation}% ${lightness}% / 0.14)`,
    glow: `hsl(${hue} ${saturation}% ${lightness}% / 0.35)`,
  };
}

const FAMILY_ACCENTS: Record<string, FamilyAccent> = {
  "classical-yoga": accent(42, 92, 58),
  "kriya-pranayama": accent(190, 85, 55),
  "meditation-mindfulness": accent(262, 80, 66),
  "self-inquiry-vedanta": accent(230, 78, 66),
  "bhakti-devotion": accent(340, 82, 62),
  "tantra-energy": accent(14, 88, 60),
  "nath-siddha": accent(285, 72, 62),
  "karma-seva": accent(150, 72, 50),
  "psychology-neuroscience": accent(315, 84, 62),
  "philosophy-wisdom": accent(210, 88, 58),
  "lost-ancient-arts": accent(105, 62, 52),
  "modern-therapy": accent(172, 72, 48),
  "occult-mystic-arts": accent(270, 70, 60),
  "loop-master": accent(20, 80, 58),
  "life-domain": accent(200, 80, 56),
  "youth-modern": accent(330, 78, 62),
  "sacred-feminine-masculine": accent(300, 70, 60),
  "ai-channeled": accent(180, 60, 55),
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
