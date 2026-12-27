/**
 * Family-tinted auras — the halo a v2 widget carries, keyed by family.
 * Tokens come from the design system; the glow is CSS, no images.
 */

export const FAMILY_AURA: Record<string, { glow: string; tint: string; dot: string }> = {
  arrival: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(199 89% 48% / 0.22), transparent 70%)", tint: "text-sky-300", dot: "bg-sky-400" },
  breath: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(187 92% 42% / 0.22), transparent 70%)", tint: "text-cyan-300", dot: "bg-cyan-400" },
  attention: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(239 84% 67% / 0.22), transparent 70%)", tint: "text-indigo-300", dot: "bg-indigo-400" },
  body: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(172 66% 40% / 0.22), transparent 70%)", tint: "text-teal-300", dot: "bg-teal-400" },
  emotion: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(346 84% 61% / 0.22), transparent 70%)", tint: "text-rose-300", dot: "bg-rose-400" },
  inquiry: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(262 83% 58% / 0.22), transparent 70%)", tint: "text-violet-300", dot: "bg-violet-400" },
  journal: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(38 92% 50% / 0.22), transparent 70%)", tint: "text-amber-300", dot: "bg-amber-400" },
  wisdom: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(50 95% 47% / 0.22), transparent 70%)", tint: "text-yellow-300", dot: "bg-yellow-400" },
  devotion: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(24 95% 53% / 0.22), transparent 70%)", tint: "text-orange-300", dot: "bg-orange-400" },
  sound: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(285 85% 55% / 0.22), transparent 70%)", tint: "text-fuchsia-300", dot: "bg-fuchsia-400" },
  relational: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(328 85% 66% / 0.22), transparent 70%)", tint: "text-pink-300", dot: "bg-pink-400" },
  behavior: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(80 81% 44% / 0.22), transparent 70%)", tint: "text-lime-300", dot: "bg-lime-400" },
  integration: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(160 84% 39% / 0.22), transparent 70%)", tint: "text-emerald-300", dot: "bg-emerald-400" },
  creative: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(271 76% 53% / 0.22), transparent 70%)", tint: "text-purple-300", dot: "bg-purple-400" },
  meta: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(215 25% 50% / 0.22), transparent 70%)", tint: "text-slate-300", dot: "bg-slate-400" },
  signals: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(213 92% 54% / 0.22), transparent 70%)", tint: "text-blue-300", dot: "bg-blue-400" },
  consciousness: { glow: "radial-gradient(120% 90% at 50% 0%, hsl(330 85% 55% / 0.22), transparent 70%)", tint: "text-pink-300", dot: "bg-pink-300" },
};

export function familyAura(family: string) {
  return FAMILY_AURA[family] ?? FAMILY_AURA.meta;
}

import {
  Activity,
  Brain,
  Flame,
  Heart,
  Music,
  PenLine,
  Radio,
  Shield,
  Sparkles,
  Timer,
  Users,
  Volume2,
  Wind,
  type LucideIcon,
} from "lucide-react";

export const FAMILY_ICON: Record<string, LucideIcon> = {
  arrival: Shield,
  breath: Wind,
  attention: Timer,
  body: Activity,
  emotion: Heart,
  inquiry: Brain,
  journal: PenLine,
  wisdom: Sparkles,
  devotion: Flame,
  sound: Volume2,
  relational: Users,
  behavior: Activity,
  integration: Sparkles,
  creative: Sparkles,
  meta: Sparkles,
  signals: Radio,
  consciousness: Brain,
};
