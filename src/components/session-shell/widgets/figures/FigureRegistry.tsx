/**
 * FigureRegistry — the visual DNA layer for widgets.
 *
 * A figure is a hand-drawn SVG scene that depicts what a widget IS and moves
 * with how it is used. Figures are parameterized, never bespoke screens:
 *
 *   progress — 0..1, how far the practice has moved (drives fills/glows)
 *   active   — whether an interaction is in flight (drives motion speed)
 *   tint     — the family colour, so a figure belongs to its shelf
 *
 * Adding a figure means adding one component and one registry entry; specs
 * reference figures by id (`{ type: "figure", figure: "meditator" }`), and the
 * universal renderer mounts them anywhere.
 */
import { motion } from "framer-motion";
import { useMemo } from "react";
import type { ComponentType } from "react";
import {
  CosmosFigure,
  ChakraColumnFigure,
  FlameFigure,
  LotusFigure,
  MandalaFigure,
  MoonFigure,
  MountainPathFigure,
  SunMoonDialFigure,
  TreeFigure,
  TwoSoulsFigure,
  WavesFigure,
  WitnessEyeFigure,
} from "./naturalFigures";

export interface FigureProps {
  /** 0..1 — overall practice progress. */
  progress: number;
  /** True while an interaction is in flight. */
  active: boolean;
  /** Family tint as a CSS colour. */
  tint: string;
}

export type FigureId =
  | "meditator"
  | "mind-field"
  | "body-outline"
  | "breath-orb"
  | "lotus"
  | "witness-eye"
  | "chakra-column"
  | "moon"
  | "flame"
  | "mountain-path"
  | "waves"
  | "tree"
  | "mandala"
  | "two-souls"
  | "cosmos"
  | "sun-moon-dial";

export const FAMILY_TINT: Record<string, string> = {
  stillness: "#d4a94e",
  breath: "#4ec9b0",
  body: "#e0a458",
  heart: "#e0708a",
  mind: "#9b7ede",
  shadow: "#7a5ec4",
  devotion: "#f0cd7a",
  sound: "#5b8fd4",
  movement: "#e0854e",
  energy: "#e8c14e",
  nature: "#5cb87a",
  focus: "#d4a94e",
  sleep: "#6a74c4",
  integration: "#4ec9b0",
  relational: "#e07a9a",
  challenge: "#d4645e",
};

/* ── Meditator: a seated silhouette whose halo breathes ─────────────────── */
function MeditatorFigure({ progress, tint }: FigureProps) {
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <defs>
        <radialGradient id="fig-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={tint} stopOpacity={0.55 + progress * 0.35} />
          <stop offset="100%" stopColor={tint} stopOpacity={0} />
        </radialGradient>
      </defs>
      <motion.circle
        cx="100"
        cy="46"
        fill="url(#fig-halo)"
        animate={{ r: [26, 34, 26] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M100 22 a11 11 0 1 1 -0.01 0 Z M78 118 q22 -14 44 0 q-6 -34 -10 -48 q-12 -10 -24 0 q-4 14 -10 48 Z"
        fill="transparent"
        stroke={tint}
        strokeOpacity={0.9}
        strokeWidth={2}
      />
      <motion.path
        d="M62 126 q38 12 76 0"
        fill="none"
        stroke={tint}
        strokeOpacity={0.5}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ── Mind Field: a head profile with drifting thoughts inside ───────────── */
function MindFieldFigure({ progress, active, tint }: FigureProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        id: i,
        cx: 74 + ((i * 29) % 52),
        cy: 40 + ((i * 23) % 44),
        r: 2.4 + (i % 3),
        dx: 5 + (i % 4) * 3,
        dur: 4.2 + (i % 3),
        delay: i * 0.5,
      })),
    [],
  );
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <path
        d="M96 12 q40 0 44 40 q2 22 -10 34 l2 20 q0 8 -10 8 l-14 0 0 14 -36 0 0 -22 q-18 -16 -18 -44 q0 -50 42 -50 Z"
        fill="transparent"
        stroke={tint}
        strokeOpacity={0.9}
        strokeWidth={2}
      />
      {particles.map((p) => (
        <motion.circle
          key={p.id}
          cx={p.cx}
          cy={p.cy}
          r={p.r}
          fill={tint}
          fillOpacity={0.35 + progress * 0.4}
          animate={{ x: [0, p.dx, 0, -p.dx * 0.6, 0], y: [0, -p.dx * 0.4, 0, p.dx * 0.3, 0] }}
          transition={{ duration: p.dur, repeat: Infinity, ease: "easeInOut", delay: p.delay }}
        />
      ))}
      <text x="14" y="132" fill={tint} fillOpacity={0.55} fontSize="9" fontFamily="monospace">
        {active ? "field active" : `${Math.round(progress * 100)}% observed`}
      </text>
    </svg>
  );
}

/* ── Body Outline: regions light up as attention moves ──────────────────── */
function BodyOutlineFigure({ progress, tint }: FigureProps) {
  const regions = [
    { cx: 100, cy: 30, r: 7 },
    { cx: 100, cy: 58, r: 6 },
    { cx: 100, cy: 84, r: 6 },
    { cx: 74, cy: 58, r: 4.5 },
    { cx: 126, cy: 58, r: 4.5 },
    { cx: 86, cy: 118, r: 4.5 },
    { cx: 114, cy: 118, r: 4.5 },
  ];
  const lit = Math.ceil(progress * regions.length);
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <circle cx="100" cy="28" r="10" fill="transparent" stroke={tint} strokeOpacity={0.9} strokeWidth={2} />
      <path
        d="M100 40 L100 96 M76 52 L100 44 L124 52 M100 96 L84 126 M100 96 L116 126"
        fill="none"
        stroke={tint}
        strokeOpacity={0.9}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {regions.map((region, i) => (
        <motion.circle
          key={i}
          cx={region.cx}
          cy={region.cy}
          r={region.r}
          fill={tint}
          fillOpacity={i < lit ? 0.55 : 0.12}
          animate={i < lit ? { fillOpacity: [0.4, 0.7, 0.5] } : {}}
          transition={{ duration: 2.4, repeat: i < lit ? Infinity : 0, delay: i * 0.2 }}
        />
      ))}
    </svg>
  );
}

/* ── Breath Orb: concentric rings at the pattern's pace ─────────────────── */
function BreathOrbFigure({ progress, active, tint }: FigureProps) {
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx="100"
          cy="70"
          fill="none"
          stroke={tint}
          strokeOpacity={0.5 - i * 0.12}
          strokeWidth={1.6}
          animate={{ r: [24 + i * 14, 44 + i * 14, 24 + i * 14] }}
          transition={{ duration: 4.4 + i * 0.6, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
        />
      ))}
      <circle
        cx="100"
        cy="70"
        r={16 + progress * 14}
        fill={tint}
        fillOpacity={0.35 + progress * 0.3}
      />
      <text x="14" y="132" fill={tint} fillOpacity={0.55} fontSize="9" fontFamily="monospace">
        {active ? "breathing" : `${Math.round(progress * 100)}%`}
      </text>
    </svg>
  );
}

const FIGURES: Record<FigureId, ComponentType<FigureProps>> = {
  meditator: MeditatorFigure,
  "mind-field": MindFieldFigure,
  "body-outline": BodyOutlineFigure,
  "breath-orb": BreathOrbFigure,
  lotus: LotusFigure,
  "witness-eye": WitnessEyeFigure,
  "chakra-column": ChakraColumnFigure,
  moon: MoonFigure,
  flame: FlameFigure,
  "mountain-path": MountainPathFigure,
  waves: WavesFigure,
  tree: TreeFigure,
  mandala: MandalaFigure,
  "two-souls": TwoSoulsFigure,
  cosmos: CosmosFigure,
  "sun-moon-dial": SunMoonDialFigure,
};

export function getFigure(id: string): ComponentType<FigureProps> | undefined {
  return FIGURES[id as FigureId];
}

export const FIGURE_IDS = Object.keys(FIGURES) as FigureId[];
