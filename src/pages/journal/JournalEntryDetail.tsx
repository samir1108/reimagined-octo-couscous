// JOURNAL V12 — Entry Detail Page
// Displays the original entry + intelligent exploration interface.

import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, BookOpen, Brain, Heart, Lightbulb, Zap, MessageCircle,
  ChevronRight, Loader2, Sparkles, Eye, Compass, Layers, AlertTriangle, LifeBuoy, RotateCcw,
} from "lucide-react";
import { format } from "date-fns";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { useJournalAnalysis, useJournalSegments, useJournalEmotionalSignals, useJournalThoughts, useJournalThemes, useJournalConnections, useTriggerJournalAnalysis, useJournalInsights, useJournalObservations, useUpdateEmotionalSignalFeedback, useUpdateThoughtFeedback, useAddObservation } from "@/hooks/journal";
import { methodForEmotion, methodForSegment, methodForThoughtKind } from "@/lib/journal/explorationLinks";
import { recommendSession } from "@/lib/life/sessionBridge";
import { findResonances } from "@/lib/life/memoryService";
import type { LifeEntryRow } from "@/lib/life/captureService";

/** Minimal shape LifeMemoryService needs; tolerant of unmigrated columns. */
type LifeEntryRowLike = Omit<LifeEntryRow, "entry_kind" | "analysis_status" | "source_channel" | "duration_ms" | "mood"> & {
  entry_kind: LifeCaptureKind;
  analysis_status: string;
  mood: string | null;
  source_channel: string | null;
  duration_ms: number | null;
};
import { LIFE_NODE_TYPES, LIFE_ANALYSTS, type LifeAnalyst, type LifeCaptureKind } from "@/lib/life/types";
import { confidenceWord } from "@/components/life/LifeShell";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { Button, Textarea } from "@/design-system";
import { useCreditGate } from "@/hooks/useCreditGate";
import { buildCrisisMessage } from "@/supabase/_shared/crisis";
import { useLifeAnalyzeEntry, useLifeGraphNodes } from "@/hooks/useLife";
import type { ExplorationSuggestion } from "@/types/journal";

interface AnalysisError {
  kind: "crisis" | "credits" | "rate_limited" | "gateway" | "unknown";
  message: string;
  crisisMessage?: string;
}

/** Read a structured reason out of a failed edge-function invocation. */
async function toAnalysisError(e: unknown): Promise<AnalysisError> {
  const http = e as { context?: { status?: number; json?: () => Promise<{ error?: string }>; headers?: { get?: (k: string) => string | null } }; message?: string };
  const status = http?.context?.status;
  let code = "";
  try {
    const body = await http?.context?.json?.();
    code = typeof body?.error === "string" ? body.error : "";
  } catch { /* body may be empty or unreadable */ }
  if (status === 402 || code === "insufficient_credits") return { kind: "credits", message: "AI analysis needs credits to run." };
  if (status === 429 || code === "rate_limited") return { kind: "rate_limited", message: "The analysis service is rate-limited right now. Try again in a minute." };
  if (code === "crisis_detected" || status === 400) {
    return { kind: "crisis", message: "This entry touches on something that needs more than an analysis.", crisisMessage: buildCrisisMessage() };
  }
  return { kind: "gateway", message: "The analysis service could not be reached. Your entry is saved — you can retry." };
}

export default function JournalEntryDetail() {
  const { entryId } = useParams<{ entryId: string }>();
  const navigate = useNavigate();
  const { handleInsufficientCredits } = useCreditGate();
  const { data: entries = [] } = useJournalEntries(undefined, 100);
  const entry = useMemo(() => entries.find((e) => e.id === entryId), [entries, entryId]);

  const { data: analysis, isLoading: analysisLoading } = useJournalAnalysis(entryId || null);
  const { data: segments = [] } = useJournalSegments(entryId || null);
  const { data: emotions = [] } = useJournalEmotionalSignals(entryId || null);
  const { data: thoughts = [] } = useJournalThoughts(entryId || null);
  const { data: themes = [] } = useJournalThemes();
  const { data: connections = [] } = useJournalConnections(entryId || null);
  const { data: insights = [] } = useJournalInsights();
  const triggerAnalysis = useTriggerJournalAnalysis();
  const { data: observations = [] } = useJournalObservations(entryId || null);
  const emotionFeedback = useUpdateEmotionalSignalFeedback();
  const thoughtFeedback = useUpdateThoughtFeedback();
  const addObservation = useAddObservation();
  const triggerLifeAnalysis = useLifeAnalyzeEntry();
  const { data: graphNodes = [] } = useLifeGraphNodes();

  const entryNodes = useMemo(
    () => graphNodes.filter((node) => node.entry_id === entryId).slice(0, 12),
    [graphNodes, entryId],
  );

  // Which lenses actually produced a finding for this entry. Derived from real
  // rows only: emotions → emotion lens, thoughts → thought lens, themes →
  // analysis summary presence. No lens is claimed without evidence.
  const lifeAnalystsPresent = useMemo(() => {
    const present: LifeAnalyst[] = [];
    if (emotions.length > 0) present.push("emotion");
    if (thoughts.length > 0) present.push("thought");
    if (themes.length > 0) present.push("belief");
    if (analysis?.summary) present.push("consciousness");
    return present;
  }, [emotions.length, thoughts.length, themes.length, analysis?.summary]);

  const lifeAnalysisDone = useMemo(
    () => (analysis?.model ?? "").startsWith("life-") && analysis?.status === "complete",
    [analysis?.model, analysis?.status],
  );

  const memoryResonances = useMemo(() => {
    if (!entry) return [];
    // The LIFE columns are optional at runtime (migration may be pending), so
    // read them defensively rather than trusting the base JournalEntry type.
    const asLifeRow = (e: typeof entry): LifeEntryRowLike => ({
      id: e.id,
      title: e.title,
      content: e.content,
      created_at: e.created_at,
      entry_kind: ((e as unknown as { entry_kind?: string }).entry_kind as LifeCaptureKind) ?? "text",
      analysis_status: (e as unknown as { analysis_status?: string }).analysis_status ?? "pending",
      mood: e.mood ?? null,
      source_channel: (e as unknown as { source_channel?: string | null }).source_channel ?? null,
      duration_ms: (e as unknown as { duration_ms?: number | null }).duration_ms ?? null,
    });
    return findResonances(asLifeRow(entry), entries.map(asLifeRow), { limit: 4 });
  }, [entry, entries]);

  const sessionSuggestions = useMemo(() => {
    const suggestions = analysis?.exploration_suggestions ?? [];
    return suggestions.slice(0, 3).map((suggestion) =>
      recommendSession({
        analyst: "thought",
        text: `${suggestion.reason}`,
        entryId: entryId ?? null,
      }),
    );
  }, [analysis?.exploration_suggestions, entryId]);

  // The insight whose supporting entries include this one
  const linkedInsight = useMemo(
    () => insights.find((i) => i.status === "active" && entryId && i.supporting_entry_ids.includes(entryId)),
    [insights, entryId],
  );

  const [activeSection, setActiveSection] = useState<"emotions" | "thoughts" | "segments" | "connections" | "insights">("emotions");
  const [observationText, setObservationText] = useState("");
  const [analysisRequested, setAnalysisRequested] = useState(false);
  const [analysisError, setAnalysisError] = useState<AnalysisError | null>(null);

  // Trigger analysis once per entry — never loop on failure. A failed or
  // absent analysis waits for the user to press "Try again".
  const retryAnalysis = useCallback(() => {
    if (!entry) return;
    setAnalysisError(null);
    setAnalysisRequested(true);
    triggerAnalysis.mutate(
      { entryId: entry.id, title: entry.title, content: entry.content, mood: entry.mood },
      {
        onError: async (e) => {
          const parsed = await toAnalysisError(e);
          setAnalysisError(parsed);
          if (parsed.kind === "credits") handleInsufficientCredits();
        },
      },
    );
  }, [entry, triggerAnalysis, handleInsufficientCredits]);

  useEffect(() => {
    if (!entry) return;
    if (analysis && analysis.status === "complete") return;
    if (analysisRequested) return;
    retryAnalysis();
  }, [entry, analysis, analysisRequested, retryAnalysis]);

  const asTextList = (value: unknown[]): string[] =>
    value.filter((v): v is string => typeof v === "string" && v.trim().length > 0).slice(0, 6);

  const saveObservation = () => {
    const text = observationText.trim();
    if (!entry) return;
    addObservation.mutate(
      { text, entryId: entry.id },
      {
        onSuccess: () => setObservationText(""),
      },
    );
  };

  const openExploration = (methodId: string) => {
    if (!entryId) return;
    navigate(`/app/journal/explore?method=${encodeURIComponent(methodId)}&entry=${entryId}`);
  };

  // Related entries from connections
  const connectedEntries = useMemo(() => {
    const connEntryIds = new Set(connections.map((c) => c.to_type === "entry" ? c.to_id : null).filter(Boolean));
    return entries.filter((e) => e.id !== entryId && connEntryIds.has(e.id)).slice(0, 5);
  }, [connections, entries, entryId]);

  if (!entry) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <Heading level="h3" className="text-foreground">Entry not found</Heading>
          <Button variant="ghost" onClick={() => navigate("/app/journal")} className="mt-4">Back to Journal</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-4xl mx-auto">
      {/* Back + Title Bar */}
      <motion.div
        className="flex items-center gap-3 px-1 py-3 shrink-0"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/app/journal")}
          className="rounded-xl glass-subtle hover:bg-muted"
          aria-label="Back to Journal"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <Heading level="h2" className="text-xl font-semibold text-foreground truncate">
            {entry.title || "Journal Entry"}
          </Heading>
          <Body size="sm" color="muted" className="font-body">
            {format(new Date(entry.created_at), "EEEE, MMMM d, yyyy · h:mm a")}
          </Body>
        </div>
        {entry.mood && (
          <span className="px-3 py-1 rounded-full text-xs bg-primary/10 text-primary">
            {entry.mood}
          </span>
        )}
      </motion.div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-6">
        {/* ORIGINAL ENTRY */}
        <motion.div
          className="glass-card rounded-2xl p-5 md:p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-primary" />
            <Heading level="h3" className="text-lg font-semibold text-foreground">Your Reflection</Heading>
          </div>
          <div className="prose prose-sm max-w-none text-foreground/80 leading-relaxed whitespace-pre-wrap font-body">
            {entry.content}
          </div>
        </motion.div>

        {/* WHAT EMERGED — semantic understanding, with uncertainty kept visible */}
        {analysis && analysis.status === "complete" && analysis.summary && (
          <motion.section
            className="space-y-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.04 }}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <Heading level="h3" className="text-lg font-semibold text-foreground">What Emerged</Heading>
            </div>
            <Surface variant="glass" padding="md" className="space-y-3">
              <Body size="sm" color="foreground" className="font-body leading-relaxed">
                {analysis.summary}
              </Body>

              {asTextList(analysis.concerns).length > 0 && (
                <div>
                  <Eyebrow color="default">Possible underlying concerns</Eyebrow>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {asTextList(analysis.concerns).map((concern) => (
                      <span key={concern} className="rounded-full bg-muted/40 px-2.5 py-1 text-[11px] text-muted-foreground">
                        {concern}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {asTextList(analysis.uncertainties).length > 0 && (
                <div className="rounded-xl border border-border/25 bg-background/35 p-3">
                  <Eyebrow color="accent">What I am not asserting</Eyebrow>
                  <Body size="sm" color="muted" className="font-body mt-1 leading-relaxed">
                    {asTextList(analysis.uncertainties).join(" ")}
                  </Body>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => navigate("/app/journal/insights")}
                  className="text-[11px] font-medium text-primary/90 transition-colors hover:text-primary"
                >
                  Why am I seeing this?
                </button>
                <span className="text-[10px] text-muted-foreground/70">
                  You remain the authority on your own experience.
                </span>
              </div>
            </Surface>
          </motion.section>
        )}

        {/* ANALYSIS ERROR / CRISIS / RETRY */}
        {analysisError && (
          <motion.div
            className={`glass-card rounded-2xl p-5 ${analysisError.kind === "crisis" ? "border border-rose-400/30" : "border border-amber-300/25"}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
          >
            <div className="flex items-start gap-3">
              {analysisError.kind === "crisis"
                ? <LifeBuoy className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                : <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />}
              <div className="flex-1 space-y-2">
                <Heading level="h4" className="text-foreground">
                  {analysisError.kind === "crisis" ? "This needs a human, not an analysis" : "Analysis could not run"}
                </Heading>
                <Body size="sm" color="muted" className="font-body leading-relaxed">
                  {analysisError.kind === "crisis"
                    ? "Your entry is saved. If what you wrote is about right now, please reach one of these — they are free, confidential, and available:"
                    : analysisError.message}
                </Body>
                {analysisError.kind === "crisis" && (
                  <Body size="xs" color="muted" className="font-body whitespace-pre-line leading-relaxed">
                    {analysisError.crisisMessage}
                  </Body>
                )}
                {analysisError.kind !== "crisis" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl text-[11px] font-display h-7 px-3"
                    onClick={retryAnalysis}
                    disabled={triggerAnalysis.isPending}
                  >
                    <RotateCcw className="w-3 h-3 mr-1" />
                    {triggerAnalysis.isPending ? "Retrying…" : "Try again"}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ANALYSIS RUNNING / PENDING */}
        {!analysisError && (analysisLoading || !analysis || analysis.status === "pending" || analysis.status === "failed") && (
          <motion.div
            className="glass-card rounded-2xl p-5 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
          >
            {analysis?.status === "failed" ? (
              <>
                <AlertTriangle className="w-6 h-6 text-amber-300 mx-auto mb-2" />
                <Heading level="h4" className="text-foreground">This analysis did not complete</Heading>
                <Body size="sm" color="muted" className="font-body mt-1">
                  {analysis.error || "Your entry is saved. You can run the intelligence pipeline again."}
                </Body>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 rounded-xl text-[11px] font-display h-7 px-3"
                  onClick={retryAnalysis}
                  disabled={triggerAnalysis.isPending}
                >
                  <RotateCcw className="w-3 h-3 mr-1" />
                  {triggerAnalysis.isPending ? "Retrying…" : "Run analysis again"}
                </Button>
              </>
            ) : (
              <>
                <Loader2 className="w-6 h-6 text-primary animate-spin mx-auto mb-2" />
                <Heading level="h4" className="text-foreground">Understanding your entry…</Heading>
                <Body size="sm" color="muted" className="font-body mt-1">
                  The intelligence pipeline is running. This happens once per entry.
                </Body>
              </>
            )}
          </motion.div>
        )}

        {/* WHAT EMERGED — Interactive exploration */}
        {analysis && analysis.status === "complete" && (
          <>
            <motion.div
              className="space-y-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <Eyebrow color="primary">What Emerged</Eyebrow>
                  <Heading level="h3" className="text-lg font-semibold text-foreground mt-1">
                    Intelligent exploration of this entry
                  </Heading>
                </div>
                <div className="flex gap-1">
                  {[
                    { key: "emotions", label: "Emotions", icon: Heart },
                    { key: "thoughts", label: "Thoughts", icon: Brain },
                    { key: "segments", label: "Experiences", icon: Lightbulb },
                    { key: "connections", label: "Connections", icon: Layers },
                  ].map((s) => (
                    <button
                      key={s.key}
                      onClick={() => setActiveSection(s.key as typeof activeSection)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-display transition-all ${
                        activeSection === s.key
                          ? "bg-primary/15 text-primary border border-primary/25"
                          : "glass-subtle text-muted-foreground/70 hover:text-foreground"
                      }`}
                    >
                      <s.icon className="w-3.5 h-3.5 inline mr-1" />
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {activeSection === "emotions" && emotions.length > 0 && (
                  <motion.div
                    key="emotions"
                    className="space-y-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Eyebrow color="rose">Emotional Landscape</Eyebrow>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {emotions.map((emo) => (
                        <Surface key={emo.id} variant="glass" padding="md" className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => openExploration(methodForEmotion(emo.emotion))}
                              className="text-sm font-medium text-foreground transition-colors hover:text-primary"
                            >
                              {emo.emotion}
                            </button>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize">{emo.family || "mixed"}</span>
                          </div>
                          <Body size="xs" color="muted" className="font-body line-clamp-2">{emo.evidence}</Body>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] text-muted-foreground">Confidence: {Math.round((emo.confidence || 0) * 100)}%</span>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => emotionFeedback.mutate({ id: emo.id, user_state: "confirmed" })}
                                className="rounded-full border border-border/40 px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                onClick={() => emotionFeedback.mutate({ id: emo.id, user_state: "dismissed" })}
                                className="rounded-full border border-border/40 px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive"
                              >
                                No
                              </button>
                            </div>
                          </div>
                        </Surface>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeSection === "thoughts" && thoughts.length > 0 && (
                  <motion.div
                    key="thoughts"
                    className="space-y-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Eyebrow color="violet">Thought Patterns</Eyebrow>
                    <div className="space-y-2">
                      {thoughts.map((thought) => (
                        <Surface key={thought.id} variant="glass" padding="md" className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => openExploration(methodForThoughtKind(thought.kind))}
                              className="text-sm font-medium text-foreground capitalize transition-colors hover:text-primary"
                            >
                              {thought.kind.replace("_", " ")}
                            </button>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300">{Math.round((thought.confidence || 0) * 100)}%</span>
                          </div>
                          <Body size="sm" color="muted" className="font-body">{thought.text}</Body>
                          {thought.evidence && (
                            <Body size="xs" color="muted" className="font-body italic">"{thought.evidence}"</Body>
                          )}
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => thoughtFeedback.mutate({ id: thought.id, user_state: "confirmed" })}
                              className="rounded-full border border-border/40 px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => thoughtFeedback.mutate({ id: thought.id, user_state: "dismissed" })}
                              className="rounded-full border border-border/40 px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive"
                            >
                              No
                            </button>
                          </div>
                        </Surface>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeSection === "segments" && segments.length > 0 && (
                  <motion.div
                    key="segments"
                    className="space-y-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Eyebrow color="amber">Key Experiences</Eyebrow>
                    <div className="space-y-2">
                      {segments.map((seg, i) => (
                        <Surface key={seg.id} variant="glass" padding="md" className="space-y-1">
                          <button
                            type="button"
                            onClick={() => openExploration(methodForSegment(seg.title, seg.summary || "", seg.excerpt || ""))}
                            className="flex w-full items-center justify-between gap-2 text-left"
                          >
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300">#{i + 1}</span>
                            <Heading level="h4" className="text-sm font-medium text-foreground transition-colors hover:text-primary">{seg.title}</Heading>
                          </button>
                          {seg.summary && <Body size="sm" color="muted" className="font-body">{seg.summary}</Body>}
                          {seg.excerpt && <Body size="xs" color="muted" className="font-body italic">"{seg.excerpt}"</Body>}
                        </Surface>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeSection === "connections" && connectedEntries.length > 0 && (
                  <motion.div
                    key="connections"
                    className="space-y-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Eyebrow color="sky">Connected with Your Inner World</Eyebrow>
                    <div className="space-y-2">
                      {connectedEntries.map((e) => (
                        <Link
                          key={e.id}
                          to={`/app/journal/entry/${e.id}`}
                          className="block p-3 rounded-xl glass-card hover:border-primary/20 transition-all group"
                        >
                          <div className="flex items-center justify-between">
                            <Heading level="h4" className="text-sm font-medium text-foreground group-hover:text-primary line-clamp-1">
                              {e.title || "Journal Entry"}
                            </Heading>
                            <span className="text-[10px] text-muted-foreground shrink-0">
                              {format(new Date(e.created_at), "MMM d, yyyy")}
                            </span>
                          </div>
                          <Body size="xs" color="muted" className="font-body line-clamp-2 mt-1">
                            {e.content}
                          </Body>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeSection === "connections" && connectedEntries.length === 0 && (
                  <motion.div
                    key="connections-empty"
                    className="glass-card rounded-2xl p-6 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <Layers className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                    <Heading level="h4" className="text-foreground">No connections yet</Heading>
                    <Body size="sm" color="muted" className="font-body mt-1">
                      Connections appear as you write more and patterns emerge.
                    </Body>
                  </motion.div>
                )}

                {(activeSection === "emotions" && emotions.length === 0) ||
                (activeSection === "thoughts" && thoughts.length === 0) ||
                (activeSection === "segments" && segments.length === 0) ? (
                  <motion.div
                    key="empty"
                    className="glass-card rounded-2xl p-6 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <Sparkles className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                    <Heading level="h4" className="text-foreground">Nothing detected yet</Heading>
                    <Body size="sm" color="muted" className="font-body mt-1">
                      The analysis may need more content, or this aspect wasn't strongly present.
                    </Body>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          </>
        )}

        {/* OBSERVATION CAPTURE — a small living widget directly on the entry */}
        <motion.section
          className="space-y-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
        >
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            <Heading level="h3" className="text-lg font-semibold text-foreground">Something worth noticing</Heading>
          </div>
          <Surface variant="glass" padding="md" className="space-y-2">
            <Textarea
              value={observationText}
              onChange={(e) => setObservationText(e.target.value)}
              placeholder="Notice one thing — a thought, a sensation, a reaction…"
              className="min-h-[70px] bg-transparent text-sm font-body text-foreground placeholder:text-muted-foreground/50 border-border/30 rounded-xl resize-none"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] text-muted-foreground/70">Observations stay private to you.</span>
              <Button
                onClick={saveObservation}
                disabled={!observationText.trim() || addObservation.isPending}
                variant="outline"
                size="sm"
                className="rounded-xl text-[11px] font-display h-7 px-3"
              >
                Save observation
              </Button>
            </div>
          </Surface>
          {observations.length > 0 && (
            <div className="space-y-2">
              {observations.slice(0, 5).map((obs) => (
                <div key={obs.id} className="rounded-xl glass-subtle p-3">
                  <Body size="sm" color="foreground" className="font-body leading-relaxed">
                    {obs.text}
                  </Body>
                  <Body size="xs" color="muted" className="font-body mt-1">
                    {format(new Date(obs.created_at), "MMM d, h:mm a")}
                  </Body>
                </div>
              ))}
            </div>
          )}
        </motion.section>

        {/* EXPLORE THIS ENTRY — Quick actions */}
        {analysis && analysis.status === "complete" && analysis.exploration_suggestions && analysis.exploration_suggestions.length > 0 && (
          <motion.section
            className="space-y-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <Eyebrow color="primary">Explore This Entry</Eyebrow>
                <Heading level="h3" className="text-lg font-semibold text-foreground mt-1">
                  Suggested explorations
                </Heading>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {analysis.exploration_suggestions.slice(0, 4).map((sugg: ExplorationSuggestion) => (
                <Button
                  key={sugg.method_id}
                  variant="outline"
                  size="sm"
                  className="rounded-xl text-[11px] font-display h-7 px-3"
                  onClick={() => navigate(`/app/journal/explore?method=${sugg.method_id}&entry=${entryId}`)}
                >
                  {sugg.reason}
                </Button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate(`/app/guide?entry=${entryId}`)}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-primary transition-colors hover:text-primary/80"
            >
              Deepen this with Guide
              <span aria-hidden>→</span>
            </button>
          </motion.section>
        )}

        {/* LIFE V1 — what the twelve lenses pulled out of this capture */}
        <motion.section
          className="space-y-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.28 }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <Eyebrow color="accent">LIFE</Eyebrow>
              <Heading level="h3" className="text-lg font-semibold text-foreground mt-1">
                Read through twelve lenses
              </Heading>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => triggerLifeAnalysis.mutate(entryId)}
              disabled={triggerLifeAnalysis.isPending}
              className="rounded-xl text-[11px] font-display"
            >
              {triggerLifeAnalysis.isPending ? (
                <>
                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                  Reading…
                </>
              ) : lifeAnalysisDone ? "Re-run lenses" : "Run LIFE lenses"}
            </Button>
          </div>

          {lifeAnalystsPresent.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {LIFE_ANALYSTS.filter((a) => lifeAnalystsPresent.includes(a.id)).map((analyst) => (
                <span
                  key={analyst.id}
                  title={analyst.lens}
                  className="rounded-full border border-amber-300/25 bg-amber-300/8 px-2.5 py-1 text-[10px] text-amber-200/90"
                >
                  {analyst.label.replace(" Analyst", "")}
                </span>
              ))}
            </div>
          )}

          {entryNodes.length > 0 && (
            <div className="space-y-1.5">
              <Eyebrow color="default">Pulled from your own words</Eyebrow>
              <div className="flex flex-wrap gap-1.5">
                {entryNodes.slice(0, 12).map((node) => (
                  <span
                    key={node.id}
                    className="flex items-center gap-1.5 rounded-full border border-border/25 bg-background/35 px-2.5 py-1 text-[10px] text-muted-foreground"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: LIFE_NODE_TYPES[node.node_type as keyof typeof LIFE_NODE_TYPES]?.color ?? "#999" }}
                    />
                    {node.label}
                    <span className="text-muted-foreground/55">
                      {LIFE_NODE_TYPES[node.node_type as keyof typeof LIFE_NODE_TYPES]?.label ?? node.node_type}
                    </span>
                  </span>
                ))}
              </div>
              <Link
                to="/app/journal/graph"
                className="inline-flex items-center gap-1 text-[11px] text-primary/80 transition-colors hover:text-primary"
              >
                See it in your Life Map
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          )}

          {sessionSuggestions.length > 0 && (
            <div className="space-y-1.5">
              <Eyebrow color="default">Sessions that suit this</Eyebrow>
              <div className="flex flex-wrap gap-2">
                {sessionSuggestions.map((suggestion) => (
                  <Button
                    key={`${suggestion.title}-${suggestion.methodId ?? "guide"}`}
                    variant="outline"
                    size="sm"
                    className="rounded-xl text-[11px] font-display h-7 px-3"
                    onClick={() => navigate(suggestion.path)}
                  >
                    {suggestion.title}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {!lifeAnalysisDone && entryNodes.length === 0 && (
            <Body size="xs" color="muted" className="font-body leading-relaxed">
              Running the lenses reads this capture with LIFE's twelve analysts — emotion, thought, behaviour,
              belief, memory, relationship, trigger, decision, identity, shadow, growth and consciousness —
              and records only what your words support.
            </Body>
          )}
        </motion.section>

        {/* MEMORY RESONANCES — deterministic links, explainable in the user's own words */}
        {memoryResonances.length > 0 && (
          <motion.section
            className="space-y-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <div>
              <Eyebrow color="accent">Memory Resonances</Eyebrow>
              <Heading level="h3" className="text-lg font-semibold text-foreground mt-1">
                Earlier moments this echoes
              </Heading>
            </div>
            <div className="space-y-2">
              {memoryResonances.map((resonance) => (
                <Link
                  key={resonance.entryId}
                  to={`/app/journal/entry/${resonance.entryId}`}
                  className="group block rounded-2xl border border-border/25 bg-background/35 p-3.5 transition-colors hover:border-primary/35"
                >
                  <div className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                    <span>{format(new Date(resonance.createdAt), "MMM d, yyyy")}</span>
                    <span className="text-primary/75">{confidenceWord(resonance.score)}</span>
                  </div>
                  <Body size="sm" color="foreground" className="mt-1 line-clamp-2 font-body leading-relaxed">
                    {resonance.title ? `${resonance.title}: ` : ""}
                    {resonance.excerpt}
                  </Body>
                  <Body size="xs" color="muted" className="font-body mt-1 italic">
                    {resonance.reason}
                  </Body>
                </Link>
              ))}
            </div>
          </motion.section>
        )}

        {/* CONNECTED ENTRIES */}
        {connectedEntries.length > 0 && (
          <motion.section
            className="space-y-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <Eyebrow color="primary">Connected Memories</Eyebrow>
                <Heading level="h3" className="text-lg font-semibold text-foreground mt-1">
                  Similar experiences from your journal
                </Heading>
              </div>
              <Link to="/app/journal/entries" className="text-xs text-primary/80 hover:text-primary font-display">View all →</Link>
            </div>
            <div className="space-y-2">
              {connectedEntries.map((e) => (
                <Link
                  key={e.id}
                  to={`/app/journal/entry/${e.id}`}
                  className="block p-3 rounded-xl glass-card hover:border-primary/20 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <Heading level="h4" className="text-sm font-medium text-foreground group-hover:text-primary line-clamp-1">
                      {e.title || "Journal Entry"}
                    </Heading>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {format(new Date(e.created_at), "MMM d, yyyy")}
                    </span>
                  </div>
                  <Body size="xs" color="muted" className="font-body line-clamp-2 mt-1">
                    {e.content}
                  </Body>
                </Link>
              ))}
            </div>
          </motion.section>
        )}

        {/* NEXT DISCOVERY — the longitudinal insight this entry supports */}
        {linkedInsight && (
          <motion.div
            className="glass-card rounded-2xl p-5 border border-amber-300/20 bg-amber-50/20"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-5 h-5 text-amber-400" />
              <Heading level="h3" className="text-lg font-semibold text-foreground">Your Next Discovery</Heading>
            </div>
            <Body size="sm" color="foreground" className="font-body italic leading-relaxed mb-3">
              {linkedInsight.statement}
            </Body>
            <Body size="xs" color="muted" className="font-body mb-4">
              {linkedInsight.explanation}
            </Body>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl text-[11px] font-display h-7 px-3"
              onClick={() => navigate(`/app/journal/explore?method=what_did_i_discover&entry=${entryId}`)}
            >
              <MessageCircle className="w-3 h-3 mr-1" />
              Explore this insight
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}