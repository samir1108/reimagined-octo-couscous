// JOURNAL V12 — Emotional Landscape Page
// Overview of emotional patterns across entries with interactive exploration.

import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Heart, ChevronRight, Search, Sparkles, Eye, Brain } from "lucide-react";
import { format } from "date-fns";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { useAllJournalEmotionalSignals } from "@/hooks/journal";
import { methodForEmotion } from "@/lib/journal/explorationLinks";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { Button } from "@/design-system";
import { ScrollArea } from "@/design-system";
import { extractEmotionSignals } from "@/data/journal/emotionLexicon";

const EMOTION_FAMILIES = [
  { key: "fear", label: "Fear & Anxiety", color: "text-sky-300", icon: "😰" },
  { key: "sadness", label: "Sadness & Grief", color: "text-blue-300", icon: "😔" },
  { key: "anger", label: "Anger & Frustration", color: "text-red-300", icon: "😤" },
  { key: "joy", label: "Joy & Gratitude", color: "text-amber-300", icon: "😊" },
  { key: "calm", label: "Peace & Contentment", color: "text-emerald-300", icon: "😌" },
  { key: "confusion", label: "Confusion & Uncertainty", color: "text-violet-300", icon: "🤔" },
  { key: "mixed", label: "Complex & Mixed", color: "text-rose-300", icon: "🌀" },
] as const;

export default function JournalEmotionalLandscape() {
  const navigate = useNavigate();
  const { data: entries = [] } = useJournalEntries(undefined, 200);
  const { data: signals = [] } = useAllJournalEmotionalSignals();

  // Aggregate emotions across all entries
  const emotionCounts = useMemo(() => {
    const counts: Record<string, { count: number; family: string; entries: Set<string>; evidence: string[] }> = {};
    for (const s of signals) {
      if (!counts[s.emotion]) counts[s.emotion] = { count: 0, family: s.family || "mixed", entries: new Set(), evidence: [] };
      counts[s.emotion].count++;
      counts[s.emotion].entries.add(s.entry_id);
      if (s.evidence) counts[s.emotion].evidence.push(s.evidence);
    }
    return Object.entries(counts)
      .map(([emotion, data]) => ({ emotion, ...data, entryCount: data.entries.size }))
      .sort((a, b) => b.count - a.count);
  }, [signals]);

  // Also run deterministic extraction on recent entries for completeness
  const deterministicSignals = useMemo(() => {
    const allText = entries.slice(0, 50).map((e) => e.content).join(" ");
    return extractEmotionSignals(allText, 10);
  }, [entries]);

  const familyStats = useMemo(() => {
    const stats: Record<string, { count: number; entries: Set<string> }> = {};
    for (const s of signals) {
      const fam = s.family || "mixed";
      if (!stats[fam]) stats[fam] = { count: 0, entries: new Set() };
      stats[fam].count++;
      stats[fam].entries.add(s.entry_id);
    }
    return Object.entries(stats).map(([family, data]) => ({ family, ...data, entryCount: data.entries.size }));
  }, [signals]);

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
          <Heading level="h1" className="text-2xl font-bold text-foreground">Emotional Landscape</Heading>
          <Body size="sm" color="muted" className="font-body">The feelings that have visited your journal</Body>
        </div>
        <div className="w-10" />
      </motion.div>

      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Family Overview */}
        <motion.section
          className="space-y-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <Eyebrow color="primary">Emotional Families</Eyebrow>
              <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">Patterns across your writing</Heading>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {EMOTION_FAMILIES.map((fam) => {
              const stat = familyStats.find((s) => s.family === fam.key);
              return (
                <Link
                  key={fam.key}
                  to={`/app/journal/emotions?family=${fam.key}`}
                  className="group p-4 rounded-2xl glass-card border border-border/20 hover:border-primary/20 transition-all"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-2xl ${fam.color}`}>
                    {fam.icon}
                  </div>
                  <Heading level="h4" className="text-sm font-semibold text-foreground group-hover:text-primary">{fam.label}</Heading>
                  <Body size="xs" color="muted" className="font-body mt-1">{stat?.count || 0} signals · {stat?.entryCount || 0} entries</Body>
                </Link>
              );
            })}
          </div>
        </motion.section>

        {/* Top Emotions */}
        <motion.section
          className="space-y-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <Eyebrow color="primary">Most Frequent Emotions</Eyebrow>
              <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">What keeps appearing</Heading>
            </div>
          </div>
          <div className="space-y-2">
            {emotionCounts.slice(0, 8).map((emo, i) => (
              <Surface key={emo.emotion} variant="glass" padding="md" className="flex items-center gap-4 group hover:border-primary/20 transition-all">
                <span className="w-8 h-8 rounded-full flex items-center justify-center text-lg shrink-0 bg-primary/10 text-primary">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <Heading level="h4" className="text-sm font-medium text-foreground group-hover:text-primary">{emo.emotion}</Heading>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize">{emo.family}</span>
                    <Body size="xs" color="muted" className="font-body">{emo.count} occurrences · {emo.entryCount} entries</Body>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-xl text-[11px] font-display h-7 px-3"
                  onClick={() => navigate(`/app/journal/explore?method=${encodeURIComponent(methodForEmotion(emo.emotion))}`)}
                >
                  <Eye className="w-3 h-3 mr-1" /> Explore
                </Button>
              </Surface>
            ))}
            {emotionCounts.length === 0 && (
              <Surface variant="glass" padding="lg" className="text-center">
                <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <Heading level="h3" className="text-foreground">No emotional signals yet</Heading>
                <Body size="sm" color="muted" className="font-body mt-1">Write more entries to see your emotional landscape emerge.</Body>
              </Surface>
            )}
          </div>
        </motion.section>

        {/* Deterministic extraction from recent writing */}
        {deterministicSignals.length > 0 && (
          <motion.section
            className="space-y-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <Eyebrow color="primary">From Your Recent Writing</Eyebrow>
                <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">Automatically detected signals</Heading>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {deterministicSignals.map((s) => (
                <Button
                  key={s.emotion}
                  variant="outline"
                  size="sm"
                  className="rounded-xl text-[11px] font-display h-7 px-3"
                  onClick={() => navigate(`/app/journal/explore?method=${encodeURIComponent(methodForEmotion(s.emotion))}`)}
                >
                  <Sparkles className="w-3 h-3 mr-1" />
                  {s.emotion} ({s.family})
                </Button>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}