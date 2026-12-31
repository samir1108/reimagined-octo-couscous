import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, Check, X, PencilLine, ArrowUpRight, FileText, BookOpen, Sparkles,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import type { Insight } from "@/lib/mirror";
import type { ConfirmationStatus, InsightConfirmation } from "@/lib/mirror/confirmations";

const EASE = [0.16, 1, 0.3, 1] as const;

const KIND_META: Record<string, { label: string; tone: string }> = {
  strength: { label: "Getting stronger", tone: "text-emerald-300 border-emerald-400/25 bg-emerald-400/8" },
  repeating: { label: "Repeating", tone: "text-amber-300 border-amber-400/25 bg-amber-400/8" },
  explore: { label: "Worth exploring", tone: "text-sky-300 border-sky-400/25 bg-sky-400/8" },
  watch: { label: "Worth watching", tone: "text-rose-300 border-rose-400/25 bg-rose-400/8" },
  direction: { label: "Direction", tone: "text-primary border-primary/25 bg-primary/8" },
};

const CERTAINTY_LABEL: Record<Insight["certainty"], string> = {
  observed: "Observed",
  inferred: "Inferred",
  unknown: "Unknown",
};

function fmtDate(at?: string | null): string {
  if (!at) return "";
  try {
    return format(parseISO(at), "d MMM");
  } catch {
    return "";
  }
}

interface Props {
  insight: Insight;
  confirmation?: InsightConfirmation;
  onConfirm: (status: ConfirmationStatus, note?: string) => void;
  onOpenTab: (tab: string) => void;
  onOpenRoute: (route: string) => void;
  featured?: boolean;
}

export default function InsightCard({
  insight,
  confirmation,
  onConfirm,
  onOpenTab,
  onOpenRoute,
  featured,
}: Props) {
  const [open, setOpen] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const [note, setNote] = useState("");

  const meta = KIND_META[insight.kind] || KIND_META.explore;
  const status = confirmation?.status;

  const openNext = () => {
    const step = insight.nextStep;
    if (!step) return;
    if (step.kind === "tab") onOpenTab(step.target);
    else onOpenRoute(step.target);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE }}
      className={`relative overflow-hidden rounded-3xl border p-5 ${
        featured
          ? "border-primary/25 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--primary)/0.13),transparent_60%)] glass-card"
          : "glass-card border-border/40"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className={`rounded-full border px-2.5 py-0.5 text-[9.5px] font-display uppercase tracking-[0.18em] ${meta.tone}`}>
          {meta.label}
        </span>
        <span className="text-[9.5px] font-display uppercase tracking-[0.2em] text-muted-foreground/65">
          {insight.category}
        </span>
        <span className="ml-auto inline-flex items-center gap-1 text-[9.5px] text-muted-foreground/60">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              insight.certainty === "observed"
                ? "bg-emerald-400"
                : insight.certainty === "inferred"
                  ? "bg-amber-400"
                  : "bg-muted-foreground/40"
            }`}
          />
          {CERTAINTY_LABEL[insight.certainty]}
        </span>
      </div>

      <h3 className={`mt-3 font-display font-semibold text-foreground leading-snug ${featured ? "text-[19px]" : "text-[15px]"}`}>
        {insight.statement}
      </h3>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{insight.detail}</p>

      {/* confidence + recurrence */}
      <div className="mt-3.5 flex items-center gap-3">
        <div className="flex-1 h-1 rounded-full bg-muted/40 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary/70 to-primary"
            initial={{ width: 0 }}
            animate={{ width: `${Math.round(insight.confidence * 100)}%` }}
            transition={{ duration: 0.8, ease: EASE }}
          />
        </div>
        <span className="text-[10px] text-muted-foreground/70 tabular-nums">
          confidence {Math.round(insight.confidence * 100)}%
        </span>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {insight.nextStep && (
          <button
            type="button"
            onClick={openNext}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/25 px-3 py-1.5 text-[11px] font-display text-primary hover:bg-primary/15 transition"
          >
            {insight.nextStep.label} <ArrowUpRight className="w-3 h-3" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-border/40 px-3 py-1.5 text-[11px] font-display text-muted-foreground hover:text-foreground hover:border-border transition"
        >
          Why this? <ChevronDown className={`w-3 h-3 transition ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-border/40 space-y-3">
              {insight.previousState && insight.currentState && (
                <p className="text-[11.5px] text-muted-foreground">
                  Previously <span className="text-foreground/80">{insight.previousState}</span> → now{" "}
                  <span className="text-foreground/80">{insight.currentState}</span>
                </p>
              )}

              <div>
                <p className="text-[9.5px] font-display uppercase tracking-[0.2em] text-muted-foreground/70 mb-1.5">
                  Evidence ({insight.evidence.length})
                </p>
                {insight.evidence.length === 0 ? (
                  <p className="text-[11.5px] text-muted-foreground/70">
                    Based on the absence of records, not on a single event.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {insight.evidence.slice(0, 6).map((e) => (
                      <li key={e.id} className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
                        {e.source === "journal" ? (
                          <FileText className="w-3 h-3 text-primary/70 shrink-0" />
                        ) : e.source === "session" ? (
                          <BookOpen className="w-3 h-3 text-primary/70 shrink-0" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-primary/70 shrink-0" />
                        )}
                        <span className="truncate text-foreground/80">{e.label}</span>
                        {e.at && <span className="ml-auto shrink-0 text-[10px] text-muted-foreground/60">{fmtDate(e.at)}</span>}
                      </li>
                    ))}
                  </ul>
                )}
                {insight.recurrence > 1 && (
                  <p className="mt-2 text-[10.5px] text-muted-foreground/60">
                    Seen across {insight.recurrence} observations.
                  </p>
                )}
              </div>

              {/* user correction */}
              <div className="rounded-2xl border border-border/35 bg-background/30 p-3">
                <p className="text-[11px] text-muted-foreground">
                  {insight.certainty === "inferred"
                    ? "This is an inference from your records. Is it true for you?"
                    : "Does this ring true for you?"}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => { onConfirm("confirmed"); setCorrecting(false); }}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] border transition ${
                      status === "confirmed"
                        ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                        : "border-border/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Check className="w-3 h-3" /> Yes, that's me
                  </button>
                  <button
                    type="button"
                    onClick={() => setCorrecting((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] border transition ${
                      status === "corrected"
                        ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                        : "border-border/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <PencilLine className="w-3 h-3" /> Not quite
                  </button>
                  <button
                    type="button"
                    onClick={() => onConfirm("dismissed")}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] border transition ${
                      status === "dismissed"
                        ? "border-rose-400/40 bg-rose-400/10 text-rose-300"
                        : "border-border/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <X className="w-3 h-3" /> Dismiss
                  </button>
                </div>
                {correcting && (
                  <div className="mt-2.5 space-y-2">
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      placeholder="How would you put it instead?"
                      className="w-full rounded-xl border border-border/40 bg-background/60 px-3 py-2 text-[12px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/40"
                    />
                    <button
                      type="button"
                      onClick={() => { onConfirm("corrected", note.trim() || undefined); setCorrecting(false); }}
                      className="rounded-full bg-primary/15 border border-primary/30 px-3 py-1 text-[11px] font-display text-primary hover:bg-primary/20 transition"
                    >
                      Save correction
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
