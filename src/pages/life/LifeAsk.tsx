// ============================================================
// LIFE — Ask your life
// Every answer comes from the user's own captures and links straight
// back to the entries that support it. No claim without a citation.
// ============================================================

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { Button } from "@/design-system";
import { useLifeEntries } from "@/hooks/useLife";
import { askYourLife, LIFE_ASK_SUGGESTIONS } from "@/lib/life/askYourLife";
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

export default function LifeAsk() {
  const { data: entries = [], isLoading } = useLifeEntries(400);
  const [input, setInput] = useState("");
  const [asked, setAsked] = useState("");

  const result = useMemo(
    () => (asked.trim() ? askYourLife(entries, asked) : null),
    [entries, asked],
  );

  const ask = (value: string) => {
    const question = value.trim();
    if (!question) return;
    setInput(question);
    setAsked(question);
  };

  return (
    <LifeShell title="Ask your life" eyebrow="Answers from your own words">
      <p className="mb-4 max-w-lg font-body text-[0.82rem] leading-relaxed text-muted-foreground">
        Ask a question about what you have already written. Every answer points
        back to the exact entries it came from.
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask(input);
        }}
        className="rounded-2xl border border-border/30 bg-background/35 p-3"
      >
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 shrink-0 text-primary/60" />
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="When do I feel most anxious?"
            aria-label="Ask your life"
            className="w-full bg-transparent py-1.5 font-body text-[0.9rem] text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
          <Button
            type="submit"
            size="sm"
            disabled={!input.trim()}
            className="h-9 shrink-0 rounded-xl px-4 font-display text-[0.76rem]"
          >
            Ask
          </Button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {LIFE_ASK_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => ask(suggestion)}
            className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {isLoading && (
        <p className="mt-6 text-[0.8rem] text-muted-foreground">Reading your entries…</p>
      )}

      {result && result.keywords.length === 0 && (
        <p className="mt-6 text-[0.82rem] text-muted-foreground">
          Ask something more specific — a feeling, a person, a place, a situation.
        </p>
      )}

      {result && result.keywords.length > 0 && (
        <section className="mt-7">
          <LifeSectionLabel>Answer</LifeSectionLabel>
          <div className="rounded-2xl border border-primary/25 bg-[linear-gradient(150deg,hsl(38_45%_50%/0.08),transparent)] p-4">
            <div className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.2em] text-primary/75">
              <Sparkles className="h-3 w-3" />
              From your entries
            </div>
            <p className="mt-2 font-sacred text-[0.98rem] leading-relaxed text-foreground/92">
              {result.answer}
            </p>
            <p className="mt-1.5 text-[0.68rem] text-muted-foreground/75">
              Keywords: {result.keywords.join(" · ")}
            </p>
          </div>
        </section>
      )}

      {result && result.citations.length > 0 && (
        <section className="mt-6">
          <LifeSectionLabel>
            Sources · {result.totalMatches} match{result.totalMatches === 1 ? "" : "es"}
          </LifeSectionLabel>
          <div className="space-y-2">
            {result.citations.map((citation) => (
              <Link
                key={citation.entryId}
                to={`/app/journal/entry/${citation.entryId}`}
                className="group block rounded-2xl border border-border/25 bg-background/35 p-3.5 transition-colors hover:border-primary/35"
              >
                <div className="flex items-center justify-between gap-2 text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                  <span>
                    {KIND_LABEL[citation.kind] ?? "Capture"} ·{" "}
                    {new Date(citation.createdAt).toLocaleDateString()}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
                <p className="mt-1.5 font-body text-[0.86rem] leading-relaxed text-foreground/90">
                  {citation.excerpt}
                </p>
              </Link>
            ))}
          </div>
          {result.totalMatches > result.citations.length && (
            <p className="mt-2 text-[0.68rem] text-muted-foreground/70">
              Showing {result.citations.length} of {result.totalMatches} matching entries.
            </p>
          )}
        </section>
      )}
    </LifeShell>
  );
}
