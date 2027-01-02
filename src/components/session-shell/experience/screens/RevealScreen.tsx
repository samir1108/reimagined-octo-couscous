import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { CinematicFramework, ComposedSession } from "@/lib/session-shell/experience/types";

export interface RevealScreenProps {
  session: ComposedSession;
  framework?: CinematicFramework;
  onEnter: () => void;
  onAnother: () => void;
  onBack: () => void;
  busy?: boolean;
  exhausted?: boolean;
}

/**
 * Cinematic reveal: what was chosen and why.
 * Shows at most three reasons and the full step list with minutes.
 */
export function RevealScreen({
  session,
  framework,
  onEnter,
  onAnother,
  onBack,
  busy = false,
  exhausted = false,
}: RevealScreenProps) {
  return (
    <section aria-labelledby="reveal-title" className="mx-auto w-full max-w-xl px-4 pb-8 pt-6">
      <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground/80">
        {framework?.name ?? session.frameworkId} · {session.totalMinutes} min
      </p>
      <h2
        id="reveal-title"
        data-cinematic-heading
        tabIndex={-1}
        className="mt-2 font-display text-3xl leading-tight tracking-tight text-foreground outline-none sm:text-4xl"
      >
        {session.title}
      </h2>

      {session.reasons.length > 0 ? (
        <div className="mt-5 rounded-2xl border border-border/35 bg-card/25 px-4 py-3">
          <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">Chosen because</p>
          <ul className="mt-2 space-y-1.5">
            {session.reasons.slice(0, 3).map((reason) => (
              <li key={reason} className="flex items-start gap-2 text-[13px] leading-relaxed text-foreground/90">
                <span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <ol className="mt-4 space-y-2">
        {session.steps.map((step, index) => (
          <li key={`${step.title}-${index}`} className="flex items-start gap-3 rounded-2xl border border-border/30 bg-card/20 px-3 py-2.5">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-border/50 text-[11px] tabular-nums text-muted-foreground">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block break-words text-[15px] text-foreground/90">
                {step.title}
                {step.optional ? <span className="ml-1.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">optional</span> : null}
              </span>
              <span className="mt-0.5 block break-words text-[11px] leading-relaxed text-muted-foreground">{step.line}</span>
            </span>
            <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground/80">{step.minutes} min</span>
          </li>
        ))}
      </ol>

      {exhausted ? (
        <p className="mt-4 text-center text-[11px] italic text-muted-foreground">That's all of them. Starting again.</p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="order-2 self-center rounded-full px-4 py-2 text-xs text-muted-foreground/80 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:order-1"
        >
          Back
        </button>
        <div className="order-1 flex items-center justify-center gap-3 sm:order-2">
          <button
            type="button"
            onClick={onAnother}
            disabled={busy}
            className="rounded-full border border-border/45 px-4 py-2.5 text-sm text-foreground/85 transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50"
          >
            Show another
          </button>
          <PrimarySeal onClick={onEnter} disabled={busy} label="Enter" />
        </div>
      </div>
    </section>
  );
}
