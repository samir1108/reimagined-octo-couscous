// ============================================================
// LIFE V1 — Life Timeline
// Your captures ordered in time, grouped by chapter. Reads as a
// life story rather than a list of rows.
// ============================================================

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { BookOpen, Sparkles } from "lucide-react";
import { Body } from "@/design-system";
import { useLifeEntries } from "@/hooks/useLife";
import { LifeSectionLabel, LifeShell } from "@/components/life/LifeShell";

const ease = [0.16, 1, 0.3, 1] as const;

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

function chapterKey(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

export default function LifeTimeline() {
  const { data: entries = [], isLoading } = useLifeEntries(200);

  const chapters = useMemo(() => {
    const groups = new Map<string, typeof entries>();
    for (const entry of entries) {
      const key = chapterKey(entry.created_at);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(entry);
    }
    return [...groups.entries()];
  }, [entries]);

  return (
    <LifeShell title="Life Timeline" eyebrow="Read as one continuous story">
      {isLoading ? (
        <LifeSectionLabel>Reading your timeline…</LifeSectionLabel>
      ) : chapters.length === 0 ? (
        <div className="py-14 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-muted-foreground/30" />
          <p className="mt-3 font-sacred text-[0.95rem] italic leading-relaxed text-muted-foreground/80">
            Your timeline starts the moment you write.
          </p>
          <Link
            to="/app/journal/capture"
            className="mt-4 inline-flex items-center gap-1.5 text-[0.78rem] text-primary transition-colors hover:text-primary/80"
          >
            Capture something
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {chapters.map(([chapter, items], chapterIndex) => (
            <motion.section
              key={chapter}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(chapterIndex * 0.05, 0.3), ease }}
            >
              <div className="mb-3 flex items-center gap-3">
                <h2 className="font-display text-[1.05rem] font-semibold tracking-tight text-foreground">{chapter}</h2>
                <span className="h-px flex-1 bg-[linear-gradient(90deg,hsl(var(--border)/0.5),transparent)]" />
                <span className="text-[0.66rem] text-muted-foreground/65">
                  {items.length} {items.length === 1 ? "capture" : "captures"}
                </span>
              </div>

              <div className="relative pl-5">
                <span aria-hidden className="absolute left-[5px] top-1 bottom-1 w-px bg-[linear-gradient(180deg,hsl(var(--primary)/0.35),transparent)]" />
                {items.map((entry) => (
                  <div key={entry.id} className="relative mb-2.5">
                    <span
                      aria-hidden
                      className="absolute left-[-17px] top-[13px] h-1.5 w-1.5 rounded-full bg-primary/60 ring-2 ring-[hsl(var(--background))]"
                    />
                    <Link
                      to={`/app/journal/entry/${entry.id}`}
                      className="group block rounded-2xl border border-border/22 bg-background/35 p-3.5 transition-colors hover:border-primary/35"
                    >
                      <div className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                        <span className="text-primary/75">{KIND_LABEL[entry.entry_kind] ?? "Capture"}</span>
                        <span>
                          {new Date(entry.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                        </span>
                        {entry.analysis_status === "complete" && (
                          <Sparkles className="ml-auto h-3 w-3 text-primary/40" />
                        )}
                      </div>
                      {entry.title && (
                        <p className="mt-1 font-display text-[0.92rem] font-medium text-foreground">{entry.title}</p>
                      )}
                      <Body size="sm" color="muted" className="mt-0.5 line-clamp-2 font-body leading-relaxed">
                        {entry.content}
                      </Body>
                    </Link>
                  </div>
                ))}
              </div>
            </motion.section>
          ))}
        </div>
      )}
    </LifeShell>
  );
}