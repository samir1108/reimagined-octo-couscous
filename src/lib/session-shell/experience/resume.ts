/** Resume window for an in-progress sitting. */
export const RESUME_WINDOW_MS = 30 * 60 * 1000;

export type ResumeStatus = "resume" | "expired";

/**
 * Within 30 minutes of the last activity the sitting can be resumed; after
 * that it is considered left (the caller marks it `left`).
 */
export function resumeStatus(lastActivityAt: number, now: number = Date.now()): ResumeStatus {
  if (!Number.isFinite(lastActivityAt)) return "expired";
  return now - lastActivityAt <= RESUME_WINDOW_MS ? "resume" : "expired";
}

export function shouldOfferResume(lastActivityAt: number, now: number = Date.now()): boolean {
  return resumeStatus(lastActivityAt, now) === "resume";
}
