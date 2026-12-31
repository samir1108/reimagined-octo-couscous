const DRAFT_KEY = "consciousos:practice-universe:draft:v1";

export interface PracticeDraft {
  practiceId: string;
  stage: number;
  remainingSec: number;
  elapsedSec: number;
  practiceNote: string;
  observeNote: string;
  selfReport: number | null;
  confidence: number;
  integration: string;
  distractions: number;
  regions: string[];
  movementSteps: string[];
  senses: string[];
  updatedAt: string;
}

export type PracticeDraftInput = Omit<PracticeDraft, "updatedAt">;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const parsed =
    typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.round(parsed)));
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function sanitizeDraft(raw: unknown): PracticeDraft | null {
  if (!isRecord(raw)) return null;
  const practiceId = typeof raw.practiceId === "string" ? raw.practiceId.trim() : "";
  if (!practiceId) return null;

  const selfReportRaw = raw.selfReport;
  const selfReport =
    selfReportRaw === null || selfReportRaw === undefined
      ? null
      : clampNumber(selfReportRaw, 0, 10, 5);

  return {
    practiceId,
    stage: clampNumber(raw.stage, 0, 5, 0),
    remainingSec: clampNumber(raw.remainingSec, 0, 60 * 60, 0),
    elapsedSec: clampNumber(raw.elapsedSec, 0, 60 * 60, 0),
    practiceNote: text(raw.practiceNote),
    observeNote: text(raw.observeNote),
    selfReport,
    confidence: clampNumber(raw.confidence, 1, 10, 6),
    integration: text(raw.integration),
    distractions: clampNumber(raw.distractions, 0, 1000, 0),
    regions: stringArray(raw.regions),
    movementSteps: stringArray(raw.movementSteps),
    senses: stringArray(raw.senses),
    updatedAt:
      typeof raw.updatedAt === "string" && Number.isFinite(Date.parse(raw.updatedAt))
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export function readDraft(): PracticeDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return sanitizeDraft(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function draftForPractice(practiceId: string): PracticeDraft | null {
  const draft = readDraft();
  return draft && draft.practiceId === practiceId ? draft : null;
}

export function writeDraft(draft: PracticeDraftInput): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }),
    );
  } catch {
    // A draft is helpful, never a hard dependency.
  }
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage failures.
  }
}
