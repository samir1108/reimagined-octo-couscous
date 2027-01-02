import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import type { ComposedSession, Mood, StepResult } from "@/lib/session-shell/experience/types";

const MOODS: Array<{ id: Mood; label: string }> = [
  { id: "steady", label: "Steady" },
  { id: "restless", label: "Restless" },
  { id: "tired", label: "Tired" },
  { id: "heavy", label: "Heavy" },
  { id: "stuck", label: "Stuck" },
];

export interface SummaryScreenProps {
  session: ComposedSession;
  results: StepResult[];
  activeSeconds: number;
  /** The user's own words — visible only to them. */
  reflections?: Array<{ index: number; text: string }>;
  saved: boolean;
  /** Only pass a streak when the app already calculates it. */
  streakDays?: number;
  moodBefore?: Mood | null;
  moodAfter?: Mood | null;
  /** Recent mood shifts (newest first, max 5 shown). */
  moodTrend?: Array<{ moodBefore: Mood | null; moodAfter: Mood | null }>;
  onMoodAfter?: (mood: Mood | null) => void;
  onReturn: () => void;
}

/**
 * Honest completion summary. Real data only: no improvement claims, no level
 * changes, no psychological labels. If everything was skipped it says so
 * kindly and does not count the session.
 */
export function SummaryScreen({
  session,
  results,
  activeSeconds,
  reflections = [],
  saved,
  streakDays,
  moodBefore = null,
  moodAfter = null,
  moodTrend = [],
  onMoodAfter,
  onReturn,
}: SummaryScreenProps) {
  const completed = results.filter((result) => result.outcome === "completed").length;
  const total = session.steps.length;
  const allSkipped = completed === 0;
  const activeMinutes = activeSeconds > 0 ? Math.max(1, Math.round(activeSeconds / 60)) : 0;
  const completedKinds = Array.from(
    results
      .filter((result) => result.outcome === "completed")
      .reduce((counts, result) => {
        const step = session.steps[result.index];
        if (step) counts.set(step.kind, (counts.get(step.kind) ?? 0) + 1);
        return counts;
      }, new Map<string, number>()),
  );
  const showMoodShift = Boolean(moodBefore || moodAfter);

  return (
    <section
      aria-labelledby="summary-title"
      className="mx-auto w-full max-w-xl px-4 pb-10 pt-6"
    >
      <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground/80">
        {saved ? "Sitting complete" : "Sitting complete · not saved yet"}
      </p>
      <h2
        id="summary-title"
        data-cinematic-heading
        tabIndex={-1}
        className="mt-2 font-display text-3xl leading-tight tracking-tight text-foreground outline-none"
      >
        {session.title}
      </h2>

      {!saved ? (
        <p className="mt-3 rounded-2xl border border-amber-300/30 bg-amber-300/[0.06] px-3 py-2 text-[12px] leading-relaxed text-amber-200/90">
          Not saved yet. Your sitting is kept on this device and will retry when the network returns.
        </p>
      ) : null}

      {allSkipped ? (
        <p className="mt-4 rounded-2xl border border-border/35 bg-card/25 px-4 py-4 text-sm leading-relaxed text-muted-foreground">
          Nothing was stepped through this time, and that is okay. This sitting is not counted. The orb is still here whenever you are.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            ["Steps", `${completed} / ${total}`],
            ["Active", `${activeMinutes} min`],
            ["Skipped", String(Math.max(0, results.length - completed))],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-border/35 bg-card/25 px-2 py-3">
              <p className="font-display text-xl font-light tabular-nums tracking-tight text-foreground/95">{value}</p>
              <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      )}

      {completedKinds.length > 0 ? (
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {completedKinds.map(([kind, count]) => (
            <span
              key={kind}
              className="rounded-full border border-border/35 bg-card/20 px-2.5 py-1 text-[11px] capitalize text-foreground/75"
            >
              {kind} × {count}
            </span>
          ))}
        </div>
      ) : null}

      {showMoodShift ? (
        <p className="mt-4 text-center text-[12px] text-muted-foreground">
          Mood · <span className="capitalize text-foreground/80">{moodBefore ?? "—"}</span> →{" "}
          <span className="capitalize text-foreground/80">{moodAfter ?? "—"}</span>
        </p>
      ) : null}

      {moodTrend.length > 0 ? (
        <div className="mt-3 space-y-1.5 rounded-2xl border border-border/30 bg-card/20 px-3 py-2">
          <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">Recent mood shifts</p>
          <ul className="space-y-1">
            {moodTrend.slice(0, 5).map((entry, index) => (
              <li key={index} className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="capitalize">{entry.moodBefore ?? "—"}</span>
                <span aria-hidden>→</span>
                <span className="capitalize">{entry.moodAfter ?? "—"}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {reflections.length > 0 ? (
        <div className="mt-4 space-y-2">
          <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">
            Your words — only you can see these
          </p>
          {reflections.map((entry) => (
            <p
              key={entry.index}
              dir="auto"
              className="break-words rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[13px] italic leading-relaxed text-foreground/85"
            >
              {entry.text}
            </p>
          ))}
        </div>
      ) : null}

      {onMoodAfter ? (
        <div className="mt-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/80">How do you feel now?</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="How do you feel now">
            {MOODS.map((mood) => {
              const active = moodAfter === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => onMoodAfter(active ? null : mood.id)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                    active
                      ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                      : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {mood.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {typeof streakDays === "number" ? (
        <p className="mt-4 text-center text-[12px] text-muted-foreground">
          {streakDays} {streakDays === 1 ? "day" : "days"} in a row
        </p>
      ) : null}

      <div className="mt-7 flex justify-center">
        <Button onClick={onReturn} className="rounded-full px-6">
          Return to the orb
        </Button>
      </div>
    </section>
  );
}
