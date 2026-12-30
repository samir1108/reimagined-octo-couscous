import type { PracticeLevel } from "./types";

const PRACTICE_LEVELS: readonly PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

export const PRACTICE_ID_SEPARATOR = ":";

export function buildPracticeId(domainId: string, level: PracticeLevel, index: number): string {
  if (!domainId.trim()) throw new Error("domainId is required");
  if (!PRACTICE_LEVELS.includes(level)) throw new Error(`Unknown practice level: ${level}`);
  if (!Number.isInteger(index) || index < 1) {
    throw new Error(`Practice index must be a positive integer, got: ${index}`);
  }
  return `${domainId}${PRACTICE_ID_SEPARATOR}${level}${PRACTICE_ID_SEPARATOR}${index}`;
}

export interface ParsedPracticeId {
  domainId: string;
  level: PracticeLevel;
  index: number;
}

export function parsePracticeId(id: string): ParsedPracticeId | null {
  const parts = id.split(PRACTICE_ID_SEPARATOR);
  if (parts.length !== 3) return null;
  const [domainId, level, rawIndex] = parts;
  if (!domainId) return null;
  if (!PRACTICE_LEVELS.includes(level as PracticeLevel)) return null;
  if (!/^\d+$/.test(rawIndex)) return null;
  const index = Number(rawIndex);
  if (index < 1) return null;
  return { domainId, level: level as PracticeLevel, index };
}

export function isPracticeId(value: string): boolean {
  return parsePracticeId(value) !== null;
}
