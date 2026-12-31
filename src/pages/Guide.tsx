import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { useCreditGate } from "@/hooks/useCreditGate";
import TwinLine from "@/components/home/TwinLine";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useMachine } from "@xstate/react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send, Square, Loader2, MessageCircle, Mic, Users, Sparkles, ChevronDown, Bookmark } from "lucide-react";
import LiveDetectionChips from "@/components/LiveDetectionChips";
import LoopRevealOverlay, { getSeenLoops, markLoopSeen } from "@/components/LoopRevealOverlay";
import { useLiveDetection, type DetectedLoop } from "@/hooks/useLiveDetection";
import GuideHistory from "@/components/GuideHistory";
import ReactMarkdown from "react-markdown";
import { GuideMessageBlocks } from "@/components/guide/widgets/GuideMessageBlocks";
import type { WidgetResult } from "@/components/guide/widgets";
import krishnaImg from "@/assets/masters/krishna.jpg";
import { MASTER_IMAGES } from "@/assets/masters";
import { findGuestById } from "@/lib/guestMasterRoster";

import { sessionMachine } from "@/machines/sessionMachine";
import { useCreateSession, useEndSession, useSaveMessage } from "@/hooks/useSessions";
import { useGuideChat } from "@/hooks/useGuideChat";
import { useCinematicDirective } from "@/hooks/useCinematicDirective";
import { useThemeOfDay, useSoftRefreshTheme } from "@/hooks/useThemeOfDay";
import { WitnessLoader } from "@/components/WitnessLoader";
import { useConsciousnessEngine, useSessionCompleted } from "@/hooks/useConsciousnessEngine";
import { useSessionFlow } from "@/hooks/useSessionFlow";
import { readNeedDecision } from "@/lib/needEngine";
import { useActiveGuruProgram, useAdvanceGuruProgramDay } from "@/hooks/useGuruPrograms";
import { useSoulProfile } from "@/hooks/useSoulProfile";
import { getSoulContextMessage } from "@/lib/soulContext";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { useLifeEvents } from "@/hooks/useLifeEvents";
import { useOpenThreads, useUpdateOpenThread } from "@/hooks/usePersonalizationEngine";
import { useUserGoals } from "@/hooks/useUserGoals";
import type { OpenThread } from "@/lib/personalizationEngine";
import { GURUS } from "@/lib/guru-data";
import MasterBlessing from "@/components/session/MasterBlessing";
import ResistanceJap from "@/components/guide/ResistanceJap";
import SessionComplete from "@/components/SessionComplete";
import SilentSit from "@/components/guide/SilentSit";

import { Lightbulb, Users2 } from "lucide-react";
import MasterPicker from "@/components/guide/MasterPicker";
import { GUIDE_MODES } from "@/lib/guideModes";
import { resolveGuideMode } from "@/lib/guide/sessionModes";
import ModeCardPicker from "@/components/guide/ModeCardPicker";
import ModeFeedback from "@/components/guide/ModeFeedback";
import GuideExtrasSheet from "@/components/guide/GuideExtrasSheet";
import GuideActionBar, { GuideFollowUps } from "@/components/guide/GuideActionBar";
import { findMode, modeIcon } from "@/lib/guide/modeMeta";
import { recordModeDuration } from "@/lib/guide/modeAnalytics";
import { buildMirrorContext, buildDailyNudge } from "@/lib/guide/guideExtras";
import {
  getInsightRecallLine,
  loadQuickChat,
  rememberInsight,
  saveQuickChat,
} from "@/lib/guide/guideMemory";
import { useMirrorIntelligence } from "@/hooks/useMirrorIntelligence";
import { GuideModeFrameworkSheet } from "@/components/guide/GuideModeFrameworkSheet";
import { Info } from "lucide-react";
// NextSessionReady is now delivered as a notification (background); no inline screen.
import { useEvaluatePractice, useActivateSpecialties, type LevelEvaluation } from "@/hooks/usePracticeMatrix";
import { useCompleteGate } from "@/hooks/useSpiritualDNA";
import { useGuruRotation } from "@/hooks/useGuruRotation";
import LevelUpCelebration from "@/components/session/LevelUpCelebration";
import { getSlotConfig, type TimeSlot } from "@/lib/timeSlots";
import { supabase } from "@/lib/supabase";
import { useSessionOrchestrator } from "@/contexts/SessionOrchestratorContext";
import { Button } from "@/design-system";
import { ScrollArea } from "@/design-system";
import { toast } from "@/hooks/use-toast";
import { conscious, consciousFromError } from "@/lib/consciousToast";
import { useAwardKarma } from "@/hooks/useKarma";
import { detectAndAwardBreakthroughs } from "@/lib/breakthroughs/detect";
import { TryThisChip } from "@/components/guide/TryThisChip";

// ── GUIDE V12 — the inner guidance & consciousness exploration engine ────────
import {
  buildContextItems,
  buildExplorationDirective,
  buildPracticeBridge,
  buildSessionPlan,
  EXPLORATION_MODALITIES,
  extractInsights,
  getFamily,
  getModality,
  legacyModeForModality,
  masterChatContext,
  programContextFromEnrollment,
  rankSuggestions,
  selectExploration,
  selectMasterLens,
  understandIntent,
  type ExplorationFamilyId,
  type ExplorationStrategy,
  type GuideContextBundle,
  type GuideMasterLens,
  type GuideMessage,
  type GuidePracticeBridge,
  type GuideProgramContext,
  type InsightDraft,
  type SessionPlan,
} from "@/lib/guide";
import GuideHome from "@/components/guide/v12/GuideHome";
import GuideSessionView from "@/components/guide/v12/GuideSessionView";
import SessionSummary from "@/components/guide/v12/SessionSummary";
import ExplorationBrowser from "@/components/guide/v12/ExplorationBrowser";
import {
  useAppendExplorationMessage,
  useCompleteExploration,
  useExplorationMessages,
  useExplorations,
  useRecentInsights,
  useSaveInsight,
  useSaveObservation,
  useStartExploration,
  useUpdateExploration,
} from "@/hooks/useExplorations";

/** Subtle label shown above a guest master's message bubble. */
function SpeakerLabel({ speakerId }: { speakerId?: string | null }) {
  if (!speakerId) return null;
  const guest = findGuestById(speakerId);
  if (!guest) return null;
  return (
    <div className="flex items-center gap-1.5 mb-1 ml-1 text-[10px] md:text-[11px] font-display tracking-wide text-primary/80">
      <span className="text-[11px]">ðŸª”</span>
      <span>{guest.name} speaks</span>
    </div>
  );
}

export default function Guide() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const slot = searchParams.get("slot") as TimeSlot | null;
  const themeId = searchParams.get("themeId");
  const urlMode = searchParams.get("mode");
  const journeyFlag = searchParams.get("journey");
  const entryParam = searchParams.get("entry");
  const urlContext = useMemo(() => {
    const fromUrl = searchParams.get("aiContext");
    if (fromUrl) return fromUrl;
    if (journeyFlag === "1") {
      try {
        const stashed = sessionStorage.getItem("journeySession:aiContext");
        return stashed || null;
      } catch { return null; }
    }
    return null;
  }, [searchParams, journeyFlag]);
  const urlGuruId = searchParams.get("guruId");

  const [state, send] = useMachine(sessionMachine);
  const createSession = useCreateSession();
  const endSession = useEndSession();
  const saveMessage = useSaveMessage();
  const { streamChat } = useGuideChat();
  const { data: themeData } = useThemeOfDay();
  const refreshTheme = useSoftRefreshTheme();
  const { data: engineData } = useConsciousnessEngine();
  const { data: userGoals } = useUserGoals();
  const { checkCredits, handleInsufficientCredits } = useCreditGate();
  const { data: activeGuruProgram } = useActiveGuruProgram();
  const advanceGuruProgramDay = useAdvanceGuruProgramDay();
  const { isActive: isSpiralActive, completeCurrent: completeSpiralStep, stepNumber: spiralStep, totalSteps: spiralTotal } = useSessionOrchestrator();
  const { state: soulState } = useSoulProfile();
  const soulCtx = useMemo(() => getSoulContextMessage(soulState), [soulState]);
  const { data: lifeEntries = [] } = useJournalEntries();
  const { data: lifeEvents = [] } = useLifeEvents();
  const { data: openThreads = [] } = useOpenThreads("open");
  const updateOpenThread = useUpdateOpenThread();
  const [activeInquiry, setActiveInquiry] = useState<OpenThread | null>(null);
  const { model: mirrorModel } = useMirrorIntelligence();
  const mirrorCtx = useMemo(() => buildMirrorContext(mirrorModel), [mirrorModel]);
  const buildAiContext = useCallback((base?: string, userMessage?: string) => {
    const stopWords = new Set(["about", "after", "again", "been", "could", "from", "have", "just", "like", "more", "much", "what", "when", "where", "which", "with", "would", "your"]);
    const terms = [...new Set((userMessage?.toLowerCase().match(/[a-z0-9]{4,}/g) || []).filter((term) => !stopWords.has(term)))];
    const scoredEntries = terms.length
      ? lifeEntries
          .map((entry) => {
            const text = `${entry.title || ""} ${entry.content}`.toLowerCase();
            return { entry, score: terms.reduce((score, term) => score + (text.includes(term) ? 1 : 0), 0) };
          })
          .filter(({ score }) => score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 3)
      : [];
    const scoredEvents = terms.length
      ? lifeEvents
          .map((event) => {
            const text = `${event.title} ${event.description || ""} ${(event.related_people || []).join(" ")}`.toLowerCase();
            return { event, score: terms.reduce((score, term) => score + (text.includes(term) ? 1 : 0), 0) };
          })
          .filter(({ score }) => score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 2)
      : [];
    const recordContext = [
      ...scoredEntries.map(({ entry }) =>
        `Journal record (${new Date(entry.created_at).toLocaleDateString()}): ${entry.title ? `${entry.title} — ` : ""}${entry.content.slice(0, 500)}`
      ),
      ...scoredEvents.map(({ event }) =>
        `Life event (${event.event_date}): ${event.title}${event.description ? ` — ${event.description}` : ""}`
      ),
    ];
    const inquiryContext = activeInquiry
      ? `User-selected open inquiry: "${activeInquiry.question}". Current depth: ${activeInquiry.depthMode}. Treat this as a topic they chose to revisit, not a conclusion about them.`
      : "";
    const contextParts = [
      base,
      soulCtx,
      mirrorCtx,
      getInsightRecallLine(),
      inquiryContext,
      recordContext.length
        ? `Relevant user-shared Life records (use as context, not as proof of a diagnosis):\n${recordContext.join("\n")}`
        : "",
    ].filter(Boolean);
    return contextParts.join("\n\n") || undefined;
  }, [activeInquiry, lifeEntries, lifeEvents, soulCtx, mirrorCtx]);

  // Session flow orchestrator — structured AI prompts for morning/evening/night
  const streak = engineData?.profile?.streak_current || 0;
  const sessionCompleted = useSessionCompleted();
  const evaluatePractice = useEvaluatePractice();
  const activateSpecialties = useActivateSpecialties();
  const completeGate = useCompleteGate();
  const { checkRotation } = useGuruRotation();
  const [levelEvaluation, setLevelEvaluation] = useState<LevelEvaluation | null>(null);
  const journeyDay = engineData?.profile?.journey_day || 1;
  const bandLevel = engineData?.profile?.overall_band || 0;
  const bandName = engineData?.profile?.journey_phase || "awakening";
  const focusDimension = engineData?.profile?.dominant_path || "awareness";
  const dailyNudge = useMemo(
    () =>
      buildDailyNudge({
        themeTitle: themeData?.theme?.title,
        streak: engineData?.profile?.streak_current,
        bandName,
      }),
    [themeData?.theme?.title, engineData?.profile?.streak_current, bandName],
  );
  const missedDays = 0;

  const [userName, setUserName] = useState("");
  const [userLanguage, setUserLanguage] = useState("en");
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [unknownConcepts, setUnknownConcepts] = useState<string[]>([]);
  const awardKarma = useAwardKarma();

  useEffect(() => {
    if (!authUserId) return;
    let cancelled = false;
    readNeedDecision(authUserId)
      .then((decision) => {
        if (!cancelled && decision.familiarity < 0.35) setUnknownConcepts([decision.label]);
      })
      .catch(() => { /* no evidence yet — keep the guide jargon-free by default */ });
    return () => { cancelled = true; };
  }, [authUserId]);

  // Resolve active Master:
  //   1) URL ?guruId= (explicit override)
  //   2) Today's theme guru (chosen by the engine — same logic as Home)
  //   3) Active enrolled program guru
  //   4) Daily-rotating fallback so the page is never empty
  const themeGuruName = (engineData as any)?.guruName || (engineData as any)?.todayCard?.guruName;
  const [v12PreferredMasterId, setV12PreferredMasterId] = useState<string | null>(() => {
    if (urlGuruId) return urlGuruId;
    try {
      return localStorage.getItem("guide.preferredVoice");
    } catch {
      return null;
    }
  });
  const [masterSwitchNotice, setMasterSwitchNotice] = useState<string | null>(null);
  const [masterSwitchPending, setMasterSwitchPending] = useState(false);

  const activeMaster = useMemo(() => {
    if (urlGuruId) {
      const byId = GURUS.find((g) => g.id === urlGuruId);
      if (byId) return byId;
    }
    // Mid-chat master switches (and the saved preferred voice) win.
    if (v12PreferredMasterId) {
      const byPref = GURUS.find((g) => g.id === v12PreferredMasterId);
      if (byPref) return byPref;
    }
    if (themeGuruName) {
      const byName = GURUS.find(
        (g) => g.name.toLowerCase() === String(themeGuruName).toLowerCase()
      );
      if (byName) return byName;
    }
    if (activeGuruProgram?.guru_id) {
      const byProg = GURUS.find((g) => g.id === activeGuruProgram.guru_id);
      if (byProg) return byProg;
    }
    if (!GURUS.length) return null;
    const dayIdx = Math.floor(Date.now() / 86400000) % GURUS.length;
    return GURUS[dayIdx] || GURUS[0];
  }, [urlGuruId, themeGuruName, activeGuruProgram?.guru_id, v12PreferredMasterId]);

  const masterContext = useMemo(() => {
    if (!activeMaster) return null;
    return {
      id: activeMaster.id,
      name: activeMaster.name,
      tradition: activeMaster.path || activeMaster.category,
      keyTeaching: activeMaster.keyTeaching,
      quote: activeMaster.quote,
    };
  }, [activeMaster]);

  const cinematicGuruImage = useMemo(
    () => (activeMaster ? (MASTER_IMAGES[activeMaster.id] || activeMaster.image) : undefined),
    [activeMaster],
  );
  const cinematic = useCinematicDirective({
    userId: authUserId,
    guruImage: cinematicGuruImage,
    guruName: activeMaster?.name,
  });

  const sessionFlow = useSessionFlow({
    sessionType: slot as any,
    userName,
    streak,
    journeyDay,
    bandLevel,
    bandName,
    focusDimension,
    language: userLanguage,
    theme: themeData?.theme ? {
      title: themeData.theme.title,
      description: themeData.theme.description,
      theme_rationale: themeData.theme.theme_rationale,
      learning_focus: themeData.theme.learning_focus,
      daily_intentions: themeData.theme.daily_intentions,
      action_items: themeData.theme.action_items,
      affirmation: themeData.theme.affirmation,
      focus_areas: themeData.theme.focus_areas,
    } : null,
    master: masterContext,
    morningSession: undefined, // TODO: fetch from today's sessions
    dayActivity: undefined, // TODO: fetch from today's activity
    missedDays,
    unknownConcepts,
  });

  const [input, setInput] = useState("");
  // userName and userLanguage declared above with sessionFlow
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [silentSitOpen, setSilentSitOpen] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  // showNextReady removed — preview is now surfaced via the notification bar.
  const [lastSessionInsight, setLastSessionInsight] = useState<string>("");
  // Cinematic Master blessing shown once per session-start when a Master is active.
  const [showBlessing, setShowBlessing] = useState(false);
  const blessingShownRef = useRef(false);
  const [quickChatOpen, setQuickChatOpen] = useState(false);
  const [masterPickerOpen, setMasterPickerOpen] = useState(false);
  const [modePickerOpen, setModePickerOpen] = useState(false);
  const [quickMessages, setQuickMessages] = useState<Array<{ role: "user" | "assistant"; content: string; speakerId?: string | null }>>(() => loadQuickChat());
  const [extrasOpen, setExtrasOpen] = useState(false);
  const [quickInput, setQuickInput] = useState("");
  const [quickStreaming, setQuickStreaming] = useState(false);
  const continueInquiry = useCallback((thread: OpenThread) => {
    setActiveInquiry(thread);
    setQuickInput(`I'd like to continue exploring: ${thread.question}`);
    updateOpenThread.mutate({
      id: thread.id,
      patch: {
        sessionsCount: thread.sessionsCount + 1,
        lastExploredAt: new Date().toISOString(),
      },
    });
  }, [updateOpenThread]);

  // ── GUIDE V12 STATE ────────────────────────────────────────────────────────
  // The new experience is the default entry on /app/guide (no URL params).
  // Legacy quick-chat and slot sessions stay reachable via urlMode/urlContext.
  const [v12View, setV12View] = useState<"home" | "session" | "summary">("home");
  const [v12Entry, setV12Entry] = useState<boolean>(() => !urlMode && !urlContext);
  const [v12Strategy, setV12Strategy] = useState<ExplorationStrategy | null>(null);
  const [v12Plan, setV12Plan] = useState<SessionPlan | null>(null);
  const [v12Messages, setV12Messages] = useState<GuideMessage[]>([]);
  const [v12Streaming, setV12Streaming] = useState(false);
  const [v12Failed, setV12Failed] = useState(false);
  const v12LastTurnRef = useRef<{ messages: GuideMessage[]; stepIndex: number } | null>(null);
  const [v12StepIndex, setV12StepIndex] = useState(0);
  const [v12Crisis, setV12Crisis] = useState(false);
  const [v12Insight, setV12Insight] = useState<InsightDraft | null>(null);
  const [v12InsightSaved, setV12InsightSaved] = useState(false);
  const [v12ObsSaved, setV12ObsSaved] = useState(false);
  const [v12ExplorationId, setV12ExplorationId] = useState<string | null>(null);
  const [v12EntryId, setV12EntryId] = useState<string | null>(null);
  const [v12Lens, setV12Lens] = useState<GuideMasterLens | null>(null);
  const [v12Practice, setV12Practice] = useState<GuidePracticeBridge | null>(null);
  const [v12ResumeId, setV12ResumeId] = useState<string | null>(null);
  const [v12Resumed, setV12Resumed] = useState(false);
  const [v12Minutes, setV12Minutes] = useState<number | null>(5);
  const [v12ProgramAdvanced, setV12ProgramAdvanced] = useState(false);
  const v12FromProgramRef = useRef(false);
  const [browserOpen, setBrowserOpen] = useState(false);
  const [browserFamily, setBrowserFamily] = useState<ExplorationFamilyId | null>(null);
  const v12StartedAt = useRef<number>(Date.now());
  const v12ExplorationIdRef = useRef<string | null>(null);
  const v12EntryLinkHandled = useRef(false);

  const startExplorationRow = useStartExploration();
  const completeExploration = useCompleteExploration();
  const updateExploration = useUpdateExploration();
  const appendExplorationMessage = useAppendExplorationMessage();
  const saveInsight = useSaveInsight();
  const saveObservation = useSaveObservation();
  const { data: v12Explorations = [] } = useExplorations(authUserId ?? undefined, 20);
  const { data: v12Discoveries = [] } = useRecentInsights(authUserId ?? undefined, 5);
  const { data: v12ResumeMessages = [] } = useExplorationMessages(v12ResumeId);

  const v12Program = useMemo<GuideProgramContext | null>(
    () => programContextFromEnrollment(activeGuruProgram),
    [activeGuruProgram],
  );

  // Remember the chosen lineage voice across visits; the exploration itself
  // can always choose a different lens for a specific moment.
  useEffect(() => {
    if (urlGuruId) setV12PreferredMasterId(urlGuruId);
  }, [urlGuruId]);

  useEffect(() => {
    try {
      if (v12PreferredMasterId) localStorage.setItem("guide.preferredVoice", v12PreferredMasterId);
      else localStorage.removeItem("guide.preferredVoice");
    } catch {
      /* storage can be unavailable in private modes */
    }
  }, [v12PreferredMasterId]);

  // Personalization bundle — engine facts, user-shared threads/goals, recency.
  const v12Goals = useMemo(
    () =>
      [
        userGoals?.priority_goal
          ? { id: "priority", goal: userGoals.priority_goal, lifeDomain: null as string | null }
          : null,
        ...(userGoals?.secondary_goals ?? []).map((goal, i) => ({
          id: `secondary-${i}`,
          goal,
          lifeDomain: null as string | null,
        })),
      ].filter((g): g is { id: string; goal: string; lifeDomain: string | null } => !!g),
    [userGoals],
  );

  const v12Bundle = useMemo<GuideContextBundle>(() => ({
    band: engineData?.profile?.overall_band ?? null,
    bandName: engineData?.profile?.journey_phase ?? null,
    yogaAffinity: (engineData?.profile?.yoga_path_affinity as unknown as GuideContextBundle["yogaAffinity"]) ?? null,
    slot: slot ?? "general",
    totalSessions: engineData?.profile?.total_sessions ?? null,
    openThreads: openThreads.map((t) => ({ id: t.id, question: t.question, depthMode: t.depthMode })),
    goals: v12Goals,
    recentModalityIds: v12Explorations.slice(0, 8).map((e) => e.method_id),
    discoveries: v12Discoveries.map((d) => ({ id: d.id, statement: d.statement, createdAt: d.created_at })),
    userOverwhelmed: /overwhelm|anxi|panic|burnout|exhaust/i.test(engineData?.profile?.state ?? ""),
    userName: userName || null,
    vLevel: engineData?.profile?.v_level_current ?? null,
    awarenessState: engineData?.profile?.state ?? null,
    activeLoops: engineData?.profile?.active_loops ?? [],
    lifeDomains: engineData?.profile?.life_domains ?? {},
    dominantPath: engineData?.profile?.dominant_path ?? null,
    journalNotes: lifeEntries.slice(0, 3).map((e) => e.content.slice(0, 220)),
  }), [
    engineData?.profile,
    slot,
    openThreads,
    v12Explorations,
    v12Discoveries,
    userName,
    v12Goals,
    lifeEntries,
  ]);

  // Provenance-tagged context handed to the AI (never an inference as fact).
  const v12CtxItems = useMemo(() => buildContextItems({
    band: v12Bundle.band,
    bandName: v12Bundle.bandName,
    yogaAffinity: v12Bundle.yogaAffinity ?? null,
    totalSessions: v12Bundle.totalSessions,
    openThreads: v12Bundle.openThreads,
    goals: v12Bundle.goals,
    discoveries: v12Bundle.discoveries,
    journalNotes: v12Bundle.journalNotes,
    slot: v12Bundle.slot,
    userName: v12Bundle.userName,
    userOverwhelmed: v12Bundle.userOverwhelmed,
    vLevel: v12Bundle.vLevel,
    awarenessState: v12Bundle.awarenessState,
    activeLoops: v12Bundle.activeLoops,
    lifeDomains: v12Bundle.lifeDomains,
    dominantPath: v12Bundle.dominantPath,
  }), [v12Bundle]);

  const v12Suggestions = useMemo(
    () =>
      rankSuggestions(v12Bundle)
        .map((strategy) => {
          const modality = getModality(strategy.modalityId);
          if (!modality) return null;
          const master = selectMasterLens({
            modality,
            family: strategy.family,
            yoga: strategy.yogaPath,
            ctx: v12Bundle,
            program: v12Program,
            preferredMasterId: v12PreferredMasterId,
          });
          return {
            strategy,
            modality,
            master,
            practice: buildPracticeBridge(master, strategy.family),
          };
        })
        .filter((s): s is NonNullable<typeof s> => !!s),
    [v12Bundle, v12Program, v12PreferredMasterId],
  );

  /**
   * One streaming turn inside an exploration. The engine decides the direction
   * (directive); the model writes the words; provenance-tagged context rides
   * along in aiContext — no backend changes required.
   */
  const runV12Turn = useCallback(
    async (
      messages: GuideMessage[],
      stepIndex: number,
      config?: {
        strategy: ExplorationStrategy;
        plan: SessionPlan;
        lens: GuideMasterLens | null;
        practice: GuidePracticeBridge | null;
      },
    ) => {
      // The first turn starts in the same tick as its setState calls, so it
      // receives its session explicitly instead of reading stale state.
      const strategy = config?.strategy ?? v12Strategy;
      const plan = config?.plan ?? v12Plan;
      const lens = config ? config.lens : v12Lens;
      const practice = config ? config.practice : v12Practice;
      if (!strategy || !plan) return;
      if (!checkCredits("AI guide session")) return;
      const modality = getModality(strategy.modalityId);
      if (!modality) return;
      setV12Streaming(true);
      setV12Failed(false);
      v12LastTurnRef.current = { messages, stepIndex };
      const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content;
      const directive = buildExplorationDirective({
        modality,
        plan,
        step: plan.steps[Math.min(stepIndex, plan.steps.length - 1)],
        stepIndex,
        reason: strategy.reason,
        ctxItems: v12CtxItems,
        bundle: v12Bundle,
        intensity: strategy.depth === "arrive" ? "gentle" : "standard",
        master: lens,
        practice,
        program: v12Program && lens?.id === v12Program.guruId ? v12Program : null,
      });
      const aiContext = buildAiContext(`${directive}\n\n${urlContext ?? ""}`.trim() || undefined, lastUser);
      const activeChatMaster = masterChatContext(lens) ?? masterContext;
      let full = "";
      let currentSpeaker: string | null = null;
      await new Promise<void>((resolve) => {
        streamChat({
          messages: messages.filter((m) => m.content.trim()).map((m) => ({ role: m.role, content: m.content })),
          timeSlot: slot ?? "general",
          themeName: themeData?.theme?.title || "inner exploration",
          userName,
          mode: legacyModeForModality(modality),
          aiContext,
          language: userLanguage,
          master: activeChatMaster,
          onSpeakerChange: (id) => {
            currentSpeaker = id;
          },
          onDelta: (raw) => {
            const text = cinematic.feed(raw);
            if (!text) return;
            full += text;
            setV12Messages((prev) => {
              const next = [...prev];
              const last = next[next.length - 1];
              if (last && last.role === "assistant") {
                next[next.length - 1] = {
                  ...last,
                  content: last.content + text,
                  speakerId: currentSpeaker ?? last.speakerId,
                };
              } else {
                next.push({ role: "assistant", content: text, speakerId: currentSpeaker });
              }
              return next;
            });
          },
          onDone: () => {
            setV12Streaming(false);
            const explorationId = v12ExplorationIdRef.current;
            if (explorationId && full.trim()) {
              appendExplorationMessage.mutate({
                explorationId,
                role: "assistant",
                content: full,
                metadata: { speakerId: currentSpeaker },
              });
            }
            resolve();
          },
          onError: (error) => {
            setV12Streaming(false);
            if (error === "insufficient_credits") {
              handleInsufficientCredits();
              resolve();
              return;
            }
            setV12Failed(true);
            consciousFromError(new Error(error), "aiQuiet");
            resolve();
          },
        });
      });
      return full;
    },
    [
      v12Strategy, v12Plan, v12CtxItems, v12Bundle, v12Lens, v12Practice, v12Program, urlContext, slot,
      themeData?.theme?.title, userName, userLanguage, masterContext, cinematic,
      checkCredits, handleInsufficientCredits, streamChat, buildAiContext,
      appendExplorationMessage,
    ],
  );

  /** Begin an exploration — from free text, a family, or a specific modality. */
  const startV12Exploration = useCallback(
    async (opts: {
      modalityId?: string;
      text?: string;
      thread?: OpenThread;
      entryId?: string | null;
      masterId?: string | null;
      source?: "entry" | "insight" | "free";
      programDay?: boolean;
    }) => {
      if (!checkCredits("AI guide session")) return;
      const text = opts.text?.trim() ?? "";
      const intent = understandIntent(text);
      setV12Crisis(intent.safety === "crisis");
      setV12EntryId(opts.entryId ?? null);
      setV12ProgramAdvanced(false);
      v12FromProgramRef.current = !!opts.programDay;
      const ctxBundle: GuideContextBundle = opts.thread
        ? {
            ...v12Bundle,
            openThreads: [
              { id: opts.thread.id, question: opts.thread.question, depthMode: opts.thread.depthMode },
            ],
          }
        : v12Bundle;
      const strategy = selectExploration({ text, ctx: ctxBundle, modalityId: opts.modalityId });
      const modality = getModality(strategy.modalityId);
      if (!modality) return;
      const plan = buildSessionPlan(modality, { minutes: v12Minutes ?? strategy.minutes });
      const lens = selectMasterLens({
        modality,
        family: strategy.family,
        yoga: strategy.yogaPath,
        text,
        emotions: intent.emotions,
        ctx: ctxBundle,
        program: v12Program,
        preferredMasterId: opts.masterId ?? v12PreferredMasterId,
        crisis: intent.safety === "crisis",
      });
      const practice = buildPracticeBridge(lens, strategy.family);
      if (opts.masterId) setV12PreferredMasterId(opts.masterId);
      setV12Strategy(strategy);
      setV12Plan(plan);
      setV12Lens(lens);
      setV12Practice(practice);
      setV12StepIndex(0);
      setV12Messages([]);
      setV12View("session");
      setV12Insight(null);
      setV12InsightSaved(false);
      setV12ObsSaved(false);
      setV12ResumeId(null);
      setV12Resumed(false);
      v12StartedAt.current = Date.now();
      if (text) {
        awardKarma.mutate({ source: "ai_chat", silent: true, metadata: { mode: "exploration" } });
        detectAndAwardBreakthroughs(text, awardKarma, "guide_chat");
      }
      v12ExplorationIdRef.current = null;
      setV12ExplorationId(null);
      try {
        const row = await startExplorationRow.mutateAsync({
          methodId: modality.id,
          methodFamily: getFamily(modality.family).journalFamily,
          title: modality.name,
          source: opts.source ?? (opts.entryId ? "entry" : "free"),
          entryId: opts.entryId ?? null,
          masterId: lens?.id ?? null,
          metadata: {
            strategy,
            plan,
            masterId: lens?.id ?? null,
            yogaPath: strategy.yogaPath,
            practice,
            programDay: v12Program ? { ...v12Program } : null,
          },
        });
        if (row?.id) {
          v12ExplorationIdRef.current = row.id;
          setV12ExplorationId(row.id);
        }
      } catch {
        // Persistence is best-effort; the exploration itself must not stall.
      }
      if (opts.thread) {
        setActiveInquiry(opts.thread);
        updateOpenThread.mutate({
          id: opts.thread.id,
          patch: { sessionsCount: opts.thread.sessionsCount + 1, lastExploredAt: new Date().toISOString() },
        });
      }
      const firstMessages: GuideMessage[] = text ? [{ role: "user", content: text }] : [];
      if (firstMessages.length) setV12Messages(firstMessages);
      await runV12Turn(firstMessages, 0, {
        strategy,
        plan,
        lens,
        practice,
      });
    },
    [
      checkCredits,
      v12Bundle,
      v12Program,
      v12PreferredMasterId,
      v12Minutes,
      runV12Turn,
      awardKarma,
      startExplorationRow,
      updateOpenThread,
    ],
  );

  // Journal → Guide: arriving with ?entry=<id> opens a lived exploration of it.
  useEffect(() => {
    v12EntryLinkHandled.current = false;
  }, [entryParam]);

  useEffect(() => {
    if (!entryParam || v12EntryLinkHandled.current || lifeEntries.length === 0) return;
    const entry = lifeEntries.find((e) => e.id === entryParam);
    if (!entry) return;
    v12EntryLinkHandled.current = true;
    const text = [entry.title, entry.content?.slice(0, 700)].filter(Boolean).join("\n\n");
    void startV12Exploration({ text, entryId: entry.id, source: "entry" });
  }, [entryParam, lifeEntries, startV12Exploration]);

  const { detections, isDetecting, trackMessage, resetDetections, enabled: detectionEnabled } = useLiveDetection();

  /** Send one answer; advance the arc adaptively (thin answers hold the phase). */
  const handleV12Send = useCallback(
    async (content: string) => {
      if (!v12Plan || v12Streaming) return;
      const trimmed = content.trim();
      if (!trimmed) return;
      const userMsg: GuideMessage = { role: "user", content: trimmed };
      const next = [...v12Messages, userMsg];
      setV12Messages(next);
      const activeId = v12ExplorationIdRef.current;
      if (activeId) {
        appendExplorationMessage.mutate({ explorationId: activeId, role: "user", content: trimmed });
      }
      trackMessage("user", next.map((m) => ({ role: m.role, content: m.content })), next.length);
      const userTurns = next.filter((m) => m.role === "user").length;
      const thin =
        trimmed.length < 4 ||
        /^(i don'?t know|not sure|idk|skip|pass|nothing|no idea|maybe|i guess)/i.test(trimmed);
      const nextStep = thin ? v12StepIndex : Math.min(userTurns, v12Plan.steps.length - 1);
      setV12StepIndex(nextStep);
      await runV12Turn(next, nextStep);
    },
    [v12Plan, v12Messages, v12Streaming, v12StepIndex, runV12Turn, trackMessage, appendExplorationMessage],
  );

  const handleV12Retry = useCallback(() => {
    const last = v12LastTurnRef.current;
    if (!last || v12Streaming) return;
    void runV12Turn(last.messages, last.stepIndex);
  }, [runV12Turn, v12Streaming]);

  /** Finish: extract the insight (from the user's own words) and complete. */
  const handleV12Finish = useCallback(() => {
    if (!v12Plan || !v12Strategy) return;
    const draft = extractInsights({
      plan: v12Plan,
      messages: v12Messages
        .filter((m) => m.role !== "system")
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    });
    setV12Insight(draft);
    setV12View("summary");
    const activeId = v12ExplorationIdRef.current ?? v12ExplorationId;
    if (activeId) {
      completeExploration.mutate({
        explorationId: activeId,
        summary: draft.statement,
        metadata: {
          strategy: v12Strategy,
          plan: v12Plan,
          masterId: v12Lens?.id ?? null,
          yogaPath: v12Strategy.yogaPath,
          practice: v12Practice,
          programDay: v12Program ? { ...v12Program } : null,
          insight: draft,
        },
      });
    }
    // If this exploration was the day's program work, mark the program day.
    if (v12FromProgramRef.current && activeGuruProgram) {
      advanceGuruProgramDay.mutate(activeGuruProgram);
      setV12ProgramAdvanced(true);
      v12FromProgramRef.current = false;
    }
    // Tick the shared engine so Home/Journal freshness flows (no celebration screen).
    sessionCompleted.mutate();
  }, [
    v12Plan,
    v12Strategy,
    v12Messages,
    v12ExplorationId,
    v12Lens,
    v12Practice,
    v12Program,
    activeGuruProgram,
    advanceGuruProgramDay,
    completeExploration,
    sessionCompleted,
  ]);

  const handleV12SaveInsight = useCallback(() => {
    if (!v12Insight) return;
    saveInsight.mutate(
      {
        statement: v12Insight.statement,
        explanation: v12Insight.explanation,
        carry: v12Insight.carry,
        explorationId: v12ExplorationIdRef.current ?? v12ExplorationId ?? undefined,
        supportingEntryIds: v12EntryId ? [v12EntryId] : undefined,
      },
      { onSuccess: () => setV12InsightSaved(true) },
    );
  }, [v12Insight, v12ExplorationId, v12EntryId, saveInsight]);

  const handleV12SaveObservation = useCallback(() => {
    if (!v12Insight) return;
    saveObservation.mutate(
      {
        text: v12Insight.statement,
        explorationId: v12ExplorationIdRef.current ?? v12ExplorationId ?? undefined,
        methodId: v12Strategy?.modalityId,
      },
      { onSuccess: () => setV12ObsSaved(true) },
    );
  }, [v12Insight, v12ExplorationId, v12Strategy?.modalityId, saveObservation]);

  const handleV12Pause = useCallback(() => {
    setV12View("home");
    const activeId = v12ExplorationIdRef.current ?? v12ExplorationId;
    if (activeId && v12Plan && v12Strategy) {
      updateExploration.mutate({
        explorationId: activeId,
        metadata: {
          strategy: v12Strategy,
          plan: v12Plan,
          masterId: v12Lens?.id ?? null,
          yogaPath: v12Strategy.yogaPath,
          practice: v12Practice,
          programDay: v12Program ? { ...v12Program } : null,
        },
      });
    }
  }, [v12ExplorationId, v12Plan, v12Strategy, v12Lens, v12Practice, v12Program, updateExploration]);

  /** Resume a paused exploration exactly where it stopped. */
  const handleV12Resume = useCallback(
    (id: string) => {
      const row = v12Explorations.find((e) => e.id === id);
      if (!row) return;
      const modality = getModality(row.method_id) ?? EXPLORATION_MODALITIES[0];
      if (!modality) return;
      const meta = (row.metadata ?? {}) as Record<string, unknown>;
      const strategy =
        (meta.strategy as ExplorationStrategy | undefined) ??
        selectExploration({ text: row.title, ctx: v12Bundle, modalityId: row.method_id });
      const plan =
        (meta.plan as SessionPlan | undefined) ??
        buildSessionPlan(modality, { minutes: strategy.minutes });
      const lens = selectMasterLens({
        modality,
        family: strategy.family,
        yoga: strategy.yogaPath,
        text: row.title,
        ctx: v12Bundle,
        program: v12Program,
        preferredMasterId: row.master_id ?? (meta.masterId as string | undefined) ?? v12PreferredMasterId,
      });
      const practice =
        (meta.practice as GuidePracticeBridge | undefined) ?? buildPracticeBridge(lens, strategy.family);
      setV12Strategy(strategy);
      setV12Plan(plan);
      setV12Lens(lens);
      setV12Practice(practice);
      setV12StepIndex(0);
      setV12Messages([]);
      setV12Insight(null);
      setV12InsightSaved(false);
      setV12ObsSaved(false);
      setV12Crisis(false);
      setV12ExplorationId(row.id);
      v12ExplorationIdRef.current = row.id;
      setV12EntryId(row.entry_id ?? null);
      setV12ResumeId(row.id);
      setV12Resumed(false);
      setV12View("session");
    },
    [v12Explorations, v12Bundle, v12Program, v12PreferredMasterId],
  );

  // Load persisted transcript for a resumed exploration once.
  useEffect(() => {
    if (!v12ResumeId || v12Resumed || v12ResumeMessages.length === 0) return;
    const msgs: GuideMessage[] = v12ResumeMessages.map((m) => ({
      role: m.role,
      content: m.content,
      speakerId: (m.metadata?.speakerId as string | null) ?? null,
    }));
    setV12Messages(msgs);
    const userTurns = msgs.filter((m) => m.role === "user").length;
    setV12StepIndex(Math.max(0, Math.min(userTurns, (v12Plan?.steps.length ?? 1) - 1)));
    setV12Resumed(true);
  }, [v12ResumeId, v12Resumed, v12ResumeMessages, v12Plan]);

  /** Switch the lineage voice without losing the conversation. */
  const handleV12MasterPicked = useCallback(
    (id: string) => {
      setV12PreferredMasterId(id);
      const family = v12Strategy?.family ?? "observation";
      const modality = v12Strategy ? getModality(v12Strategy.modalityId) : undefined;
      const lens = selectMasterLens({
        modality,
        family,
        yoga: v12Strategy?.yogaPath,
        ctx: v12Bundle,
        program: v12Program,
        preferredMasterId: id,
        crisis: v12Crisis,
      });
      setV12Lens(lens);
      setV12Practice(buildPracticeBridge(lens, family));
      const activeId = v12ExplorationIdRef.current ?? v12ExplorationId;
      if (activeId) {
        updateExploration.mutate({
          explorationId: activeId,
          masterId: lens?.id ?? null,
          metadata: {
            strategy: v12Strategy,
            plan: v12Plan,
            masterId: lens?.id ?? null,
            yogaPath: v12Strategy?.yogaPath,
            practice: buildPracticeBridge(lens, family),
            programDay: v12Program ? { ...v12Program } : null,
          },
        });
      }
    },
    [v12Strategy, v12Bundle, v12Program, v12Crisis, v12ExplorationId, v12Plan, updateExploration],
  );

  const handleV12ExploreEntry = useCallback(() => {
    const entry = lifeEntries[0];
    if (!entry) return;
    const text = [entry.title, entry.content?.slice(0, 700)].filter(Boolean).join("\n\n");
    void startV12Exploration({ text, entryId: entry.id, source: "entry" });
  }, [lifeEntries, startV12Exploration]);

  const handleV12ExploreProgram = useCallback(() => {
    if (!v12Program) return;
    const theme = v12Program.dailyOverview ?? v12Program.description;
    const text = [
      `I am on day ${v12Program.day} of ${v12Program.totalDays} in "${v12Program.title}".`,
      theme ? `Today's theme: ${theme}` : "",
      "I want to explore what this day is asking of me.",
    ]
      .filter(Boolean)
      .join("\n");
void startV12Exploration({ text, masterId: v12Program.guruId, programDay: true });
    }, [v12Program, startV12Exploration]);

  const handleV12RevisitDiscovery = useCallback(
    (statement: string) => {
      const text = `I want to revisit something I noticed before, from a new angle: "${statement}"`;
      void startV12Exploration({ text, source: "insight" });
    },
    [startV12Exploration],
  );

  const handleV12OpenMasterPath = useCallback(() => {
    const id = v12Lens?.id ?? v12PreferredMasterId;
    navigate(id ? `/app/masters?guru=${encodeURIComponent(id)}` : "/app/masters");
  }, [navigate, v12Lens, v12PreferredMasterId]);

  const handleV12OpenProgram = useCallback(() => {
    navigate("/app/programs");
  }, [navigate]);

  const v12Modality = v12Strategy ? getModality(v12Strategy.modalityId) : undefined;
  
  const currentQuickSpeakerRef = useRef<string | null>(null);
  const currentSessionSpeakerRef = useRef<string | null>(null);
  // Map of session-message index → guest speaker id (null = Elder).
  const [sessionSpeakerMap, setSessionSpeakerMap] = useState<Record<number, string | null>>({});
  const activeMode = resolveGuideMode(urlMode) || urlMode || "auto";
  const lastUserQuickText = useMemo(() => {
    for (let i = quickMessages.length - 1; i >= 0; i--) {
      if (quickMessages[i].role === "user" && !quickMessages[i].content.startsWith("(silent")) {
        return quickMessages[i].content;
      }
    }
    return "";
  }, [quickMessages]);

  useEffect(() => {
    if (activeMode === "auto") return;
    const startedAt = Date.now();
    return () => {
      recordModeDuration(activeMode, Date.now() - startedAt);
    };
  }, [activeMode]);

  useEffect(() => {
    saveQuickChat(quickMessages);
  }, [quickMessages]);

  const prevStreamingRef = useRef(false);
  useEffect(() => {
    if (prevStreamingRef.current && !quickStreaming) {
      const last = [...quickMessages].reverse().find((m) => m.role === "assistant" && m.content.trim());
      if (last) rememberInsight(last.content, activeMode);
    }
    prevStreamingRef.current = quickStreaming;
  }, [quickStreaming, quickMessages, activeMode]);
  const [frameworkSheetOpen, setFrameworkSheetOpen] = useState(false);
  const [aiInitiated, setAiInitiated] = useState(false);
  const sessionStartedRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const quickMessagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Inline-widget completion tracking — keyed by message index → set of completed raw tags.
  const [widgetCompleted, setWidgetCompleted] = useState<Record<number, Set<string>>>({});

  const stateRef = useRef(state);
  stateRef.current = state;

  // Loop Reveal — show cinematic overlay the FIRST time a loop ID appears for this user.
  const [revealedLoop, setRevealedLoop] = useState<DetectedLoop | null>(null);
  const revealedShownRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!detections.length) return;
    const seen = getSeenLoops();
    for (const det of detections) {
      for (const loop of det.loops) {
        if (seen.has(loop.id)) continue;
        if (revealedShownRef.current.has(loop.id)) continue;
        revealedShownRef.current.add(loop.id);
        markLoopSeen(loop.id);
        setRevealedLoop(loop);
        return;
      }
    }
  }, [detections]);


  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setAuthUserId(user.id);
        const { data: profile } = await supabase
          .from("profiles")
          .select("display_name, bio")
          .eq("user_id", user.id)
          .single();
        setUserName(profile?.display_name || "friend");
        // Parse language preference from bio JSON
        if (profile?.bio) {
          try {
            const prefs = JSON.parse(profile.bio);
            if (prefs.language) setUserLanguage(prefs.language);
          } catch { /* bio is plain text, keep default "en" */ }
        }
      }
    })();
  }, []);

  useEffect(() => {
    if (!slot || !state.matches("idle") || sessionStartedRef.current) return;
    // Wait for theme data to load so we have a valid themeId
    const resolvedThemeId = themeId || themeData?.theme?.id || "";
    // If themeId not in URL and themeData not yet loaded, wait
    if (!themeId && !themeData?.theme?.id) return;
    sessionStartedRef.current = true;
    const themeName = themeData?.theme?.title || "self-awareness";
    send({ type: "START_SESSION", timeSlot: slot, themeId: resolvedThemeId, themeName });
  }, [slot, themeId, state.value, themeData, send]);

  const isStarting = state.matches("starting");
  useEffect(() => {
    if (isStarting && state.context.timeSlot) {
      createSession.mutate(
        { timeSlot: state.context.timeSlot, themeId: state.context.themeId || "" },
        {
          onSuccess: (session) => send({ type: "SESSION_CREATED", sessionId: session.id }),
          onError: (err: Error) => {
            send({ type: "ERROR", message: err.message });
            consciousFromError(err, "somethingSlipped");
          },
        }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStarting]);

  const isActive = state.matches("active");
  const sessionId = state.context.sessionId;
  const messageCount = state.context.messages.length;
  const firstMessageInjected = useRef(false);

  // Ref for triggerAIResponse to avoid forward-reference issues
  const triggerAIResponseRef = useRef<(msgs: Array<{ role: string; content: string }>) => Promise<string>>();

  // Trigger blessing once when session becomes active and a Master is present.
  useEffect(() => {
    if (!isActive || !sessionId || blessingShownRef.current) return;
    if (!masterContext) return;
    blessingShownRef.current = true;
    setShowBlessing(true);
  }, [isActive, sessionId, masterContext]);

  // Inject session flow's first message when session becomes active.
  // Wait for blessing to finish (if any) before posting the first message.
  useEffect(() => {
    if (!isActive || !sessionId || messageCount !== 0 || firstMessageInjected.current) return;
    if (showBlessing) return;
    if (!sessionFlow.firstMessage) {
      triggerAIResponseRef.current?.([]);
      return;
    }

    firstMessageInjected.current = true;
    saveMessage.mutate({ sessionId, role: "assistant", content: sessionFlow.firstMessage });
    send({ type: "START_STREAMING" });
    send({ type: "STREAM_DELTA", content: sessionFlow.firstMessage });
    send({ type: "STREAM_DONE" });
  }, [isActive, sessionId, messageCount, sessionFlow.firstMessage, send, saveMessage, showBlessing]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.context.messages]);

  useEffect(() => {
    quickMessagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [quickMessages]);

  // Auto-trigger AI first message when coming from engine suggestion (urlMode or aiContext present)
  useEffect(() => {
    if (aiInitiated) return;
    if (!userName) return; // wait for userName to load
    if (slot) return; // slot-based sessions handle their own first message
    if (!(urlMode || urlContext)) return; // only for engine-suggested entries
    if (!checkCredits("AI guide session")) return;

    setAiInitiated(true);
    setQuickStreaming(true);

    streamChat({
      messages: [],
      timeSlot: "general",
      themeName: themeData?.theme?.title || "general guidance",
      userName,
      mode: activeMode,
      aiContext: buildAiContext(urlContext),
      language: userLanguage,
      master: masterContext,
      onSpeakerChange: (id) => {
        currentQuickSpeakerRef.current = id;
        setQuickMessages((prev) => {
          // Start a NEW assistant bubble whenever the speaker changes mid-stream.
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && (last.content?.length ?? 0) > 0) {
            return [...prev, { role: "assistant", content: "", speakerId: id }];
          }
          if (last?.role === "assistant") {
            const updated = [...prev];
            updated[updated.length - 1] = { ...last, speakerId: id };
            return updated;
          }
          return [...prev, { role: "assistant", content: "", speakerId: id }];
        });
      },
      onDelta: (raw) => {
        const delta = cinematic.feed(raw);
        if (!delta) return;
        setQuickMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant") {
            const updated = [...prev];
            updated[updated.length - 1] = { ...last, content: `${last.content}${delta}` };
            return updated;
          }
          return [...prev, { role: "assistant", content: delta, speakerId: currentQuickSpeakerRef.current }];
        });
      },
      onDone: () => setQuickStreaming(false),
      onError: (error) => {
        setQuickStreaming(false);
        if (error === "insufficient_credits") { handleInsufficientCredits(); return; }
        consciousFromError(new Error(error), "aiQuiet");
      },
    });
  }, [userName, urlMode, urlContext, slot, aiInitiated, activeMode, streamChat, themeData?.theme?.title, buildAiContext]);

  const triggerAIResponse = useCallback(
    async (chatMessages: Array<{ role: string; content: string }>) => {
      send({ type: "START_STREAMING" });
      let fullResponse = "";
      const currentState = stateRef.current;

      // Build session flow context for the AI
      const lastUserMessage = [...chatMessages].reverse().find((message) => message.role === "user")?.content;
      const sessionAiContext = buildAiContext(
        sessionFlow.systemPrompt
          ? `${sessionFlow.systemPrompt}\n\nCURRENT PHASE: ${sessionFlow.phase}\nAdapt your response to this phase.`
          : urlContext,
        lastUserMessage,
      );

      await streamChat({
        messages: chatMessages,
        timeSlot: currentState.context.timeSlot || "morning",
        themeName: currentState.context.themeName || "self-awareness",
        userName,
        mode: activeMode,
        aiContext: sessionAiContext,
        language: userLanguage,
        master: masterContext,
        onSpeakerChange: (id) => {
          // If a guest takes over (or hands back) mid-stream, start a NEW
          // assistant bubble so the speaker label sits above only their words.
          const msgs = stateRef.current.context.messages;
          const last = msgs[msgs.length - 1];
          if (last?.role === "assistant" && (last.content?.length ?? 0) > 0) {
            const sid = stateRef.current.context.sessionId;
            if (sid && fullResponse) {
              saveMessage.mutate({ sessionId: sid, role: "assistant", content: fullResponse });
            }
            fullResponse = "";
            send({ type: "START_STREAMING" });
            const newIdx = stateRef.current.context.messages.length - 1;
            setSessionSpeakerMap((prev) => ({ ...prev, [newIdx]: id }));
          } else {
            const idx = msgs.length - 1;
            if (idx >= 0) setSessionSpeakerMap((prev) => ({ ...prev, [idx]: id }));
          }
          currentSessionSpeakerRef.current = id;
        },
        onDelta: (raw) => {
          const text = cinematic.feed(raw);
          if (!text) return;
          fullResponse += text;
          send({ type: "STREAM_DELTA", content: text });
        },
        onDone: () => {
          send({ type: "STREAM_DONE" });
          const sid = stateRef.current.context.sessionId;
          if (sid && fullResponse) {
            saveMessage.mutate({ sessionId: sid, role: "assistant", content: fullResponse });
          }
        },
        onError: (error) => {
          if (error === "insufficient_credits") {
            send({ type: "ERROR", message: "Credits required" });
            handleInsufficientCredits();
            return;
          }
          send({ type: "ERROR", message: error });
          consciousFromError(new Error(error), "aiQuiet");
        },
      });
      return fullResponse;
    },
    [userName, streamChat, send, saveMessage, activeMode, urlContext, handleInsufficientCredits, sessionFlow.systemPrompt, sessionFlow.phase, buildAiContext]
  );

  // Keep ref in sync
  triggerAIResponseRef.current = triggerAIResponse;

  /**
   * Inline-widget event handler — called when a Guide widget completes or is skipped.
   * Records completion (so the widget freezes) and sends a synthetic user note back
   * to Guide so it can continue the conversation naturally with the result.
   */
  const handleWidgetEvent = useCallback(
    async (messageIdx: string | number, result: WidgetResult | null, raw: string) => {
      const idx = Number(messageIdx);
      // Mark the raw tag as completed so widget shows its frozen state on re-render.
      setWidgetCompleted((prev) => {
        const next = { ...prev };
        const set = new Set(next[idx] ?? []);
        set.add(raw);
        next[idx] = set;
        return next;
      });

      if (state.context.isStreaming) return;
      const note = result
        ? `(practice complete) ${result.summary}`
        : `(practice skipped)`;
      send({ type: "ADD_USER_MESSAGE", content: note });
      const sid = state.context.sessionId;
      if (sid) saveMessage.mutate({ sessionId: sid, role: "user", content: note });

      const chatMessages = [
        ...stateRef.current.context.messages
          .filter((m) => m.content.trim())
          .map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: note },
      ];
      await triggerAIResponse(chatMessages);
    },
    [state.context.isStreaming, state.context.sessionId, send, saveMessage, triggerAIResponse]
  );

  const sendQuickText = useCallback(async (rawText: string) => {
    const text = rawText.trim();
    if (!text || quickStreaming) return;
    const nextMessages = [...quickMessages, { role: "user" as const, content: text }];
    setQuickMessages(nextMessages);
    setQuickStreaming(true);
    setMasterSwitchNotice(null);
    const switchNote =
      masterSwitchPending && masterContext?.name
        ? `The user just switched the guiding voice to ${masterContext.name}. Acknowledge the shift gracefully in one short sentence, then continue.`
        : "";
    if (masterSwitchPending) setMasterSwitchPending(false);
    // Track for live detection
    trackMessage("user", nextMessages, nextMessages.length);
    // Award karma for chatting + scan for breakthroughs (silent if short)
    awardKarma.mutate({ source: "ai_chat", silent: true, metadata: { mode: activeMode } });
    detectAndAwardBreakthroughs(text, awardKarma, "guide_chat");

    await streamChat({
      messages: nextMessages,
      timeSlot: "general",
      themeName: themeData?.theme?.title || "general guidance",
      userName,
      mode: activeMode,
      aiContext: [buildAiContext(urlContext, text), switchNote].filter(Boolean).join("\n\n") || undefined,
      language: userLanguage,
      master: masterContext,
      onSpeakerChange: (id) => {
        currentQuickSpeakerRef.current = id;
        setQuickMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && (last.content?.length ?? 0) > 0) {
            return [...prev, { role: "assistant", content: "", speakerId: id }];
          }
          if (last?.role === "assistant") {
            const updated = [...prev];
            updated[updated.length - 1] = { ...last, speakerId: id };
            return updated;
          }
          return [...prev, { role: "assistant", content: "", speakerId: id }];
        });
      },
      onDelta: (raw) => {
        const delta = cinematic.feed(raw);
        if (!delta) return;
        setQuickMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant") {
            const updated = [...prev];
            updated[updated.length - 1] = { ...last, content: `${last.content}${delta}` };
            return updated;
          }
          return [...prev, { role: "assistant", content: delta, speakerId: currentQuickSpeakerRef.current }];
        });
      },
      onDone: () => {
        setQuickStreaming(false);
      },
      onError: (error) => {
        setQuickStreaming(false);
        if (error === "insufficient_credits") { handleInsufficientCredits(); return; }
        consciousFromError(new Error(error), "aiQuiet");
      },
    });
  }, [quickStreaming, quickMessages, streamChat, themeData?.theme?.title, userName, activeMode, handleInsufficientCredits, urlContext, buildAiContext, masterSwitchPending, masterContext]);

  const handleQuickSend = useCallback(async () => {
    const text = quickInput.trim();
    if (!text || quickStreaming) return;
    setQuickInput("");
    await sendQuickText(text);
  }, [quickInput, quickStreaming, sendQuickText]);

  // Voice send for quick chat (no session)
  const handleQuickVoiceSend = useCallback(async (text: string): Promise<string> => {
    const nextMessages = [...quickMessages, { role: "user" as const, content: text }];
    setQuickMessages(nextMessages);
    setQuickStreaming(true);

    let fullResponse = "";
    await new Promise<void>((resolve) => {
      streamChat({
        messages: nextMessages,
        timeSlot: "general",
        themeName: themeData?.theme?.title || "general guidance",
        userName,
        mode: activeMode,
        aiContext: buildAiContext(urlContext, text),
        language: userLanguage,
        master: masterContext,
        onDelta: (raw) => {
          const delta = cinematic.feed(raw);
          if (!delta) return;
          fullResponse += delta;
          setQuickMessages((prev) => {
            const last = prev[prev.length - 1];
            if (last?.role === "assistant") {
              const updated = [...prev];
              updated[updated.length - 1] = { ...last, content: `${last.content}${delta}` };
              return updated;
            }
            return [...prev, { role: "assistant", content: delta }];
          });
        },
        onDone: () => {
          setQuickStreaming(false);
          resolve();
        },
        onError: (error) => {
          setQuickStreaming(false);
          if (error === "insufficient_credits") { handleInsufficientCredits(); }
          resolve();
        },
      });
    });

    return fullResponse;
  }, [quickMessages, streamChat, themeData?.theme?.title, userName, activeMode, urlContext, handleInsufficientCredits, buildAiContext]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || state.context.isStreaming) return;
    if (!checkCredits()) return;
    setInput("");
    send({ type: "ADD_USER_MESSAGE", content: text });
    if (state.context.sessionId) {
      saveMessage.mutate({ sessionId: state.context.sessionId, role: "user", content: text });
    }
    const chatMessages = [
      ...state.context.messages.filter((m) => m.content.trim()).map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: text },
    ];
    // Track for live detection
    trackMessage("user", chatMessages, state.context.messages.length + 1);
    await triggerAIResponse(chatMessages);
  };

  const handleVoiceSend = useCallback(async (text: string): Promise<string> => {
    send({ type: "ADD_USER_MESSAGE", content: text });
    const currentState = stateRef.current;
    if (currentState.context.sessionId) {
      saveMessage.mutate({ sessionId: currentState.context.sessionId, role: "user", content: text });
    }
    const chatMessages = [
      ...currentState.context.messages.filter((m) => m.content.trim()).map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: text },
    ];

    let fullResponse = "";
    await new Promise<void>((resolve) => {
      send({ type: "START_STREAMING" });
      streamChat({
        messages: chatMessages,
        timeSlot: currentState.context.timeSlot || "morning",
        themeName: currentState.context.themeName || "self-awareness",
        userName,
        mode: activeMode,
        aiContext: buildAiContext(urlContext, text),
        language: userLanguage,
        master: masterContext,
        onSpeakerChange: (id) => {
          const msgs = stateRef.current.context.messages;
          const last = msgs[msgs.length - 1];
          if (last?.role === "assistant" && (last.content?.length ?? 0) > 0) {
            const sid = stateRef.current.context.sessionId;
            if (sid && fullResponse) {
              saveMessage.mutate({ sessionId: sid, role: "assistant", content: fullResponse });
            }
            fullResponse = "";
            send({ type: "START_STREAMING" });
            const newIdx = stateRef.current.context.messages.length - 1;
            setSessionSpeakerMap((prev) => ({ ...prev, [newIdx]: id }));
          } else {
            const idx = msgs.length - 1;
            if (idx >= 0) setSessionSpeakerMap((prev) => ({ ...prev, [idx]: id }));
          }
          currentSessionSpeakerRef.current = id;
        },
        onDelta: (raw) => {
          const t = cinematic.feed(raw);
          if (!t) return;
          fullResponse += t;
          send({ type: "STREAM_DELTA", content: t });
        },
        onDone: () => {
          send({ type: "STREAM_DONE" });
          const sid = stateRef.current.context.sessionId;
          if (sid && fullResponse) {
            saveMessage.mutate({ sessionId: sid, role: "assistant", content: fullResponse });
          }
          resolve();
        },
        onError: (error) => {
          if (error === "insufficient_credits") { handleInsufficientCredits(); }
          send({ type: "ERROR", message: error });
          resolve();
        },
      });
    });

    return fullResponse;
  }, [userName, streamChat, send, saveMessage, activeMode, urlContext, handleInsufficientCredits, buildAiContext]);

  const handleEndSession = async () => {
    send({ type: "END_SESSION" });

    // Always run post-session side effects + show Namaste screen,
    // regardless of whether a DB session row exists (quick chats, journey
    // sessions without created session, etc. should still get closure).
    const runPostSessionEffects = () => {
      sessionCompleted.mutate();
      const practiceType = slot === "morning" ? "observation" : slot === "evening" ? "witnessing" : "self_inquiry";
      evaluatePractice.mutate({ practice: practiceType, qualityScore: 0.6 }, {
        onSuccess: (eval_result) => {
          setLevelEvaluation(eval_result);
          activateSpecialties.mutate();
        },
      });
      const gateSlot = slot === "morning" ? "morning" : slot === "evening" ? "evening" : slot === "night" ? "night" : "midday";
      completeGate.mutate({ gate: gateSlot });
      checkRotation();
      setShowCelebration(true);
    };

    if (state.context.sessionId) {
      endSession.mutate(state.context.sessionId, {
        onSuccess: () => {
          send({ type: "SESSION_ENDED" });
          runPostSessionEffects();
        },
        onError: () => {
          // Don't block the user from closure if the DB write fails.
          send({ type: "SESSION_ENDED" });
          runPostSessionEffects();
        },
      });
    } else {
      send({ type: "SESSION_ENDED" });
      runPostSessionEffects();
    }
  };

  // Compute the next slot in the day's rhythm so we can always
  // prime the user for their next session after one completes.
  const nextSlot = useMemo<TimeSlot | null>(() => {
    const order: TimeSlot[] = ["morning", "midday", "evening", "night"];
    const current = (slot as TimeSlot) || getSlotConfig("morning")!.slot;
    const idx = order.indexOf(current);
    if (idx === -1 || idx === order.length - 1) return null; // night is last
    return order[idx + 1];
  }, [slot]);

  const handleCelebrationDone = useCallback(() => {
    setShowCelebration(false);
    setSessionSpeakerMap({});

    // Fire-and-forget: compose the next-session preview in the background and
    // write it directly into today's daily_themes row so the Home screen
    // refreshes with the new theme + wisdom + reasoning + explore the moment
    // the user lands back on it.
    if (nextSlot) {
      const lastAssistant = [...(state.context.messages || [])]
        .reverse()
        .find((m) => m.role === "assistant");
      const insight =
        lastSessionInsight || lastAssistant?.content?.slice(0, 240) || "";
      const slotForCall = nextSlot;
      const justCompleted = (slot as TimeSlot) ?? null;
      const guruForCall = urlGuruId || activeGuruProgram?.guru_id || null;

      (async () => {
        try {
          const { data, error } = await supabase.functions.invoke(
            "next-session-preview",
            {
              body: {
                nextSlot: slotForCall,
                justCompletedSlot: justCompleted,
                currentGuruId: guruForCall,
                lastInsight: insight,
              },
            },
          );
          if (error || !data) return;

          // The backend now persists the refreshed theme payload itself,
          // so Home only needs a cache bust to render the new row.
          refreshTheme();
        } catch (e) {
          console.warn("next-session-preview background error", e);
        }
      })();
    }

    // Broad invalidation so Home tab reflects the just-completed session
    // (foundation progress, daily ritual, theme, suggestions, streak, karma).
    try {
      queryClient.invalidateQueries();
    } catch {}

    send({ type: "RESET" });

    // If we're inside a multi-step spiral with more steps queued,
    // hand control back to the orchestrator. It will show the
    // StepOrbTransition (orb + toast) and route to the next block.
    if (isSpiralActive && spiralStep < spiralTotal) {
      try {
        completeSpiralStep();
        return;
      } catch (e) {
        console.warn("[guide] completeSpiralStep failed", e);
      }
    }

    navigate("/app");
  }, [
    send,
    navigate,
    nextSlot,
    slot,
    urlGuruId,
    activeGuruProgram?.guru_id,
    lastSessionInsight,
    state.context.messages,
    refreshTheme,
    isSpiralActive,
    spiralStep,
    spiralTotal,
    completeSpiralStep,
  ]);

  const handleBeginNextSession = useCallback(
    (chosenGuruId: string) => {
      setSessionSpeakerMap({});
      send({ type: "RESET" });
      if (!nextSlot) {
        navigate("/app");
        return;
      }
      const params = new URLSearchParams();
      params.set("slot", nextSlot);
      if (chosenGuruId) params.set("guruId", chosenGuruId);
      navigate(`/app/guide?${params.toString()}`);
    },
    [send, navigate, nextSlot],
  );

  const handleSkipNextSession = useCallback(() => {
    setSessionSpeakerMap({});
    send({ type: "RESET" });
    navigate("/app");
  }, [send, navigate]);

  // Celebration screen (Namaste flash) — auto advances to NextSessionReady
  if (showCelebration) {
    // Get last assistant message as insight
    const lastAssistant = [...(state.context.messages || [])].reverse().find(m => m.role === "assistant");
    const insight = lastAssistant?.content?.split(".")[0]?.trim();

    return (
      <>
        <SessionComplete
          streak={streak + 1}
          insight={insight && insight.length < 120 ? insight : undefined}
          nextSlotLabel={nextSlot ? getSlotConfig(nextSlot).label : null}
          onDone={handleCelebrationDone}
        />
        
      </>
    );
  }

  // Rich "Next Session Ready" preview is now delivered via the notification
  // bar (background composition) rather than a blocking screen.

  // No session — show direct chat
  // ── GUIDE V12 — the inner exploration experience (default /app/guide entry) ──
  // Preserves every legacy flow: slot sessions, urlMode/urlContext quick chats
  // and the Elder quick-chat surface stay exactly as they were.
  if (state.matches("idle") && !slot && !urlMode && !urlContext && v12Entry) {
    if (v12View === "session" && v12Strategy && v12Plan) {
      return (
        <>
          <GuideSessionView
            key={v12ExplorationId ?? `new-${v12StartedAt.current}`}
            title={v12Modality?.name ?? "Exploration"}
            sanskrit={v12Modality?.sanskrit}
            familyLabel={getFamily(v12Strategy.family).label}
            plan={v12Plan}
            stepIndex={v12StepIndex}
            messages={v12Messages}
            streaming={v12Streaming}
            crisis={v12Crisis}
            failed={v12Failed}
            modality={v12Modality}
            master={v12Lens}
            program={v12Program && v12Lens?.id === v12Program.guruId ? v12Program : null}
            onSend={(text) => { void handleV12Send(text); }}
            onChoose={(choice) => { void handleV12Send(choice); }}
            onPause={handleV12Pause}
            onFinish={handleV12Finish}
            onRetry={handleV12Retry}
            onOpenSilence={() => setSilentSitOpen(true)}
            onShareCanvas={(note) => { void handleV12Send(note); }}
            onChangeMaster={v12Crisis ? undefined : () => setMasterPickerOpen(true)}
            onWidgetComplete={(result) => {
              void handleV12Send(result ? `(practice complete) ${result.summary}` : "(practice skipped)");
            }}
          />
          <SilentSit
            open={silentSitOpen}
            onClose={() => setSilentSitOpen(false)}
            master={
              v12Lens
                ? { id: v12Lens.id, name: v12Lens.name, tradition: v12Lens.tradition }
                : activeMaster
                  ? { id: activeMaster.id, name: activeMaster.name, tradition: activeMaster.path || activeMaster.category }
                  : null
            }
            masterImage={v12Lens?.image ?? (activeMaster ? (MASTER_IMAGES[activeMaster.id] || activeMaster.image) : undefined)}
            themeTitle={themeData?.theme?.title}
            themeDescription={themeData?.theme?.description}
            language={userLanguage}
            durationSec={120}
          />
          <MasterPicker
            open={masterPickerOpen}
            onOpenChange={setMasterPickerOpen}
            onPick={handleV12MasterPicked}
          />
        </>
      );
    }

    if (v12View === "summary" && v12Insight) {
      return (
        <>
          <SessionSummary
            draft={v12Insight}
            modalityName={v12Modality?.name ?? "Exploration"}
            minutes={Math.max(1, v12Plan?.minutes ?? 1)}
            saving={saveInsight.isPending}
            saved={v12InsightSaved}
            master={v12Lens}
            practice={v12Practice}
program={v12Program}
            programCompletedToday={v12ProgramAdvanced}
            onSaveInsight={handleV12SaveInsight}
            onSaveObservation={handleV12SaveObservation}
            observationSaved={v12ObsSaved}
            onOpenMaster={handleV12OpenMasterPath}
            onOpenProgram={handleV12OpenProgram}
            onStartNext={(modalityId) => { void startV12Exploration({ modalityId }); }}
            onOpenJournal={() => navigate("/app/journal/insights")}
            onAnother={() => {
              setV12View("home");
              setV12Strategy(null);
              setV12Plan(null);
              setV12ExplorationId(null);
              v12ExplorationIdRef.current = null;
              setV12EntryId(null);
              setV12ResumeId(null);
            }}
            onClose={() => {
              setV12View("home");
              setV12Strategy(null);
              setV12Plan(null);
              setV12ExplorationId(null);
              v12ExplorationIdRef.current = null;
              setV12EntryId(null);
              setV12ResumeId(null);
            }}
          />
          <MasterPicker
            open={masterPickerOpen}
            onOpenChange={setMasterPickerOpen}
            onPick={handleV12MasterPicked}
          />
        </>
      );
    }

    return (
      <>
        <GuideHome
          userName={userName || null}
          suggestions={v12Suggestions}
          threads={openThreads}
          discoveries={v12Discoveries}
          history={v12Explorations.map((e) => ({ id: e.id, title: e.title, createdAt: e.created_at, status: e.status }))}
          explorationCount={v12Explorations.length}
          program={v12Program}
          selectedMaster={v12Suggestions[0]?.master ?? null}
          recentEntry={
            lifeEntries[0]
              ? {
                  id: lifeEntries[0].id,
                  title: lifeEntries[0].title ?? null,
                  content: lifeEntries[0].content,
                  createdAt: lifeEntries[0].created_at,
                }
              : null
          }
          loading={false}
          duration={v12Minutes}
          onDurationChange={setV12Minutes}
          onSubmit={(text) => { void startV12Exploration({ text }); }}
          onPickFamily={(family) => {
            setBrowserFamily(family);
            setBrowserOpen(true);
          }}
          onPickModality={(modalityId) => { void startV12Exploration({ modalityId }); }}
          onContinueThread={(thread) => { void startV12Exploration({ thread }); }}
          onResumeExploration={handleV12Resume}
          onExploreRecentEntry={handleV12ExploreEntry}
          onOpenProgram={handleV12OpenProgram}
          onExploreProgram={handleV12ExploreProgram}
          onOpenMasters={() => navigate("/app/masters")}
          onOpenMasterPicker={() => setMasterPickerOpen(true)}
          onOpenDiscoveries={() => navigate("/app/journal/insights")}
          onRevisitDiscovery={handleV12RevisitDiscovery}
          onOpenHistory={() => { /* history opens from the trigger rendered below */ }}
          onQuietSpace={() => setSilentSitOpen(true)}
          dailyNudge={dailyNudge}
          onStartNudge={(modeId) => {
            const params = new URLSearchParams(searchParams);
            params.set("mode", modeId);
            navigate(`/app/guide?${params.toString()}`);
          }}
        />
        {browserOpen && (
          <ExplorationBrowser
            initialFamily={browserFamily}
            onPick={(modalityId) => {
              setBrowserOpen(false);
              void startV12Exploration({ modalityId });
            }}
            onClose={() => setBrowserOpen(false)}
          />
        )}
        <SilentSit
          open={silentSitOpen}
          onClose={() => setSilentSitOpen(false)}
          master={
            v12Lens
              ? { id: v12Lens.id, name: v12Lens.name, tradition: v12Lens.tradition }
              : activeMaster
                ? { id: activeMaster.id, name: activeMaster.name, tradition: activeMaster.path || activeMaster.category }
                : null
          }
          masterImage={v12Lens?.image ?? (activeMaster ? (MASTER_IMAGES[activeMaster.id] || activeMaster.image) : undefined)}
          themeTitle={themeData?.theme?.title}
          themeDescription={themeData?.theme?.description}
          language={userLanguage}
          durationSec={60}
        />
        <GuideHistory />
        <MasterPicker
          open={masterPickerOpen}
          onOpenChange={setMasterPickerOpen}
          onPick={(id) => {
            setV12PreferredMasterId(id);
            const picked = GURUS.find((g) => g.id === id);
            if (picked) {
              setMasterSwitchNotice(picked.name);
              setMasterSwitchPending(true);
            }
            setMasterPickerOpen(false);
          }}
        />
      </>
    );
  }

  // No session (legacy Elder quick-chat) — still shown for urlMode/urlContext entries.
  if (state.matches("idle") && !slot) {
    const bgImage = (activeMaster && MASTER_IMAGES[activeMaster.id]) || activeMaster?.image || krishnaImg;
    return (
      <>
        {/* Master portrait background — soft, immersive */}
        {bgImage && (
          <div
            aria-hidden
            className="fixed inset-0 z-10 pointer-events-none"
            style={{
              backgroundImage: `url(${bgImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              opacity: 0.22,
              filter: "blur(2px)",
            }}
          />
        )}
        {bgImage && (
          <div
            aria-hidden
            className="fixed inset-0 z-10 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 0%, hsl(var(--background)/0.55) 55%, hsl(var(--background)) 100%)",
            }}
          />
        )}
      <div className="fixed top-12 md:top-14 left-0 right-0 bottom-[6.5rem] z-30 flex flex-col overflow-hidden">

        <div className="relative flex flex-col flex-1 w-full max-w-3xl mx-auto px-4 md:px-6 pt-3 md:pt-4 pb-2 overflow-hidden lg:max-w-5xl">
        {/* Header — consistent with other pages */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="pb-2 flex items-center justify-between gap-2 shrink-0"
        >
          <div className="hidden md:block min-w-0">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-2 tracking-tight">Guide</h1>
            <p className="text-muted-foreground font-body text-lg">Ask anything, anytime</p>
          </div>
          <div className="flex items-center gap-1.5 md:gap-2 ml-auto shrink-0">
            {quickMessages.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuickStreaming(false);
                  // Always show Namaste closure screen, even for quick chats
                  handleEndSession();
                  setQuickMessages([]);
                }}
                className="rounded-full font-display text-[11px] md:text-xs glass-subtle border-border/30 hover:border-destructive/30 hover:text-destructive px-2.5 md:px-3"
              >
                <Square className="w-3 h-3 mr-1" />
                End
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/app/guide/voice")}
              className="rounded-full font-display text-[11px] md:text-xs glass-subtle border-border/30 hover:border-primary/40 px-2.5 md:px-3"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              Voice guide
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMasterPickerOpen(true)}
              className="rounded-full font-display text-[11px] md:text-xs glass-subtle border-border/30 hover:border-primary/40 px-2.5 md:px-3"
            >
              <Users className="w-3 h-3 mr-1" />
              Masters
            </Button>
            {/* Mode card picker trigger */}
            <button
              type="button"
              onClick={() => setModePickerOpen(true)}
              className="inline-flex max-w-[46vw] items-center gap-1.5 rounded-full border border-border/30 bg-background/60 px-2.5 py-1.5 font-display text-[11px] text-foreground glass-subtle transition-colors hover:border-primary/40 md:max-w-none md:px-3 md:text-xs"
              aria-haspopup="dialog"
            >
              {(() => {
                const Icon = activeMode === "auto" ? Sparkles : modeIcon(activeMode);
                return <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />;
              })()}
              <span className="truncate">
                {activeMode === "auto"
                  ? `Auto · ${GUIDE_MODES.length} modes`
                  : findMode(activeMode)?.label || activeMode}
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground" />
            </button>
            <button
              type="button"
              onClick={() => setExtrasOpen(true)}
              aria-label="Your Guide space — saved, journeys, insights, outcomes"
              title="Your space: journeys, saved, insights, outcomes"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/30 bg-background/60 px-2.5 py-1.5 font-display text-[11px] text-foreground glass-subtle transition-colors hover:border-primary/40 md:px-3 md:text-xs"
            >
              <Bookmark className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">Your space</span>
            </button>
            <ModeCardPicker
              open={modePickerOpen}
              onOpenChange={setModePickerOpen}
              activeMode={activeMode}
              contextText={lastUserQuickText}
              onSelect={(modeId) => {
                const params = new URLSearchParams(searchParams);
                if (modeId === "auto") params.delete("mode");
                else params.set("mode", modeId);
                navigate(`/app/guide?${params.toString()}`, { replace: true });
              }}
            />
            <GuideExtrasSheet
              open={extrasOpen}
              onOpenChange={setExtrasOpen}
              onStartPrompt={(modeId, prompt) => {
                const params = new URLSearchParams(searchParams);
                params.set("mode", modeId);
                navigate(`/app/guide?${params.toString()}`, { replace: true });
                setQuickInput(prompt);
              }}
            />
            <GuideHistory />
          </div>
        </motion.div>


        {activeMode !== "auto" && quickMessages.some((m) => m.role === "assistant") && (
          <div className="flex justify-end px-4 pt-1">
            <ModeFeedback modeId={activeMode} />
          </div>
        )}

        {/* Voice bar — switch the master mid-conversation */}
        <div className="flex items-center justify-center gap-2 px-4 pt-1">
          <button
            type="button"
            onClick={() => setMasterPickerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.05] px-3 py-1 text-[10.5px] text-primary/90 transition hover:border-primary/40 hover:bg-primary/10"
          >
            {activeMaster?.name ? (
              <>Speaking with <span className="font-display font-medium">{activeMaster.name}</span></>
            ) : (
              "Choose a voice"
            )}
            <ChevronDown className="h-3 w-3" />
          </button>
          {masterSwitchNotice && (
            <span className="text-[10.5px] text-muted-foreground/70">switched — say something…</span>
          )}
        </div>

        {/* Messages area */}
        <ScrollArea className="flex-1 py-2">
          <div className="space-y-5">
            {masterSwitchNotice && (
              <div className="flex justify-center">
                <span className="rounded-full border border-primary/25 bg-primary/[0.06] px-3 py-1 text-[10.5px] text-primary">
                  You are now speaking with {masterSwitchNotice}
                </span>
              </div>
            )}
            {quickMessages.length === 0 && !quickStreaming && (
              <motion.div
                className="flex flex-col items-center justify-center py-10 md:py-16 text-center px-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="text-3xl md:text-4xl mb-3 opacity-80">ðŸª”</div>
                <p className="font-display text-lg md:text-xl text-foreground mb-2">
                  {activeMaster?.name ? `${activeMaster.name} is listening.` : "Your Elder is listening."}
                </p>
                <p className="text-sm md:text-base text-muted-foreground max-w-md leading-relaxed mb-4">
                  Ask anything — a question, a feeling, a pattern you keep noticing.
                </p>
                {lifeEntries.length > 0 && (
                  <button
                    onClick={() => setQuickInput("Continue exploring my recent life context.")}
                    className="w-full max-w-lg mb-4 rounded-2xl border border-primary/15 bg-primary/[0.04] p-4 text-left hover:border-primary/30 transition"
                  >
                    <div className="text-[10px] uppercase tracking-wider text-primary/80 font-display mb-1">
                      Something worth exploring
                    </div>
                    <p className="text-sm text-foreground/80 font-body leading-relaxed line-clamp-2">
                      {lifeEntries[0]?.title || lifeEntries[0]?.content?.slice(0, 180)}
                    </p>
                  </button>
                )}
                {openThreads.length > 0 && (
                  <div className="w-full max-w-lg mb-4 text-left">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-display mb-2">
                      Continue an open inquiry
                    </div>
                    <div className="space-y-2">
                      {openThreads.slice(0, 3).map((thread) => (
                        <button
                          key={thread.id}
                          onClick={() => continueInquiry(thread)}
                          className="w-full rounded-xl border border-border/30 bg-card/20 p-3 text-left hover:border-primary/35 transition"
                        >
                          <span className="block text-sm text-foreground/85">{thread.question}</span>
                          <span className="block mt-1 text-[10px] text-muted-foreground capitalize">
                            {thread.depthMode} · explored {thread.sessionsCount} {thread.sessionsCount === 1 ? "time" : "times"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="w-full max-w-lg grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
                  {[
                    { id: "self_inquiry", emoji: "🪞", label: "Mirror" },
                    { id: "philosophy", emoji: "📜", label: "Wisdom" },
                    { id: "decision", emoji: "⚖️", label: "Decide" },
                    { id: "therapy", emoji: "🤗", label: "Feel" },
                    { id: "relationship", emoji: "🫂", label: "Relationships" },
                    { id: "pattern_finder", emoji: "🔄", label: "Patterns" },
                    { id: "consciousness_checkin", emoji: "🔮", label: "Consciousness" },
                    { id: "manifestation", emoji: "🎯", label: "Action" },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => {
                        const params = new URLSearchParams(searchParams);
                        params.set("mode", mode.id);
                        navigate(`/app/guide?${params.toString()}`, { replace: true });
                      }}
                      className="rounded-xl border border-border/30 bg-card/20 px-3 py-3 text-xs text-foreground/80 hover:border-primary/40 hover:bg-card/40 transition"
                    >
                      <span className="mr-1.5">{mode.emoji}</span>
                      {mode.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {[
                    "What am I not seeing?",
                    "Help me understand a pattern",
                    "Guide me through today's theme",
                    "I'd like a practice suggestion",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setQuickInput(suggestion);
                      }}
                      className="text-[11px] md:text-xs px-3 py-2 rounded-full border border-border/40 bg-card/30 hover:bg-card/60 hover:border-primary/40 text-foreground/80 transition"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground/60 mt-4">
                  Or just say <span className="italic">"begin"</span> to start a structured session.
                </p>
              </motion.div>
            )}
            <AnimatePresence initial={false}>
              {quickMessages.map((msg, i) => {
                const isLast = i === quickMessages.length - 1;
                const isStreamingThis = isLast && msg.role === "assistant" && quickStreaming;
                // Skip empty assistant bubbles — the WitnessLoader handles that state
                if (msg.role === "assistant" && !msg.content?.trim()) return null;

                return (
                  <React.Fragment key={`${msg.role}-${i}`}>
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                    >
                      {msg.role === "assistant" && <SpeakerLabel speakerId={msg.speakerId} />}
                      <div
                        className={`max-w-[88%] md:max-w-[70%] rounded-2xl px-4 py-3 md:px-5 md:py-4 ${msg.role === "user"
                          ? "bg-gradient-sunrise text-primary-foreground rounded-br-lg shadow-lg shadow-primary/10"
                          : "glass-card rounded-bl-lg"
                          }`}
                      >
                        {msg.role === "assistant" ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none text-sm font-body leading-relaxed text-foreground prose-p:my-1.5 prose-p:text-foreground prose-strong:text-foreground prose-li:text-foreground">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                            {isStreamingThis && msg.content.trim().length > 0 && (
                              <motion.span
                                className="inline-block w-0.5 h-4 bg-primary ml-0.5 align-text-bottom"
                                animate={{ opacity: [1, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
                              />
                            )}
                          </div>
                        ) : (
                          <p className="text-sm font-body leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        )}
                      </div>
                    </motion.div>
                    {/* Live detection chips after user messages */}
                    {msg.role === "user" && detections
                      .filter((d) => d.messageIndex === i)
                      .map((d, di) => (
                        <LiveDetectionChips key={`det-${i}-${di}`} detection={d} />
                      ))
                    }
                  </React.Fragment>
                );
              })}
            </AnimatePresence>
            {quickStreaming && (quickMessages.length === 0 || quickMessages[quickMessages.length - 1]?.role !== "assistant" || !quickMessages[quickMessages.length - 1]?.content?.trim()) && (
              <motion.div className="flex justify-start" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <WitnessLoader />
              </motion.div>
            )}
            <div ref={quickMessagesEndRef} />
          </div>
        </ScrollArea>

        {/* Follow-up chips + actions on the latest Guide reply */}
        {(() => {
          if (quickStreaming) return null;
          const lastAssistant = [...quickMessages]
            .reverse()
            .find((m) => m.role === "assistant" && m.content.trim());
          if (!lastAssistant) return null;
          return (
            <div className="px-2 pb-1">
              <GuideFollowUps
                modeId={activeMode}
                lastAssistant={lastAssistant.content}
                onPick={(text) => {
                  void sendQuickText(text);
                }}
              />
              <GuideActionBar content={lastAssistant.content} modeId={activeMode} />
            </div>
          );
        })()}

        {/* Input — always visible */}
        <div className="pt-2 pb-1 md:pt-4 md:pb-2 shrink-0">
          {activeInquiry && (
            <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-xl border border-primary/20 bg-primary/[0.04] text-xs">
              <span className="text-primary font-display shrink-0">Inquiry</span>
              <span className="text-foreground/75 truncate">{activeInquiry.question}</span>
              <button
                type="button"
                onClick={() => setActiveInquiry(null)}
                className="ml-auto text-muted-foreground hover:text-foreground"
                aria-label="Stop continuing this inquiry"
              >
                <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
              </button>
            </div>
          )}
          <div className="flex items-center justify-start mb-2">
            <ResistanceJap compact />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleQuickSend();
            }}
            className="flex items-center gap-2 md:gap-3 w-full overflow-hidden"
          >
            <div className="flex-1 min-w-0">
              <input
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder={activeMaster?.name ? `Write to ${activeMaster.name}…` : "Write to your Elder…"}
                disabled={quickStreaming}
                className="w-full px-3 py-3 md:px-5 md:py-4 rounded-2xl glass-card font-body text-sm text-foreground
                           placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                           disabled:opacity-50 transition-all border border-border/40"
              />
            </div>
            <motion.button
              type="submit"
              disabled={!quickInput.trim() || quickStreaming}
              className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-gradient-sunrise text-primary-foreground flex items-center justify-center
                         disabled:opacity-30 shadow-lg shadow-primary/20 transition-all shrink-0"
              whileTap={{ scale: 0.92 }}
              whileHover={{ scale: 1.05 }}
            >
              {quickStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </motion.button>
          </form>
        </div>

        <SilentSit
          open={silentSitOpen}
          onClose={() => setSilentSitOpen(false)}
          master={activeMaster ? { id: activeMaster.id, name: activeMaster.name, tradition: activeMaster.path || activeMaster.category } : null}
          masterImage={activeMaster ? (MASTER_IMAGES[activeMaster.id] || activeMaster.image) : undefined}
          themeTitle={themeData?.theme?.title}
          themeDescription={themeData?.theme?.description}
          language={userLanguage}
          durationSec={60}
        />

        {/* VoiceOrb commented out */}
        {/* <VoiceOrb
          open={voiceOpen}
          onClose={() => setVoiceOpen(false)}
          onSendMessage={handleQuickVoiceSend}
          sessionActive={false}
        /> */}
        </div>
        <MasterPicker
          open={masterPickerOpen}
          onOpenChange={setMasterPickerOpen}
        />
      </div>
      </>
    );
  }

  // Completed (fallback — should show celebration instead)
  if (state.matches("completed") && !showCelebration) {
    return (
        <div className="max-w-3xl mx-auto flex flex-col items-center justify-center py-24 lg:max-w-5xl">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
        >
          <span className="text-6xl mb-6 block">ðŸ™</span>
          <h2 className="text-3xl font-display font-bold text-foreground mb-3 tracking-tight">Session Complete</h2>
          <p className="text-muted-foreground font-body">Returning to home...</p>
        </motion.div>
      </div>
    );
  }

  const slotConfig = slot ? getSlotConfig(slot) : null;

  const mainBgImage = (activeMaster && MASTER_IMAGES[activeMaster.id]) || activeMaster?.image || krishnaImg;
  return (
    <>
      <AnimatePresence>
        {showBlessing && masterContext && (
          <MasterBlessing
            masterName={masterContext.name}
            masterTradition={masterContext.tradition}
            masterImage={activeMaster?.image}
            themeTitle={themeData?.theme?.title}
            quote={masterContext.quote}
            onDone={() => setShowBlessing(false)}
          />
        )}
      </AnimatePresence>
      {/* Master portrait background intentionally hidden in Guide chat */}
      <div className="relative flex flex-col h-[calc(100dvh-7.5rem)] md:h-[calc(100vh-6rem)] max-w-3xl mx-auto overflow-hidden lg:max-w-5xl">
        {/* Header */}
        <motion.div
          className="flex items-center justify-between pb-2 md:pb-4 gap-2 shrink-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center gap-2.5 md:gap-4 min-w-0 flex-1">
            {activeMaster ? (
              <div
                className="w-9 h-9 md:w-14 md:h-14 rounded-xl md:rounded-2xl shrink-0 bg-cover bg-center border-2 border-primary/40 shadow-lg shadow-primary/20"
                style={{ backgroundImage: `url(${MASTER_IMAGES[activeMaster.id] || activeMaster.image})` }}
                aria-label={activeMaster.name}
              />
            ) : slotConfig ? (
              <div className="w-9 h-9 md:w-14 md:h-14 rounded-xl md:rounded-2xl glass-card flex items-center justify-center shrink-0">
                <span className="text-base md:text-2xl">{slotConfig.emoji}</span>
              </div>
            ) : null}
            <div className="min-w-0">
              <h1 className="text-lg md:text-4xl font-display font-bold text-foreground tracking-tight truncate">
                {activeMaster?.name || `${slotConfig?.label || "Guide"} Session`}
              </h1>
              <p className="text-[11px] md:text-sm text-muted-foreground font-body mt-0.5 md:mt-1 truncate">
                {activeMaster ? (themeData?.theme?.title ? `${slotConfig?.label || "Guide"} · ${themeData.theme.title}` : `${slotConfig?.label || "Guide"} Session`) : (themeData?.theme?.title || "Loading...")}
              </p>
              {activeMaster && (
                <p className="text-[10px] md:text-[11px] text-primary/70 mt-0.5 italic hidden md:block">
                  {activeMaster.keyTeaching || "There is no such thing as a bad question. Stay with whatever is true for you right now."}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMasterPickerOpen(true)}
              className="rounded-full font-display text-[11px] md:text-xs glass-subtle border-border/30 hover:border-primary/40 px-2.5 md:px-3"
            >
              <Users className="w-3 h-3 mr-1" />
              Masters
            </Button>
            <GuideHistory />
            <Button
              variant="outline"
              size="sm"
              onClick={handleEndSession}
              disabled={state.matches("ending") || state.matches("starting")}
              className="rounded-full font-display text-[11px] md:text-xs glass-subtle border-border/30 hover:border-destructive/30 hover:text-destructive px-2.5 md:px-3"
            >
              {state.matches("ending") ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <Square className="w-3 h-3 mr-1" />
              )}
              End
            </Button>
          </div>
        </motion.div>

        <TwinLine />

        {/* Messages */}
        <ScrollArea className="flex-1 py-2 md:py-4">
          <div className="space-y-3 md:space-y-5">
            <AnimatePresence initial={false}>
              {state.context.messages.map((msg, i) => {
                const isLast = i === state.context.messages.length - 1;
                const isStreamingThis = isLast && msg.role === "assistant" && state.context.isStreaming;
                // Skip empty assistant bubbles — the WitnessLoader handles that state
                if (msg.role === "assistant" && !msg.content?.trim()) return null;

                return (
                  <React.Fragment key={i}>
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                    >
                      {msg.role === "assistant" && <SpeakerLabel speakerId={sessionSpeakerMap[i]} />}
                      <div
                        className={`max-w-[88%] md:max-w-[70%] rounded-2xl px-4 py-3 md:px-5 md:py-4 ${msg.role === "user"
                          ? "bg-gradient-sunrise text-primary-foreground rounded-br-lg shadow-lg shadow-primary/10"
                          : "glass-card rounded-bl-lg"
                          }`}
                      >
                        {msg.role === "assistant" ? (
                          <>
                            <GuideMessageBlocks
                              content={msg.content}
                              messageId={i}
                              isStreaming={isStreamingThis}
                              completedRaws={widgetCompleted[i]}
                              onWidgetEvent={handleWidgetEvent}
                            />
                            {isStreamingThis && msg.content.trim().length > 0 && (
                              <motion.span
                                className="inline-block w-0.5 h-4 bg-primary ml-0.5 align-text-bottom"
                                animate={{ opacity: [1, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
                              />
                            )}
                            {!isStreamingThis && msg.content.trim().length > 0 && (
                              <TryThisChip
                                assistantMessage={msg.content}
                                mode={activeMode}
                                sessionId={sessionId}
                              />
                            )}
                          </>
                        ) : (
                          <p className="text-sm font-body leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        )}
                      </div>
                    </motion.div>
                    {/* Live detection chips after user messages */}
                    {msg.role === "user" && detections
                      .filter((d) => d.messageIndex === i)
                      .map((d, di) => (
                        <LiveDetectionChips key={`det-${i}-${di}`} detection={d} />
                      ))
                    }
                  </React.Fragment>
                );
              })}
            </AnimatePresence>

            {state.context.isStreaming && (state.context.messages.length === 0 || state.context.messages[state.context.messages.length - 1]?.role !== "assistant" || !state.context.messages[state.context.messages.length - 1]?.content?.trim()) && (
              <motion.div className="flex justify-start" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <WitnessLoader />
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input */}
        {state.matches("active") && (
          <motion.div
            className="pt-2 md:pt-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-start mb-2">
              <ResistanceJap />
            </div>
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex items-center gap-2 md:gap-3 w-full overflow-hidden"
            >
              <div className="flex-1 min-w-0">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={activeMaster?.name ? `Write to ${activeMaster.name}…` : "Share your thoughts..."}
                  disabled={state.context.isStreaming}
                  className="w-full px-3 py-3 md:px-5 md:py-4 rounded-2xl glass-card font-body text-sm text-foreground
                             placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                             disabled:opacity-50 transition-all border border-border/40"
                />
              </div>
              <motion.button
                type="submit"
                disabled={!input.trim() || state.context.isStreaming}
                className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-gradient-sunrise text-primary-foreground flex items-center justify-center
                           disabled:opacity-30 shadow-lg shadow-primary/20 transition-all shrink-0"
                whileTap={{ scale: 0.92 }}
                whileHover={{ scale: 1.05 }}
              >
                {state.context.isStreaming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </motion.button>
            </form>
          </motion.div>
        )}
      </div>

      {/* <VoiceOrb
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        onSendMessage={handleVoiceSend}
        sessionActive={state.matches("active")}
      /> */}
      <MasterPicker
        open={masterPickerOpen}
        onOpenChange={setMasterPickerOpen}
      />
      <LoopRevealOverlay
        loop={revealedLoop}
        onClose={() => setRevealedLoop(null)}
        onLearnMore={(l) => {
          setRevealedLoop(null);
          navigate(`/loops/${l.id}`);
        }}
      />
    </>
  );
}
