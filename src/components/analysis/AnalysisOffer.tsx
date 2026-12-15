/**
 * AnalysisOffer — "Want an AI read of this?"
 *
 * Shown right after a journal entry or a guide session completes. Accepting
 * runs the existing three-lens analysis (head / heart / gut) via
 * lazyAnalysis.ensureAnalysisFor and renders the compact report inline.
 * Declining hides it permanently for that moment — the offer never nags,
 * never blocks the flow, and the underlying entry/session is already saved
 * either way.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ensureAnalysisFor, type LazySourceType } from "@/lib/lazyAnalysis";
import { getLoopById } from "@/data/loops";

interface SignalRow {
  head_signals?: Record<string, unknown> | null;
  heart_signals?: Record<string, unknown> | null;
  gut_signals?: Record<string, unknown> | null;
  loops_detected?: unknown;
  chitta_vritti?: string | null;
  witness_signals?: Record<string, unknown> | null;
}

function strField(rec: Record<string, unknown> | null | undefined, key: string): string {
  const v = rec?.[key];
  return typeof v === "string" ? v.trim() : "";
}

interface Props {
  sourceType: LazySourceType;
  sourceId: string;
  /** The text to analyze (entry content, or joined guide transcript). */
  text: string;
}

type Phase = "ask" | "running" | "done" | "unavailable" | "hidden";

export function AnalysisOffer({ sourceType, sourceId, text }: Props) {
  const [phase, setPhase] = useState<Phase>("ask");
  const [report, setReport] = useState<SignalRow | null>(null);

  if (phase === "hidden") return null;
  if (!sourceId || text.trim().length < 20) return null;

  const run = async () => {
    setPhase("running");
    try {
      await ensureAnalysisFor({ sourceType, sourceId, text });
      const { data } = await supabase
        .from("consciousness_signals")
        .select("*")
        .eq("source_id", sourceId)
        .limit(1)
        .maybeSingle();
      if (data) {
        setReport(data as SignalRow);
        setPhase("done");
      } else {
        setPhase("unavailable");
      }
    } catch {
      setPhase("unavailable");
    }
  };

  if (phase === "done" && report) {
    const head = strField(report.head_signals, "dominant_thought");
    const heart = strField(report.heart_signals, "dominant_feeling");
    const gut = strField(report.gut_signals, "body_sense");
    const witness = strField(report.witness_signals, "stance");
    const loops = Array.isArray(report.loops_detected)
      ? (report.loops_detected as unknown[]).filter((x): x is string => typeof x === "string")
      : [];
    const rows: Array<{ label: string; value: string }> = [
      ...(head ? [{ label: "Head", value: head }] : []),
      ...(heart ? [{ label: "Heart", value: heart }] : []),
      ...(gut ? [{ label: "Gut", value: gut }] : []),
      ...(witness ? [{ label: "Witness", value: witness }] : []),
    ];
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative rounded-2xl border border-primary/25 bg-primary/[0.06] px-4 py-3 text-left"
      >
        <button
          type="button"
          onClick={() => setPhase("hidden")}
          aria-label="Dismiss analysis"
          className="absolute right-2.5 top-2.5 p-1 rounded-full text-muted-foreground/60 hover:text-foreground transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <p className="text-[0.62rem] uppercase tracking-[0.22em] text-primary/80 font-display flex items-center gap-1.5">
          <Sparkles className="h-3 w-3" /> AI read
          {report.chitta_vritti && (
            <span className="normal-case tracking-normal text-muted-foreground">· {report.chitta_vritti}</span>
          )}
        </p>
        <div className="mt-2 space-y-1.5">
          {rows.map((row) => (
            <p key={row.label} className="text-[0.8rem] font-body leading-relaxed">
              <span className="text-primary/80 font-display text-[0.66rem] uppercase tracking-[0.14em] mr-2">{row.label}</span>
              <span className="text-foreground/90">{row.value}</span>
            </p>
          ))}
          {rows.length === 0 && (
            <p className="text-[0.8rem] text-muted-foreground font-body">The three lenses came back quiet on this one.</p>
          )}
        </div>
        {loops.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {loops.slice(0, 4).map((id) => (
              <span
                key={id}
                className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[0.64rem] font-display text-primary"
              >
                {getLoopById(id)?.name ?? id}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  if (phase === "unavailable") {
    return (
      <p className="text-[0.72rem] text-muted-foreground/70 font-body italic px-1">
        Analysis isn&apos;t available for this one yet.
      </p>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl border border-primary/25 bg-primary/[0.06] px-4 py-3.5 flex items-center gap-3"
    >
      <Sparkles className="h-4 w-4 text-primary shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[0.82rem] font-display font-medium text-foreground">Want an AI read of this?</p>
        <p className="text-[0.68rem] text-muted-foreground font-body">Head, heart and gut — what was really moving underneath.</p>
      </div>
      {phase === "running" ? (
        <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" aria-label="Analyzing" />
      ) : (
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setPhase("hidden")}
            className="rounded-full px-3 py-1.5 text-[0.7rem] font-display text-muted-foreground hover:text-foreground transition-colors"
          >
            Not now
          </button>
          <button
            type="button"
            onClick={() => void run()}
            className="rounded-full bg-primary text-primary-foreground px-3.5 py-1.5 text-[0.7rem] font-display font-semibold hover:opacity-90 transition-opacity"
          >
            Show me
          </button>
        </div>
      )}
    </motion.div>
  );
}
