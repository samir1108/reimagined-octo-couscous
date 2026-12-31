import {
  Activity,
  BookOpen,
  Briefcase,
  Clock,
  Compass,
  Eye,
  Flame,
  FlaskConical,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Layers,
  Lightbulb,
  MessageCircle,
  Moon,
  MoonStar,
  Palette,
  PenLine,
  RefreshCw,
  Repeat,
  Scale,
  ScrollText,
  Smile,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Target,
  Telescope,
  Users,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { GUIDE_MODE_FAMILIES, GUIDE_MODES, type GuideMode } from "@/lib/guideModes";
import { GURUS } from "@/lib/guru-data";

/** Icon for every guide mode — one glanceable glyph per door. */
export const MODE_ICONS: Record<string, LucideIcon> = {
  companion: MessageCircle,
  study_buddy: BookOpen,
  homework_helper: PenLine,
  exam_nerves: Clock,
  friend_trouble: Users,
  parents: Home,
  crush_love: Heart,
  cant_sleep: Moon,
  bored_lost: Compass,
  science_curious: FlaskConical,
  career_future: Briefcase,
  open: MessageCircle,
  self_inquiry: Sparkles,
  pattern_finder: Repeat,
  shadow_work: Layers,
  therapy: HeartPulse,
  dream_analysis: MoonStar,
  gratitude: Sun,
  somatic: Activity,
  philosophy: ScrollText,
  theory: Lightbulb,
  relationship: Users,
  creative: Palette,
  decision: Scale,
  breathwork: Wind,
  inner_child: Smile,
  manifestation: Star,
  anger: Flame,
  death_meditation: Sunset,
  consciousness_checkin: Eye,
  task_giver: Target,
  future_self: Telescope,
  loop_explorer: RefreshCw,
  evening_intention: Sunrise,
  evening_reflection: MoonStar,
  observation: Eye,
  story: BookOpen,
  council: Users,
};

export const FAMILY_ICONS: Record<string, LucideIcon> = {
  life: MessageCircle,
  focus: GraduationCap,
  healing: HeartPulse,
  inquiry: Compass,
  wisdom: BookOpen,
  body: Activity,
};

export function modeIcon(modeId: string): LucideIcon {
  return MODE_ICONS[modeId] || Sparkles;
}

export function familyIcon(familyId: string): LucideIcon {
  return FAMILY_ICONS[familyId] || Sparkles;
}

/** Family id for a mode (used for the coloured pill on a card). */
export function familyOfMode(modeId: string): string {
  const family = GUIDE_MODE_FAMILIES.find((f) => f.modes.includes(modeId));
  return family?.id || "life";
}

export function findMode(modeId: string): GuideMode | undefined {
  return GUIDE_MODES.find((m) => m.id === modeId);
}

/**
 * Which lineage family a mode naturally sits in — used to suggest a
 * "held in the lineage of …" master for the mode detail view. Optional only.
 */
export const MODE_MASTER_CATEGORY: Record<string, string> = {
  observation: "meditation-mindfulness",
  consciousness_checkin: "meditation-mindfulness",
  self_inquiry: "self-inquiry-vedanta",
  philosophy: "philosophy-wisdom",
  theory: "philosophy-wisdom",
  story: "philosophy-wisdom",
  council: "philosophy-wisdom",
  decision: "philosophy-wisdom",
  anger: "philosophy-wisdom",
  death_meditation: "philosophy-wisdom",
  shadow_work: "psychology-neuroscience",
  pattern_finder: "loop-master",
  loop_explorer: "loop-master",
  therapy: "modern-therapy",
  inner_child: "modern-therapy",
  somatic: "modern-therapy",
  breathwork: "kriya-pranayama",
  gratitude: "bhakti-devotion",
  manifestation: "bhakti-devotion",
  evening_intention: "bhakti-devotion",
  evening_reflection: "bhakti-devotion",
  task_giver: "karma-seva",
  career_future: "karma-seva",
  creative: "lost-ancient-arts",
  dream_analysis: "occult-mystic-arts",
  future_self: "philosophy-wisdom",
};

export interface ModeMasterHint {
  id: string;
  name: string;
  image?: string;
  tradition?: string;
}

/** A quiet lineage suggestion for a mode — never forced on the user. */
export function masterForMode(modeId: string): ModeMasterHint | null {
  const category = MODE_MASTER_CATEGORY[modeId];
  if (!category) return null;
  const guru = GURUS.find((g) => (g as any).category === category);
  if (!guru) return null;
  return { id: guru.id, name: guru.name, image: guru.image, tradition: guru.path };
}
