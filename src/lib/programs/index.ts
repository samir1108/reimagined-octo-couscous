/**
 * Programs — public entry point.
 *
 * Waves are hand-authored in `./waves/*` and append here. Each program is
 * either 1 session (single sitting) or many sessions (an arc).
 * The atom library lives in `./atoms/*`.
 */
import type { SessionProgramV3 } from "./types";
import { PROGRAMS_WAVE_01 } from "./waves/wave-01";
import { PROGRAMS_WAVE_02 } from "./waves/wave-02";
import { PROGRAMS_WAVE_03 } from "./waves/wave-03";
import { PROGRAMS_WAVE_04 } from "./waves/wave-04";
import { PROGRAMS_WAVE_05 } from "./waves/wave-05";
import { PROGRAMS_WAVE_06 } from "./waves/wave-06";
import { PROGRAMS_WAVE_07 } from "./waves/wave-07";
import { PROGRAMS_WAVE_08 } from "./waves/wave-08";
import { PROGRAMS_WAVE_09 } from "./waves/wave-09";
import { PROGRAMS_WAVE_10 } from "./waves/wave-10";
import { PROGRAMS_WAVE_11 } from "./waves/wave-11";
import { PROGRAMS_WAVE_12 } from "./waves/wave-12";
import { PROGRAMS_WAVE_13 } from "./waves/wave-13";
import { PROGRAMS_WAVE_14 } from "./waves/wave-14";
import { PROGRAMS_WAVE_15 } from "./waves/wave-15";
import { PROGRAMS_WAVE_16 } from "./waves/wave-16";
import { PROGRAMS_WAVE_17 } from "./waves/wave-17";
import { PROGRAMS_WAVE_18 } from "./waves/wave-18";
import { PROGRAMS_WAVE_19 } from "./waves/wave-19";
import { PROGRAMS_WAVE_20 } from "./waves/wave-20";
import { PROGRAMS_WAVE_21 } from "./waves/wave-21";
import { PROGRAMS_WAVE_22 } from "./waves/wave-22";
import { PROGRAMS_WAVE_23 } from "./waves/wave-23";
import { PROGRAMS_WAVE_24 } from "./waves/wave-24";
import { PROGRAMS_WAVE_25 } from "./waves/wave-25";
import { PROGRAMS_WAVE_26 } from "./waves/wave-26";
import { PROGRAMS_WAVE_27 } from "./waves/wave-27";
import { PROGRAMS_WAVE_29 } from "./waves/wave-29";
import { PROGRAMS_WAVE_30 } from "./waves/wave-30";
import { PROGRAMS_WAVE_31 } from "./waves/wave-31";
import { PROGRAMS_WAVE_32 } from "./waves/wave-32";
import { PROGRAMS_WAVE_33 } from "./waves/wave-33";

export type {
  Atom,
  AtomCategory,
  AtomIntensity,
  AtomModality,
  AtomGate,
  AtomEnergy,
  ComposedSession,
  SessionAtomInstance,
  ProgramPhase,
  ProgramDifficulty,
  ProgramDomain,
  ProgramSessionTemplate,
  SessionProgramV3,
} from "./types";
export { ATOM_CATEGORIES, PROGRAM_DOMAINS } from "./types";
export { ALL_ATOMS, getAtomById, getAtomsByCategory, getAtomCountByCategory } from "./atoms";

/** Every authored wave, in load order. */
export const PROGRAM_WAVES: SessionProgramV3[][] = [
  PROGRAMS_WAVE_01,
  PROGRAMS_WAVE_02,
  PROGRAMS_WAVE_03,
  PROGRAMS_WAVE_04,
  PROGRAMS_WAVE_05,
  PROGRAMS_WAVE_06,
  PROGRAMS_WAVE_07,
  PROGRAMS_WAVE_08,
  PROGRAMS_WAVE_09,
  PROGRAMS_WAVE_10,
  PROGRAMS_WAVE_11,
  PROGRAMS_WAVE_12,
  PROGRAMS_WAVE_13,
  PROGRAMS_WAVE_14,
  PROGRAMS_WAVE_15,
  PROGRAMS_WAVE_16,
  PROGRAMS_WAVE_17,
  PROGRAMS_WAVE_18,
  PROGRAMS_WAVE_19,
  PROGRAMS_WAVE_20,
  PROGRAMS_WAVE_21,
  PROGRAMS_WAVE_22,
  PROGRAMS_WAVE_23,
  PROGRAMS_WAVE_24,
  PROGRAMS_WAVE_25,
  PROGRAMS_WAVE_26,
  PROGRAMS_WAVE_27,
  PROGRAMS_WAVE_29,
  PROGRAMS_WAVE_30,
  PROGRAMS_WAVE_31,
  PROGRAMS_WAVE_32,
  PROGRAMS_WAVE_33,
];

export const ALL_PROGRAMS_V3: SessionProgramV3[] = PROGRAM_WAVES.flat();

export function getProgramV3ById(id: string): SessionProgramV3 | undefined {
  return ALL_PROGRAMS_V3.find((p) => p.id === id);
}

/** Programs are either a single sitting (1 session) or an arc (2+). */
export function isSingleSittingProgram(p: SessionProgramV3): boolean {
  return p.sessions.length === 1;
}
