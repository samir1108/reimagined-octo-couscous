/**
 * Cinematic experience composer — shared types.
 */

export type Beat = "arrive" | "rise" | "peak" | "release";

export type CinematicStepKind =
  | "stillness"
  | "breath"
  | "body"
  | "inquiry"
  | "release"
  | "intention"
  | "movement";

export type Mood = "steady" | "restless" | "tired" | "heavy" | "stuck";

export type TimeSlot = "morning" | "day" | "evening" | "night";

export type TransitionName =
  | "morph"
  | "portal"
  | "dive"
  | "dissolve"
  | "liquid"
  | "ignite"
  | "materialize"
  | "spiral"
  | "fade";

export interface StepTemplate {
  kind: CinematicStepKind;
  beat: Beat;
  minutes: number;
  title: string;
  line: string;
  optional?: boolean;
  widgetId?: string;
}

export interface CinematicFramework {
  id: string;
  name: string;
  sessionTitles: string[];
  fits: Mood[];
  slots: TimeSlot[];
  hue: number;
  transition: TransitionName;
  steps: StepTemplate[];
}

export interface ComposedStep extends StepTemplate {
  widgetId: string;
}

export interface ComposedSession {
  id: string;
  frameworkId: string;
  title: string;
  steps: ComposedStep[];
  totalMinutes: number;
  reasons: string[];
  composerVersion: string;
}

export interface StepResult {
  index: number;
  outcome: "completed" | "skipped";
  activeSeconds: number;
}

export interface RecentSession {
  frameworkId: string;
  completedAt: string;
  completedSteps: number;
  totalSteps: number;
  skippedKinds: CinematicStepKind[];
  /** Kinds completed during that session; used for the 7-day diversity signal. */
  completedKinds?: CinematicStepKind[];
  moodBefore?: Mood;
  moodAfter?: Mood;
  title?: string;
}

export interface ComposeContext {
  now: Date;
  slot: TimeSlot;
  mood: Mood | null;
  minutesAvailable: number;
  recent: RecentSession[];
  excludedFrameworkIds: string[];
  availableWidgetIds: string[];
  /** Optional recent titles to avoid repeating. */
  recentTitles?: string[];
}
