// ============================================================
// LIFE V1 — Discoveries
// Every discovery is evidence-backed and tentative. The user can
// explore it, say "not quite", save it, dismiss it, or add context.
// "Why am I seeing this?" always resolves to real entries.
// ============================================================

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, MessageCircle, Sparkles, X } from "lucide-react";
import { Body, Button } from "@/design-system";
import { Link } from "react-router-dom";
import {
  useLifeEntries,
  useLifeDiscoveries,
  useReviewDiscovery,
} from "@/hooks/useLife";
import { recommendSession } from "@/lib/life/sessionBridge";
import { LIFE_ANALYSTS, type LifeAnalyst } from "@/lib/life/types";
import { LifeSectionLabel, LifeShell, confidenceWord } from "@/components/life/LifeShell";
import type { LifeDiscoveryRow } from "@/lib/life/discoveryService";

const ease = [0.16, 1, 0.3, 1] as const;
const ANALYST_LABEL = new Map<LifeAnalyst, string>(LIFE_ANALYSTS.map((a) => [a.id, a.label]));

type Filter = "active" | "confirmed" | "dismissed" | "all";

export default function LifeDiscoveries() {
  const [filter, setFilter] = useState<Filter>("active");
  const { data: discoveries = [] } = useLifeDiscoveries(filter === "all" ? "active" : filter);
  const { data: entries = [] } = useLifeEntries(200);
  const review = useReviewDiscovery();

  const entryById = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries]);

  const visible = useMemo(() => {
    const list = filter === "all" ? discoveries : discoveries.filter((d) => d.status === filter);
    return [...list].sort((a, b) => b.confidence - a.confidence);
  }, [discoveries, filter]);

  return (
    <LifeShell title="Discoveries" eyebrow="What your life keeps showing">
      <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {(["active", "confirmed", "dismissed", "all"] as Filter[]).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            aria-pressed={filter === option}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-[0.7rem] capitalize transition-colors ${
              filter === option
                ? "border-primary/40 bg-primary/12 text-primary"
                : "border-border/25 text-muted-foreground/75 hover:border-primary/30 hover:text-foreground"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="py-12 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-muted-foreground/30" />
          <p className="mt-3 font-sacred text-[0.95rem] italic leading-relaxed text-muted-foreground/80">
            {filter === "active"
              ? "No discoveries yet."
              : `No ${filter} discoveries.`}
          </p>
          <Body size="sm" color="muted" className="mx-auto mt-2 max-w-sm font-body leading-relaxed">
            {filter === "active"
              ? "A discovery needs the same theme to appear in at least two of your entries. Keep writing — LIFE never guesses from one entry."
              : "Confirm or dismiss a discovery and it will appear here."}
          </Body>
          <Link
            to="/app/journal/capture"
            className="mt-4 inline-flex items-center gap-1.5 text-[0.78rem] text-primary transition-colors hover:text-primary/80"
          >
            Capture something
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((discovery, i) => (
            <DiscoveryCard
              key={discovery.id}
              discovery={discovery}
              index={i}
              entryById={entryById}
              onReview={(action, context) => review.mutate({ id: discovery.id, action, context })}
              isPending={review.isPending}
            />
          ))}
        </div>
      )}

      <p className="mt-8 text-center text-[0.66rem] leading-relaxed text-muted-foreground/60">
        Discoveries are suggestions built from your own entries. They are never a diagnosis, and they are
        never confirmed without you.
      </p>
    </LifeShell>
  );
}

function DiscoveryCard({
  discovery,
  index,
  entryById,
  onReview,
  isPending,
}: {
  discovery: LifeDiscoveryRow;
  index: number;
  entryById: Map<string, { id: string; title: string | null; content: string; created_at: string }>;
  onReview: (action: "confirm" | "not_quite" | "dismiss", context?: string) => void;
  isPending: boolean;
}) {
  const [showEvidence, setShowEvidence] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [context, setContext] = useState("");

  const session = recommendSession({
    analyst: discovery.analyst,
    text: `${discovery.statement} ${discovery.explanation ?? ""}`,
    entryId: discovery.supporting_entry_ids[0] ?? null,
    confidence: discovery.confidence,
  });

  const supporting = discovery.supporting_entry_ids
    .map((id) => entryById.get(id))
    .filter((entry): entry is { id: string; title: string | null; content: string; created_at: string } => !!entry);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.24), ease }}
      className={`rounded-2xl border p-4 ${
        discovery.status === "confirmed"
          ? "border-emerald-300/25 bg-[linear-gradient(150deg,hsl(152_40%_45%/0.08),transparent)]"
          : discovery.status === "dismissed"
            ? "border-border/20 bg-background/25 opacity-70"
            : "border-amber-300/20 bg-[linear-gradient(150deg,hsl(38_45%_50%/0.08),transparent)]"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2 text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground/70">
        <span className="text-primary/80">{ANALYST_LABEL.get(discovery.analyst) ?? "Pattern"}</span>
        <span>·</span>
        <span>{confidenceWord(discovery.confidence)}</span>
        {discovery.user_state === "not_quite" && (
          <span className="text-amber-300/80">· marked not quite</span>
        )}
      </div>

      <p className="mt-2 font-sacred text-[1.02rem] leading-[1.6] text-foreground/92">{discovery.statement}</p>

      {discovery.explanation && (
        <Body size="sm" color="muted" className="mt-2 font-body leading-relaxed">
          {discovery.explanation}
        </Body>
      )}

      <button
        type="button"
        onClick={() => setShowEvidence((v) => !v)}
        className="mt-2.5 text-[0.68rem] text-primary/80 transition-colors hover:text-primary"
      >
        {showEvidence ? "Hide" : "Why am I seeing this?"} ({discovery.supporting_entry_ids.length} entries)
      </button>

      <AnimatePresence>
        {showEvidence && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 space-y-1.5 border-t border-border/20 pt-2.5">
              {supporting.length === 0 ? (
                <Body size="sm" color="muted" className="font-body">
                  The referenced entries are no longer available.
                </Body>
              ) : (
                supporting.map((entry) => (
                  <Link
                    key={entry.id}
                    to={`/app/journal/entry/${entry.id}`}
                    className="block rounded-xl border border-border/20 bg-background/30 p-2.5 transition-colors hover:border-primary/30"
                  >
                    <span className="text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground/70">
                      {new Date(entry.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </span>
                    <Body size="sm" color="muted" className="mt-0.5 line-clamp-2 font-body leading-relaxed">
                      {entry.title ? `${entry.title}: ` : ""}
                      {entry.content}
                    </Body>
                  </Link>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Context editor */}
      <AnimatePresence>
        {contextOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 border-t border-border/20 pt-2.5">
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="What would you change or add about this?"
                className="min-h-[64px] w-full resize-none rounded-xl border border-border/25 bg-background/40 px-3 py-2 font-body text-[0.8rem] leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:border-primary/40 focus:outline-none"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {discovery.status !== "dismissed" && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <Button
            asChild
            size="sm"
            className="h-8 rounded-xl px-3 font-display text-[0.7rem]"
          >
            <Link to={session.path}>
              <MessageCircle className="mr-1 h-3 w-3" />
              {session.title}
            </Link>
          </Button>
          {discovery.user_state !== "confirmed" && (
            <Button
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={() => onReview("confirm")}
              className="h-8 rounded-xl px-2.5 text-[0.7rem] text-emerald-300"
            >
              <Check className="mr-1 h-3 w-3" />
              Yes
            </Button>
          )}
          {discovery.user_state !== "not_quite" && (
            <Button
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={() => setContextOpen((v) => !v)}
              className="h-8 rounded-xl px-2.5 text-[0.7rem] text-amber-300"
            >
              Not quite
            </Button>
          )}
          {contextOpen && (
            <Button
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={() => {
                onReview("not_quite", context);
                setContextOpen(false);
                setContext("");
              }}
              className="h-8 rounded-xl px-2.5 text-[0.7rem] text-amber-300"
            >
              Save your version
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            disabled={isPending}
            onClick={() => onReview("dismiss")}
            className="ml-auto h-8 rounded-xl px-2.5 text-[0.7rem] text-muted-foreground hover:text-destructive"
          >
            <X className="mr-1 h-3 w-3" />
            Dismiss
          </Button>
        </div>
      )}

      {discovery.user_context && (
        <p className="mt-2 rounded-xl border border-amber-300/15 bg-amber-300/5 p-2.5 text-[0.76rem] leading-relaxed text-foreground/85">
          <span className="text-[0.62rem] uppercase tracking-[0.16em] text-amber-300/80">In your words: </span>
          {discovery.user_context}
        </p>
      )}
    </motion.div>
  );
}