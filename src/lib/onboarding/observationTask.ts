/**
 * observationTask — options & scoring constants for the 30-second observation
 * mini-test in onboarding. Shared by the task screen and the Starting Mirror.
 */

export const OBS_TASK_SECONDS = 30;

export const OBS_TASK_INSTRUCTIONS =
  "For 30 seconds, tap whenever you notice a sound, a body sensation, or a thought arriving.";

export const OBS_DRIFT_OPTIONS: Array<{ id: string; label: string; score: number }> = [
  { id: "0-1", label: "0–1 times", score: 1.6 },
  { id: "2-3", label: "2–3 times", score: 0.9 },
  { id: "4-6", label: "4–6 times", score: 0.2 },
  { id: "7+", label: "7+ times", score: -0.5 },
];

export const OBS_SENSATION_OPTIONS: Array<{ id: string; label: string; score: number }> = [
  { id: "clear", label: "Yes, clearly", score: 1.1 },
  { id: "brief", label: "Briefly", score: 0.5 },
  { id: "no", label: "Not really", score: 0 },
];

export const OBS_THOUGHT_OPTIONS: Array<{ id: string; label: string }> = [
  { id: "planning", label: "Planning" },
  { id: "worry", label: "Worry" },
  { id: "memory", label: "Memory" },
  { id: "judgment", label: "Judgment" },
  { id: "blank", label: "Blank / quiet" },
];

export const OBS_EMOTION_OPTIONS: Array<{ id: string; label: string }> = [
  { id: "calm", label: "Calm" },
  { id: "restless", label: "Restless" },
  { id: "anxious", label: "Anxious" },
  { id: "tired", label: "Tired" },
  { id: "open", label: "Open" },
  { id: "none", label: "None" },
];
