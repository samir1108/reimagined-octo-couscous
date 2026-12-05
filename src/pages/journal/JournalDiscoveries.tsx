// JOURNAL V12 — Discoveries Page
// Observations + Insights + Integration notes from exploration sessions.

import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles, Lightbulb, BookOpen, ChevronRight, Zap, MessageCircle, Eye, Heart, Brain } from "lucide-react";
import { format } from "date-fns";
import { useJournalObservations } from "@/hooks/journal";
import { useJournalInsights, useUpdateInsightFeedback } from "@/hooks/journal";
import { useJournalExplorations } from "@/hooks/journal";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { Button } from "@/design-system";
import { ScrollArea } from "@/design-system";

export default function JournalDiscoveries() {
  const navigate = useNavigate();
  const { data: observations = [] } = useJournalObservations();
  const { data: insights = [] } = useJournalInsights();
  const { data: explorations = [] } = useJournalExplorations();
  const updateInsight = useUpdateInsightFeedback();

  const activeInsights = useMemo(() => insights.filter((i) => i.status === "active"), [insights]);
  const completedExplorations = useMemo(() => explorations.filter((e) => e.status === "complete" && e.summary), [explorations]);

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-4xl mx-auto px-4 pb-8">
      <motion.div
        className="flex items-center justify-between px-1 py-4 shrink-0"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Button variant="ghost" size="icon" onClick={() => navigate("/app/journal")} className="rounded-xl">
          <ArrowLeft className="w-5 h-5 rotate-180" />
        </Button>
        <div className="flex-1 text-center">
          <Heading level="h1" className="text-2xl font-bold text-foreground">Discoveries</Heading>
          <Body size="sm" color="muted" className="font-body">What you've noticed, understood, and integrated</Body>
        </div>
        <div className="w-10" />
      </motion.div>

      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Active Insights */}
        {activeInsights.length > 0 && (
          <motion.section
            className="space-y-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <Eyebrow color="primary">Active Insights</Eyebrow>
                <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">Longitudinal understandings</Heading>
              </div>
            </div>
            <div className="space-y-3">
              {activeInsights.map((insight) => (
                <Surface key={insight.id} variant="glass" padding="md" className="space-y-3 border border-amber-300/20 bg-amber-50/10">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <Zap className="w-4 h-4 text-amber-400 mb-1" />
                      <Body size="sm" color="foreground" className="font-body italic leading-relaxed">{insight.statement}</Body>
                      <Body size="xs" color="muted" className="font-body mt-1">{insight.explanation}</Body>
                      <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground">
                        <span>Based on {insight.entry_count} entries</span>
                        {insight.theme_id && <span>· Theme-linked</span>}
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button variant="ghost" size="sm" className="rounded-xl text-[11px] font-display h-7 px-3"
                        onClick={() => navigate(`/app/journal/explore?method=what_did_i_discover`)}>
                        <MessageCircle className="w-3 h-3 mr-1" /> Explore
                      </Button>
                      <Button variant="ghost" size="sm" className="rounded-xl text-[11px] font-display h-7 px-3 text-red-400 hover:text-red-300"
                        onClick={() => updateInsight.mutate({ id: insight.id, status: "dismissed" })}>
                        <Eye className="w-3 h-3 mr-1" /> Dismiss
                      </Button>
                    </div>
                  </div>
                </Surface>
              ))}
            </div>
          </motion.section>
        )}

        {/* Observations */}
        {observations.length > 0 && (
          <motion.section
            className="space-y-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <Eyebrow color="primary">Your Observations</Eyebrow>
                <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">What you noticed in practice</Heading>
              </div>
            </div>
            <div className="space-y-2">
              {observations.slice(0, 10).map((obs) => (
                <Surface key={obs.id} variant="glass" padding="md" className="flex items-start justify-between gap-3 group hover:border-primary/20 transition-all">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-4 h-4 text-sky-300" />
                      <Body size="sm" color="foreground" className="font-body">{obs.text}</Body>
                    </div>
                    <Body size="xs" color="muted" className="font-body">
                      {format(new Date(obs.created_at), "MMM d, yyyy")}
                      {obs.method_id && <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">{obs.method_id}</span>}
                    </Body>
                  </div>
                </Surface>
              ))}
              {observations.length > 10 && (
                <Button variant="ghost" size="sm" className="rounded-xl text-[11px] font-display h-7 px-3 w-full" onClick={() => navigate("/app/journal/discoveries?view=all")}>
                  View all {observations.length} observations
                </Button>
              )}
            </div>
          </motion.section>
        )}

        {/* Completed Explorations */}
        {completedExplorations.length > 0 && (
          <motion.section
            className="space-y-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <Eyebrow color="primary">Completed Explorations</Eyebrow>
                <Heading level="h2" className="text-lg font-semibold text-foreground mt-1">Integration summaries</Heading>
              </div>
            </div>
            <div className="space-y-2">
              {completedExplorations.slice(0, 5).map((exp) => (
                <Surface key={exp.id} variant="glass" padding="md" className="space-y-2 group hover:border-primary/20 transition-all">
                  <div className="flex items-center justify-between">
                    <Heading level="h4" className="text-sm font-medium text-foreground group-hover:text-primary">{exp.title}</Heading>
                    <span className="text-[10px] text-muted-foreground">{format(new Date(exp.created_at), "MMM d, yyyy")}</span>
                  </div>
                  {exp.summary && <Body size="sm" color="muted" className="font-body italic">{exp.summary}</Body>}
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span>{exp.method_family}</span>
                    {exp.entry_id && <span>· From entry</span>}
                  </div>
                </Surface>
              ))}
            </div>
          </motion.section>
        )}

        {/* Empty State */}
        {activeInsights.length === 0 && observations.length === 0 && completedExplorations.length === 0 && (
          <motion.div
            className="flex flex-col items-center justify-center h-[50vh] text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Sparkles className="w-16 h-16 text-muted-foreground/30 mb-4" />
            <Heading level="h3" className="text-foreground">No discoveries yet</Heading>
            <Body size="sm" color="muted" className="font-body mt-1 max-w-xs">
              Write, explore, and observe. Discoveries emerge from engaging with your inner world.
            </Body>
            <div className="flex gap-2 mt-4">
              <Button onClick={() => navigate("/app/journal")}>
                <BookOpen className="w-4 h-4 mr-1" /> Write
              </Button>
              <Button variant="outline" onClick={() => navigate("/app/journal/explore")}>
                <Lightbulb className="w-4 h-4 mr-1" /> Explore
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}