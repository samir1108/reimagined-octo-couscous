// JOURNAL V12 — Thought Patterns Page
// Overview of cognitive patterns with exploration entry points.

import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Brain, ChevronRight, Search, Sparkles, Eye, Lightbulb, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { useAllJournalThoughts } from "@/hooks/journal";
import { methodForThoughtKind } from "@/lib/journal/explorationLinks";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { Button } from "@/design-system";
import { ScrollArea } from "@/design-system";
import { extractThoughtPatterns, THOUGHT_KIND_LABEL } from "@/data/journal/thoughtLexicon";

const THOUGHT_KINDS = [
  { key: "comparison", label: "Comparison", icon: "⚖️", color: "text-sky-300" },
  { key: "expectation", label: "Expectations", icon: "📋", color: "text-violet-300" },
  { key: "self_talk", label: "Self-Talk", icon: "💭", color: "text-rose-300" },
  { key: "assumption", label: "Assumptions", icon: "🔍", color: "text-amber-300" },
  { key: "internal_conflict", label: "Internal Conflict", icon: "⚔️", color: "text-red-300" },
  { key: "recurring_question", label: "Recurring Questions", icon: "❓", color: "text-indigo-300" },
  { key: "repeated", label: "Repeated Thinking", icon: "🔄", color: "text-emerald-300" },
  { key: "narrative", label: "Mental Narratives", icon: "📖", color: "text-blue-300" },
] as const;

export default function JournalThoughtPatterns() {
  const navigate = useNavigate();
  const { data: entries = [] } = useJournalEntries(undefined, 200);
  const { data: thoughts = [] } = useAllJournalThoughts();

  const kindStats = useMemo(() => {
    const stats: Record<string, { count: number; entries: Set<string> }> = {};
    for (const t of thoughts) {
      if (!stats[t.kind]) stats[t.kind] = { count: 0, entries: new Set() };
      stats[t.kind].count++;
      stats[t.kind].entries.add(t.entry_id);
    }
    return Object.entries(stats).map(([kind, data]) => ({ kind, ...data, entryCount: data.entries.size }));
  }, [thoughts]);

  const deterministicThoughts = useMemo(() => {
    const allText = entries.slice(0, 50).map((e) => e.content).join(" ");
    return extractThoughtPatterns(allText, 8);
  }, [entries]);

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-4xl mx-auto px-4 pb-8">
      <motion.div
        className="flex items-center justify-between px-1 py-4 shrink-0"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Button variant="ghost" size="icon" onClick={() => navigate("/app/journal")} className="rounded-xl">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 text-center">
          <Heading level="h1" className="text-2xl font-bold text-foreground">Thought Patterns</Heading>
          <Body size="sm" color="muted" className="font-body">The mind's recurring shapes and stories</Body>
        </div>
        <div className="w-10" />
      </motion.div>

      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Kind Overview */}
        <motion.section
          className="space-y-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <Eyebrow color="primary">Pattern Types</Eyebrow>
              <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">Categories of thinking detected</Heading>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {THOUGHT_KINDS.map((k) => {
              const stat = kindStats.find((s) => s.kind === k.key);
              return (
                <Link
                  key={k.key}
                  to={`/app/journal/thoughts?kind=${k.key}`}
                  className="group p-4 rounded-2xl glass-card border border-border/20 hover:border-primary/20 transition-all"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-2xl ${k.color}`}>
                    {k.icon}
                  </div>
                  <Heading level="h4" className="text-sm font-semibold text-foreground group-hover:text-primary">{k.label}</Heading>
                  <Body size="xs" color="muted" className="font-body mt-1">{stat?.count || 0} detections · {stat?.entryCount || 0} entries</Body>
                </Link>
              );
            })}
          </div>
        </motion.section>

        {/* Detailed Thoughts */}
        <motion.section
          className="space-y-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <Eyebrow color="primary">Detected Patterns</Eyebrow>
              <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">Specific thoughts from your entries</Heading>
            </div>
          </div>
          {thoughts.length === 0 ? (
            <Surface variant="glass" padding="lg" className="text-center">
              <Brain className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <Heading level="h3" className="text-foreground">No thought patterns analyzed yet</Heading>
              <Body size="sm" color="muted" className="font-body mt-1">Open an entry to trigger analysis, or write more.</Body>
            </Surface>
          ) : (
            <div className="space-y-2">
              {thoughts.slice(0, 10).map((t) => (
                <Surface key={t.id} variant="glass" padding="md" className="space-y-2 group hover:border-primary/20 transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 capitalize">{t.kind.replace("_", " ")}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">{Math.round((t.confidence || 0) * 100)}% confidence</span>
                      </div>
                      <Body size="sm" color="foreground" className="font-body">{t.text}</Body>
                      <Body size="xs" color="muted" className="font-body italic mt-1">"{t.evidence}"</Body>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-xl text-[11px] font-display h-7 px-3 shrink-0"
                      onClick={() => navigate(`/app/journal/explore?method=${encodeURIComponent(methodForThoughtKind(t.kind))}`)}
                    >
                      <Lightbulb className="w-3 h-3 mr-1" /> Inquire
                    </Button>
                  </div>
                </Surface>
              ))}
            </div>
          )}
        </motion.section>

        {/* From recent writing - deterministic */}
        {deterministicThoughts.length > 0 && (
          <motion.section
            className="space-y-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <Eyebrow color="primary">From Your Recent Writing</Eyebrow>
                <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">Automatically detected patterns</Heading>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {deterministicThoughts.map((t) => (
                <Button
                  key={t.kind}
                  variant="outline"
                  size="sm"
                  className="rounded-xl text-[11px] font-display h-7 px-3"
                  onClick={() => navigate(`/app/journal/explore?method=${encodeURIComponent(methodForThoughtKind(t.kind))}`)}
                >
                  <Sparkles className="w-3 h-3 mr-1" />
                  {THOUGHT_KIND_LABEL[t.kind] || t.kind}
                </Button>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}