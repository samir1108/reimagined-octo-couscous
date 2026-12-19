/**
 * genomeLibrary.ts — the 10M–100M session space, indexed.
 *
 * The genome axes are finite (band × observation × self-inquiry × domain ×
 * gate × energy × minutes × mode × theme). Multiply them and the space is
 * hundreds of millions. We do not store that table: `genomeAtIndex(i)` is a
 * mixed-radix decode — index in, deterministic genome out. The seed of every
 * genome makes the sitting reproducible; the genome expands through the same
 * composer, validator, skeleton lock and safety gates as every other sitting.
 */

import { LOOPS } from "@/data/loops";
import { EXPERIENCE_PATHS } from "@/data/experiencePaths";
import { UNIVERSES } from "@/lib/session/library/universes";
import { OBSERVATION_LADDER } from "@/data/observationLadder";
import { BAND_GUIDEBOOK } from "@/data/bandGuidebook";
import {
  buildGenome,
  GENOME_DOMAINS,
  GENOME_ENERGIES,
  GENOME_GATES,
  GENOME_MINUTES,
  GENOME_MODES,
  type GenomeTheme,
  type SessionGenome,
} from "./genome";

function buildThemes(): GenomeTheme[] {
  const loops: GenomeTheme[] = LOOPS.map((loop) => ({ kind: "loop", id: loop.id, label: loop.name }));
  const universes: GenomeTheme[] = UNIVERSES.map((u) => ({ kind: "universe", id: u.id, label: u.label }));
  const pathLevels: GenomeTheme[] = EXPERIENCE_PATHS.flatMap((path) =>
    (path.levels ?? []).map((lvl) => ({
      kind: "pathLevel" as const,
      id: `${path.slug}:${lvl.level}`,
      label: `${path.name} — ${lvl.title}`,
      pathSlug: path.slug,
      level: lvl.level,
    })),
  );
  const days: GenomeTheme[] = Array.from({ length: 118 }, (_, i) => ({
    kind: "day" as const,
    id: `day-${i + 1}`,
    label: `Day ${i + 1}`,
    day: i + 1,
  }));
  return [...loops, ...universes, ...pathLevels, ...days];
}

export const GENOME_THEMES: GenomeTheme[] = buildThemes();

export const GENOME_AXES = {
  bands: BAND_GUIDEBOOK.length,
  observationLevels: OBSERVATION_LADDER.length,
  selfInquiryLevels: 7,
  domains: GENOME_DOMAINS.length,
  gates: GENOME_GATES.length,
  energies: GENOME_ENERGIES.length,
  minutes: GENOME_MINUTES.length,
  modes: GENOME_MODES.length,
  themes: GENOME_THEMES.length,
};

/** Number of distinct genomes the finite axes describe. */
export function genomeSpaceSize(): number {
  return Object.values(GENOME_AXES).reduce((acc, n) => acc * n, 1);
}

function fnv(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Decode index → genome. Mixed-radix, deterministic, wraparound at the end of
 * the space. `genomeAtIndex(i).id` is stable across calls.
 */
export function genomeAtIndex(index: number): SessionGenome {
  const space = genomeSpaceSize();
  let i = ((Math.floor(index) % space) + space) % space;
  const take = (n: number) => {
    const v = i % n;
    i = Math.floor(i / n);
    return v;
  };

  const band = take(GENOME_AXES.bands);
  const observationLevel = take(GENOME_AXES.observationLevels) + 1;
  const selfInquiryLevel = take(GENOME_AXES.selfInquiryLevels) + 1;
  const domain = GENOME_DOMAINS[take(GENOME_AXES.domains)];
  const gate = GENOME_GATES[take(GENOME_AXES.gates)];
  const energy = GENOME_ENERGIES[take(GENOME_AXES.energies)];
  const minutes = GENOME_MINUTES[take(GENOME_AXES.minutes)];
  const mode = GENOME_MODES[take(GENOME_AXES.modes)];
  const theme = GENOME_THEMES[take(GENOME_AXES.themes)];

  return buildGenome({
    state: { band, observationLevel, selfInquiryLevel, domain, gate, energy, minutes },
    theme,
    mode,
  });
}

/** Deterministic sample across the space (for QA / preview). */
export function sampleGenomes(count: number, seed = "genome"): SessionGenome[] {
  const space = genomeSpaceSize();
  const out: SessionGenome[] = [];
  for (let k = 0; k < count; k += 1) {
    out.push(genomeAtIndex(fnv(`${seed}|${k}`) % space));
  }
  return out;
}

/** One-line description for logs and previews. */
export function describeGenome(genome: SessionGenome): string {
  return `${genome.id} · ${genome.state.domain} · ${genome.theme.kind}:${genome.theme.id} · ${genome.mode} · ${genome.steps} steps · ${genome.state.minutes}m · band ${genome.state.band}`;
}
