// JOURNAL V12 — Insights Page
// Longitudinal personal insights with evidence and exploration.

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Zap, Lightbulb, ChevronRight, Sparkles, Eye, MessageCircle, X, Filter } from "lucide-react";
import { format } from "date-fns";
import { useJournalInsights, useTriggerInsightsSynthesis, useUpdateInsightFeedback } from "@/hooks/journal";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { Button } from "@/design-system";
import { ScrollArea } from "@/design-system";

export default function JournalInsights() {
  const navigate = useNavigate();
  const { data: insights = [] } = useJournalInsights();
  const { data: entries = [] } = useJournalEntries(undefined, 200);
  const synthesizeInsights = useTriggerInsightsSynthesis();
  const updateInsight = useUpdateInsightFeedback();

  const entryById = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries]);

  const [filter, setFilter] = useState<"active" | "confirmed" | "dismissed" | "all">("active");
  const filteredInsights = useMemo(() =>
    filter === "all" ? insights : insights.filter((i) => i.status === filter),
    [insights, filter],
  );

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-3xl mx-auto px-4 pb-8">
      <motion.div
        className="flex items-center justify-between px-1 py-4 shrink-0"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Button variant="ghost" size="icon" onClick={() => navigate("/app/journal")} className="rounded-xl">
          <ArrowLeft className="w-5 h-5 rotate-180" />
        </Button>
        <div className="flex-1 text-center">
          <Heading level="h1" className="text-2xl font-bold text-foreground">Insights</Heading>
          <Body size="sm" color="muted" className="font-body">Longitudinal understandings from your journal</Body>
        </div>
        <div className="w-10" />
      </motion.div>

      {/* Filter tabs */}
      <motion.div
        className="flex gap-2 overflow-x-auto pb-2 px-1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {(["active", "confirmed", "dismissed", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-display transition-all ${
              filter === f
                ? "bg-primary/15 text-primary border border-primary/25"
                : "glass-subtle text-muted-foreground/70 hover:text-foreground"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </motion.div>

      <div className="flex-1 overflow-y-auto">
        {filteredInsights.length === 0 ? (
          <motion.div
            className="flex flex-col items-center justify-center h-[50vh] text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Zap className="w-16 h-16 text-muted-foreground/30 mb-4" />
            <Heading level="h3" className="text-foreground">
              {filter === "active" ? "No active insights yet" : filter === "all" ? "No insights yet" : `No ${filter} insights`}
            </Heading>
            <Body size="sm" color="muted" className="font-body mt-1 max-w-xs">
              {filter === "active"
                ? "Insights emerge when patterns repeat across many entries. Keep writing and exploring."
                : "Generate insights from the Insights tab or wait for automatic synthesis."}
            </Body>
            {filter === "active" && (
              <div className="flex gap-2 mt-4">
                <Button onClick={() => navigate("/app/journal")}>
                  <Sparkles className="w-4 h-4 mr-1" /> Write
                </Button>
                <Button variant="outline" onClick={() => navigate("/app/journal/explore")}>
                  <Lightbulb className="w-4 h-4 mr-1" /> Explore
                </Button>
                <Button
                  variant="outline"
                  disabled={entries.length < 5 || synthesizeInsights.isPending}
                  onClick={() => synthesizeInsights.mutate(undefined)}
                >
                  <Sparkles className="w-4 h-4 mr-1" />
                  {synthesizeInsights.isPending ? "Synthesizing…" : "Look across entries"}
                </Button>
              </div>
            )}
          </motion.div>
        ) : (
          <ScrollArea className="h-full p-1">
            <div className="space-y-3">
              {filteredInsights.map((insight) => (
                <motion.div
                  key={insight.id}
                  className="group"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Surface
                    variant={insight.status === "active" ? "glass" : insight.status === "confirmed" ? "subtle" : "subtle"}
                    padding="md"
                    className={`space-y-3 transition-all ${insight.status === "active" ? "border border-amber-300/20 bg-amber-50/10" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <Zap className={`w-4 h-4 ${insight.status === "active" ? "text-amber-400" : insight.status === "confirmed" ? "text-emerald-400" : "text-muted-foreground"}`} />
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${insight.status === "active" ? "bg-amber-300/20 text-amber-300" : insight.status === "confirmed" ? "bg-emerald-300/20 text-emerald-300" : "bg-muted text-muted-foreground"}`}>
                            {insight.status}
                          </span>
                        </div>
                        <Body size="sm" color="foreground" className="font-body leading-relaxed">{insight.statement}</Body>
                        <Body size="xs" color="muted" className="font-body mt-1">{insight.explanation}</Body>

                      {insight.supporting_entry_ids.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {insight.supporting_entry_ids.slice(0, 6).map((entryId) => {
                            const entry = entryById.get(entryId);
                            if (!entry) return null;
                            return (
                              <Link
                                key={entryId}
                                to={`/app/journal/entry/${entryId}`}
                                className="rounded-full bg-muted/40 px-2.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-primary"
                              >
                                {format(new Date(entry.created_at), "MMM d")}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                        <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                          <span>Based on {insight.entry_count} entries</span>
                          {insight.theme_id && <span>· Theme-linked</span>}
                          <span>{format(new Date(insight.created_at), "MMM d, yyyy")}</span>
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        {insight.status === "active" && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="rounded-xl text-[11px] font-display h-7 px-3"
                              onClick={() => navigate(`/app/journal/explore?method=what_did_i_discover`)}
                            >
                              <MessageCircle className="w-3 h-3 mr-1" /> Explore
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="rounded-xl text-[11px] font-display h-7 px-3 text-emerald-400 hover:text-emerald-300"
                              onClick={() => updateInsight.mutate({ id: insight.id, status: "confirmed" })}
                            >
                              <ChevronRight className="w-3 h-3 mr-1" /> Confirm
                            </Button>
                          </>
                        )}
                        {insight.status === "active" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-xl text-[11px] font-display h-7 px-3 text-red-400 hover:text-red-300"
                            onClick={() => updateInsight.mutate({ id: insight.id, status: "dismissed" })}
                          >
                            <X className="w-3 h-3 mr-1" /> Dismiss
                          </Button>
                        )}
                      </div>
                    </div>
                  </Surface>
                </motion.div>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}