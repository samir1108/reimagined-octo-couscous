// ============================================================
// LIFE V1 — My Diary
// Every capture, newest first. The original text is always kept
// verbatim; the entry detail shows the intelligence alongside it.
// ============================================================

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Mic, PenLine, Search } from "lucide-react";
import { Body } from "@/design-system";
import { Link, useSearchParams } from "react-router-dom";
import { useLifeEntries } from "@/hooks/useLife";
import { LIFE_CAPTURE_KINDS, normalizeLabel, type LifeCaptureKind } from "@/lib/life/types";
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

export default function LifeDiary() {
  const [searchParams] = useSearchParams();
  const urlKind = searchParams.get("kind");
  const initialKind: LifeCaptureKind | "all" =
    urlKind && LIFE_CAPTURE_KINDS.some((option) => option.id === urlKind) ? (urlKind as LifeCaptureKind) : "all";
  const [kind, setKind] = useState<LifeCaptureKind | "all">(initialKind);
  const [query, setQuery] = useState("");
  const { data: entries = [], isLoading } = useLifeEntries(120, kind === "all" ? undefined : kind);

  const filtered = useMemo(() => {
    const q = normalizeLabel(query);
    if (!q) return entries;
    return entries.filter((entry) => normalizeLabel(`${entry.title ?? ""} ${entry.content}`).includes(q));
  }, [entries, query]);

  return (
    <LifeShell title="My Diary" eyebrow="Your living record">
      <div className="mb-4 flex items-center gap-2 rounded-2xl border border-border/25 bg-background/40 px-3.5 py-2.5">
        <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your life…"
          className="w-full bg-transparent font-body text-[0.84rem] text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
        />
      </div>

      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[{ id: "all" as const, label: "All" }, ...LIFE_CAPTURE_KINDS.slice(0, 8)].map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setKind(option.id as LifeCaptureKind | "all")}
            aria-pressed={kind === option.id}
            className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.68rem] transition-colors ${
              kind === option.id
                ? "border-primary/40 bg-primary/12 text-primary"
                : "border-border/25 text-muted-foreground/75 hover:border-primary/30 hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LifeSectionLabel>Reading your record…</LifeSectionLabel>
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center">
          <p className="font-sacred text-[0.95rem] italic text-muted-foreground/80">
            {entries.length === 0 ? "Nothing captured yet." : "Nothing matches that search."}
          </p>
          {entries.length === 0 && (
            <Link
              to="/app/journal/capture"
              className="mt-3 inline-flex items-center gap-1.5 text-[0.76rem] text-primary transition-colors hover:text-primary/80"
            >
              <PenLine className="h-3.5 w-3.5" />
              Write your first capture
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: Math.min(i * 0.02, 0.2) }}
            >
              <Link
                to={`/app/journal/entry/${entry.id}`}
                className="group block rounded-2xl border border-border/25 bg-background/35 p-4 transition-colors hover:border-primary/35"
              >
                <div className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                  <span className="text-primary/75">{KIND_LABEL[entry.entry_kind] ?? "Capture"}</span>
                  <span>
                    {new Date(entry.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  {entry.entry_kind === "voice" && <Mic className="h-3 w-3" />}
                  {entry.analysis_status !== "complete" && (
                    <span className="ml-auto text-muted-foreground/60">unread</span>
                  )}
                </div>
                {entry.title && (
                  <p className="mt-1.5 font-display text-[0.98rem] font-medium text-foreground">{entry.title}</p>
                )}
                <Body size="sm" color="muted" className="mt-1 line-clamp-2 font-body leading-relaxed">
                  {entry.content}
                </Body>
                <span className="mt-2 inline-flex items-center gap-1 text-[0.68rem] text-primary/80 opacity-0 transition-opacity group-hover:opacity-100">
                  Open
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </LifeShell>
  );
}