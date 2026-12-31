// ============================================================
// LIFE — Life Letter
// A gentle weekly/monthly digest written only from the user's own
// entries. Deterministic and cited: every line opens its sources.
// ============================================================

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { useLifeEntries } from "@/hooks/useLife";
import { buildLifeLetter } from "@/lib/life/lifeLetter";
import { LifeSectionLabel, LifeShell } from "@/components/life/LifeShell";

const KIND_LABEL: Record<string, string> = {
  text: "Free write",
  voice: "Voice",
  thought: "Thought",
  memory: "Memory",
  dream: "Dream",
  event: "Event",
  emotion: "Emotion",
  relationship: "Relationship",
  decision: "Decision",
};

export default function LifeLetter() {
  const { data: entries = [], isLoading } = useLifeEntries(400);
  const [period, setPeriod] = useState<7 | 30>(7);

  const letter = useMemo(
    () => buildLifeLetter(entries, new Date(), period),
    [entries, period],
  );

  return (
    <LifeShell title="Life letter" eyebrow="Written from your own entries">
      <div className="mb-5 inline-flex rounded-full border border-border/25 p-1">
        {([7, 30] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setPeriod(option)}
            aria-pressed={period === option}
            className={`rounded-full px-3 py-1.5 text-[0.7rem] transition-colors ${
              period === option
                ? "bg-primary/12 text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {option === 7 ? "This week" : "This month"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-[0.8rem] text-muted-foreground">Reading your entries…</p>
      ) : (
        <>
          <section className="rounded-2xl border border-primary/25 bg-[linear-gradient(150deg,hsl(38_45%_50%/0.08),transparent)] p-4">
            <div className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.2em] text-primary/75">
              <Sparkles className="h-3 w-3" />
              {letter.periodLabel}
            </div>
            <p className="mt-2 font-sacred text-[1rem] leading-relaxed text-foreground/92">
              {letter.summary}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-border/30 bg-background/35 p-2.5">
                <p className="font-display text-lg font-semibold text-foreground">
                  {letter.entryCount}
                </p>
                <p className="text-[0.6rem] uppercase tracking-wider text-muted-foreground/70">
                  captures
                </p>
              </div>
              <div className="rounded-xl border border-border/30 bg-background/35 p-2.5">
                <p className="font-display text-lg font-semibold text-foreground">
                  {letter.activeDays}
                </p>
                <p className="text-[0.6rem] uppercase tracking-wider text-muted-foreground/70">
                  days
                </p>
              </div>
              <div className="rounded-xl border border-border/30 bg-background/35 p-2.5">
                <p className="font-display text-lg font-semibold capitalize text-foreground">
                  {letter.moods[0]?.key ?? "—"}
                </p>
                <p className="text-[0.6rem] uppercase tracking-wider text-muted-foreground/70">
                  top feeling
                </p>
              </div>
            </div>
          </section>

          {letter.topKeywords.length > 0 && (
            <section className="mt-7">
              <LifeSectionLabel>Threads this period</LifeSectionLabel>
              <div className="flex flex-wrap gap-2">
                {letter.topKeywords.map((keyword) => (
                  <span
                    key={keyword.key}
                    className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground"
                  >
                    {keyword.key} · {keyword.count}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="mt-7">
            <LifeSectionLabel>One question to carry</LifeSectionLabel>
            <div className="rounded-2xl border border-border/25 bg-background/35 p-4">
              <p className="font-sacred text-[0.98rem] italic leading-relaxed text-foreground/90">
                {letter.reflectionPrompt}
              </p>
            </div>
          </section>

          {letter.highlights.length > 0 && (
            <section className="mt-7">
              <LifeSectionLabel>Moments worth re-reading</LifeSectionLabel>
              <div className="space-y-2">
                {letter.highlights.map((entry) => (
                  <Link
                    key={entry.id}
                    to={`/app/journal/entry/${entry.id}`}
                    className="group flex items-start gap-3 rounded-2xl border border-border/25 bg-background/35 p-3.5 transition-colors hover:border-primary/35"
                  >
                    <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary/55" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-body text-[0.86rem] leading-relaxed text-foreground/90">
                        {entry.content.slice(0, 180)}
                      </span>
                      <span className="mt-0.5 block text-[0.66rem] text-muted-foreground/75">
                        {KIND_LABEL[entry.entry_kind] ?? "Capture"} ·{" "}
                        {new Date(entry.created_at).toLocaleDateString()}
                      </span>
                    </span>
                    <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/45 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </LifeShell>
  );
}
