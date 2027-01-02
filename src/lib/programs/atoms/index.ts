/**
 * Atom registry — single source of truth.
 * Waves are appended here as they are authored.
 */
import type { Atom, AtomCategory } from "../types";
import { ATOMS_WAVE_01 } from "./wave-01";

export const ATOM_WAVES: Atom[][] = [ATOMS_WAVE_01];

export const ALL_ATOMS: Atom[] = ATOM_WAVES.flat();

const ATOM_INDEX: Map<string, Atom> = new Map(ALL_ATOMS.map((a) => [a.id, a]));

export function getAtomById(id: string): Atom | undefined {
  return ATOM_INDEX.get(id);
}

export function getAtomsByCategory(category: AtomCategory): Atom[] {
  return ALL_ATOMS.filter((a) => a.category === category);
}

export function getAtomCountByCategory(): Record<AtomCategory, number> {
  const out = {} as Record<AtomCategory, number>;
  for (const a of ALL_ATOMS) out[a.category] = (out[a.category] || 0) + 1;
  return out;
}
