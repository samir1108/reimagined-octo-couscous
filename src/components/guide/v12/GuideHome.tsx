import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Compass,
  Eye,
  HeartPulse,
  History,
  Layers,
  Lightbulb,
  Mic,
  MoonStar,
  PenLine,
  Send,
  Sparkles,
  Square,
} from "lucide-react";
import { useState } from "react";
import { useVoiceChat } from "@/hooks/useVoiceChat";
import type {
  ExplorationFamilyId,
  ExplorationStrategy,
  GuideMasterLens,
  GuidePracticeBridge,
  GuideProgramContext,
  ModalitySpec,
} from "@/lib/guide";
import { getFamily, YOGA_PATH_LABEL } from "@/lib/guide";
import type { OpenThread } from "@/lib/personalizationEngine";
import type { JournalInsight } from "@/types/journal";
import ExplorationBrowser from "./ExplorationBrowser";

const FAMILY_ICON: Record<ExplorationFamilyId, typeof Eye> = {
  observation: Eye,
  self_inquiry: Compass,
  emotional: HeartPulse,
  shadow: Layers,
  wisdom: BookOpen,
};

export interface GuideSuggestion {
  strategy: ExplorationStrategy;
  modality: ModalitySpec;
  master?: GuideMasterLens | null;
  practice?: GuidePracticeBridge | null;
}

interface Props {
  userName: string | null;
  suggestions: GuideSuggestion[];
  threads: OpenThread[];
  discoveries: JournalInsight[];
  history: Array<{ id: string; title: string; createdAt: string; status: string }>;
  explorationCount: number;
  program?: GuideProgramContext | null;
  selectedMaster?: GuideMasterLens | null;
  recentEntry?: { id: string; title: string | null; content: string; createdAt: string } | null;
  onSubmit: (text: string) => void;
  onPickFamily: (family: ExplorationFamilyId) => void;
  onPickModality: (modalityId: string) => void;
  onContinueThread: (thread: OpenThread) => void;
  onResumeExploration?: (id: string) => void;
  onExploreRecentEntry?: () => void;
  onOpenProgram?: () => void;
  onExploreProgram?: () => void;
  onOpenMasters?: () => void;
  onOpenMasterPicker?: () => void;
  onOpenDiscoveries?: () => void;
  onRevisitDiscovery?: (statement: string) => void;
  onOpenHistory: () => void;
  onQuietSpace: () => void;
  loading?: boolean;
  duration?: number | null;
  onDurationChange?: (minutes: number) => void;
  dailyNudge?: { eyebrow: string; text: string; modeId: string } | null;
  onStartNudge?: (modeId: string) => void;
}

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * GUIDE HOME — the entry space. Cinematic, quiet, personal.
 * Asks before it advises; suggestions are drawn from the user's own context.
 */
export default function GuideHome({
  userName,
  suggestions,
  threads,
  discoveries,
  history,
  explorationCount,
  program = null,
  selectedMaster = null,
  recentEntry = null,
  onSubmit,
  onPickFamily,
  onPickModality,
  onContinueThread,
  onResumeExploration,
  onExploreRecentEntry,
  onOpenProgram,
  onExploreProgram,
  onOpenMasters,
  onOpenMasterPicker,
  onOpenDiscoveries,
  onRevisitDiscovery,
  onOpenHistory,
  onQuietSpace,
  loading = false,
  duration = 5,
  onDurationChange,
  dailyNudge = null,
  onStartNudge,
}: Props) {
  const [text, setText] = useState("");
  const [browseOpen, setBrowseOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const voice = useVoiceChat();

  const greeting = userName && userName !== "friend" ? `${userName}` : null;

  async function toggleMic() {
    if (voice.isRecording) {
      const transcript = await voice.stopRecording();
      if (transcript?.trim()) {
        setText((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
      }
    } else {
      await voice.startRecording();
    }
  }

  function submit() {
    const value = text.trim();
    if (!value) return;
    onSubmit(value);
    setText("");
  }

  const families: ExplorationFamilyId[] = ["observation", "self_inquiry", "emotional", "shadow", "wisdom"];
  const primary = suggestions[0];
  const secondary = suggestions.slice(1, 3);
  const activeExploration = history.find((h) => h.status === "active") ?? null;

  const quickNeeds = [
    { label: "I need to be heard", text: "I need to be heard. Something is weighing on me and I want to say it out loud." },
    { label: "Understand a feeling", text: "Help me understand what I am feeling, without rushing to fix it." },
    { label: "Observe my mind", text: "I want to observe what my mind is doing right now." },
    { label: "Who am I?", text: "I want to inquire into who I actually am beneath my thoughts." },
    { label: "Why does this repeat?", text: "A pattern keeps repeating in my life and I want to see it clearly." },
    { label: "A decision", text: "I am sitting with a decision and I want to explore it honestly." },
  ];

  return (
    <div className="relative mx-auto w-full max-w-3xl px-1 pb-28 pt-4 sm:pt-8">
      {/* Atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-18%] h-[46rem] w-[46rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,hsl(var(--primary)/0.10),transparent_62%)]" />
        <div className="absolute bottom-[-12%] right-[-10%] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle_at_center,hsl(28_75%_62%/0.07),transparent_65%)]" />
      </div>

      {/* ── Welcome ─────────────────────────────────────────────── */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease }}
        className="text-center"
      >
        <div className="mb-3 inline-flex items-center gap-2">
          <span className="h-px w-8 bg-[linear-gradient(90deg,transparent,hsl(var(--primary)/0.5))]" />
          <span className="font-sacred text-[0.7rem] uppercase tracking-[0.42em] text-primary/80">Guide</span>
          <span className="h-px w-8 bg-[linear-gradient(90deg,hsl(var(--primary)/0.5),transparent)]" />
        </div>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Your inner exploration space.
        </h1>
        <p className="mx-auto mt-3 max-w-md font-sacred text-base italic leading-relaxed text-muted-foreground sm:text-lg">
          {greeting ? `Where would you like to begin, ${greeting}?` : "Where would you like to begin?"}
        </p>
      </motion.header>

      {/* ── Ask Guide ───────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.08, ease }}
        className="mt-8"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="group relative"
        >
          <div className="glass-1 flex items-end gap-2 rounded-[1.35rem] border border-border/40 p-2 shadow-[var(--elev-2)] transition-colors focus-within:border-primary/40">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={2}
              placeholder="Tell me what's happening…"
              aria-label="Tell me what's happening"
              className="max-h-40 min-h-[3.25rem] flex-1 resize-none bg-transparent px-4 py-3 font-body text-[0.95rem] leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
            />
            <div className="flex flex-col items-center gap-1.5 pb-1">
              <button
                type="button"
                onClick={() => void toggleMic()}
                aria-label={voice.isRecording ? "Stop listening" : "Speak instead"}
                aria-pressed={voice.isRecording}
                title={voice.isRecording ? "Stop and use what was heard" : "Speak instead"}
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-muted/40 ${
                  voice.isRecording ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {voice.isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <button
                type="submit"
                disabled={!text.trim()}
                aria-label="Send"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(160deg,hsl(var(--primary)/0.9),hsl(var(--primary)/0.65))] text-[hsl(var(--primary-foreground))] shadow-[0_0_18px_hsl(var(--primary)/0.25)] transition-all disabled:opacity-40 enabled:hover:scale-105"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>
        <p className="mt-2.5 text-center text-[0.7rem] leading-relaxed text-muted-foreground/80">
          Guide will listen first, then explore with you. It never diagnoses and never forces an interpretation.
        </p>

        {/* Quick needs — one tap says what words can't yet */}
        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {quickNeeds.map((need) => (
            <button
              key={need.label}
              type="button"
              onClick={() => onSubmit(need.text)}
              className="rounded-full border border-border/30 bg-background/30 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-foreground"
            >
              {need.label}
            </button>
          ))}
        </div>
        {onDurationChange && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
            <span className="mr-1 text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground/60">Depth</span>
            {[
              { value: 3, label: "3 min" },
              { value: 5, label: "5 min" },
              { value: 10, label: "10 min" },
              { value: 20, label: "Open" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onDurationChange(option.value)}
                aria-pressed={duration === option.value}
                className={`rounded-full border px-2.5 py-1 text-[0.66rem] transition-colors ${
                  duration === option.value
                    ? "border-primary/45 bg-primary/12 text-primary"
                    : "border-border/25 text-muted-foreground hover:border-primary/30 hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
        {(onOpenMasterPicker || onOpenMasters) && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {onOpenMasterPicker && (
              <button
                type="button"
                onClick={onOpenMasterPicker}
                className="group inline-flex items-center gap-2.5 rounded-full border border-primary/25 bg-primary/[0.06] py-1.5 pl-1.5 pr-3 transition-colors hover:border-primary/45 hover:bg-primary/10"
              >
                {selectedMaster ? (
                  <MasterAvatar master={selectedMaster} />
                ) : (
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-primary/25 bg-primary/10 text-primary">
                    <Sparkles className="h-4 w-4" />
                  </span>
                )}
                <span className="text-left leading-tight">
                  <span className="block text-[0.56rem] uppercase tracking-[0.22em] text-muted-foreground/70">
                    Guiding voice
                  </span>
                  <span className="block text-[0.82rem] font-display text-foreground">
                    {selectedMaster ? selectedMaster.name : "Choose a master"}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground/70 transition-transform group-hover:translate-y-0.5" />
              </button>
            )}
            {onOpenMasters && (
              <button
                type="button"
                onClick={onOpenMasters}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/30 px-3 py-2 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
              >
                All masters <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </motion.section>

      {/* â”€â”€ Your path â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {/* Daily nudge — quiet, one line, one tap */}
      {dailyNudge && onStartNudge && (
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease }}
          className="mt-6"
        >
          <button
            type="button"
            onClick={() => onStartNudge(dailyNudge.modeId)}
            className="group glass-1 flex w-full items-start gap-3 rounded-2xl border border-primary/25 p-4 text-left transition-all hover:border-primary/45"
          >
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.6rem] uppercase tracking-[0.22em] text-primary/80">
                {dailyNudge.eyebrow}
              </span>
              <span className="mt-0.5 block font-body text-[0.84rem] leading-relaxed text-foreground/85">
                {dailyNudge.text}
              </span>
            </span>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </button>
        </motion.section>
      )}

      {(program || onOpenMasters) && (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease }}
          className="mt-7"
        >
          <SectionLabel icon={BookOpen}>Your path</SectionLabel>
          {program ? (
            <div className="glass-1 w-full rounded-2xl border border-border/30 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[0.66rem] uppercase tracking-[0.22em] text-primary/80">
                  Day {program.day} of {program.totalDays}
                </span>
                <button
                  type="button"
                  onClick={onOpenProgram}
                  className="text-[0.7rem] text-muted-foreground transition-colors hover:text-primary"
                >
                  Full program
                </button>
              </div>
              <h3 className="mt-1.5 font-display text-[1.02rem] font-semibold text-foreground">{program.title}</h3>
              {program.masterName && (
                <p className="mt-0.5 text-[0.7rem] text-primary/70">with {program.masterName}</p>
              )}
              {(program.dailyOverview || program.description) && (
                <p className="mt-1 line-clamp-2 font-body text-[0.82rem] leading-relaxed text-muted-foreground">
                  {program.dailyOverview ?? program.description}
                </p>
              )}
              {onExploreProgram && (
                <button
                  type="button"
                  onClick={onExploreProgram}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-[0.72rem] text-primary transition-colors hover:bg-primary/20"
                >
                  Explore today with {program.masterName ?? "your master"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenMasters}
              className="group glass-1 flex w-full items-center justify-between gap-3 rounded-2xl border border-border/30 p-4 text-left transition-all hover:border-primary/40"
            >
              <span>
                <span className="block font-display text-[0.95rem] font-semibold text-foreground">
                  Walk with a master
                </span>
                <span className="mt-0.5 block text-[0.76rem] text-muted-foreground">
                  Programs, practices and lineage paths
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </button>
          )}
        </motion.section>
      )}

      {/* ── Suggested for this moment ───────────────────────────── */}
      {primary && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16, ease }}
          className="mt-10"
        >
          <SectionLabel icon={Sparkles}>Suggested for this moment</SectionLabel>
          <button
            type="button"
            onClick={() => onPickModality(primary.modality.id)}
            className="group relative block w-full overflow-hidden rounded-[1.35rem] border border-primary/25 bg-[linear-gradient(150deg,hsl(var(--primary)/0.10),hsl(var(--card)/0.9)_55%)] p-5 text-left shadow-[var(--elev-2)] transition-all hover:border-primary/45 sm:p-6"
          >
            <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.18),transparent_65%)] transition-opacity group-hover:opacity-130" />
            <div className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.24em] text-primary/85">
              <Sparkles className="h-3.5 w-3.5" />
              {getFamily(primary.modality.family).label}
              <span className="text-muted-foreground/60">· ~{primary.strategy.minutes} min</span>
              <span className="text-muted-foreground/60">· {YOGA_PATH_LABEL[primary.strategy.yogaPath].name}</span>
            </div>
            <h3 className="mt-2.5 font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {primary.modality.name}
            </h3>
            <p className="mt-1.5 font-sacred text-sm italic leading-relaxed text-muted-foreground">
              {primary.strategy.reason}
            </p>
            <p className="mt-3 max-w-lg font-body text-sm leading-relaxed text-foreground/85">
              {primary.modality.purpose}
            </p>
            {primary.master && (
              <div className="mt-3 flex items-center gap-2.5">
                <MasterAvatar master={primary.master} />
                <div className="min-w-0">
                  <p className="text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground/70">Held by</p>
                  <p className="truncate font-display text-[0.82rem] text-foreground/90">
                    {primary.master.name}
                    {primary.master.tradition ? (
                      <span className="text-muted-foreground"> · {primary.master.tradition}</span>
                    ) : null}
                  </p>
                </div>
              </div>
            )}
            {primary.practice && (
              <p className="mt-2 text-[0.7rem] text-muted-foreground/80">
                Lineage practice: <span className="text-foreground/80">{primary.practice.name}</span> · {primary.practice.duration}
              </p>
            )}
            <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              Begin
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {secondary.length > 0 && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {secondary.map((s) => (
                <button
                  key={s.modality.id}
                  type="button"
                  onClick={() => onPickModality(s.modality.id)}
                  className="group glass-1 rounded-2xl border border-border/30 p-4 text-left transition-all hover:border-primary/35"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-[0.95rem] font-semibold text-foreground">{s.modality.name}</h4>
                    <span className="shrink-0 text-[0.65rem] text-muted-foreground">~{s.strategy.minutes} min</span>
                  </div>
                  <p className="mt-1 line-clamp-2 font-sacred text-xs italic leading-relaxed text-muted-foreground">
                    {s.strategy.reason}
                  </p>
                  {s.master && (
                    <div className="mt-2 flex items-center gap-1.5">
                      <MasterAvatar master={s.master} size="xs" />
                      <span className="truncate text-[0.66rem] text-muted-foreground">{s.master.name}</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </motion.section>
      )}

      {/* ── Explore ─────────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.22, ease }}
        className="mt-11"
      >
        <SectionLabel icon={Compass}>Explore</SectionLabel>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {families.map((familyId) => {
            const family = getFamily(familyId);
            const Icon = FAMILY_ICON[familyId];
            return (
              <button
                key={familyId}
                type="button"
                onClick={() => onPickFamily(familyId)}
                className="group glass-1 flex flex-col items-start gap-2.5 rounded-2xl border border-border/30 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[linear-gradient(155deg,hsl(var(--primary)/0.16),hsl(var(--primary)/0.05))] text-primary shadow-[inset_0_1px_0_hsl(var(--gold-50)/0.12)]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="font-display text-[0.95rem] font-semibold tracking-tight text-foreground">
                  {family.label}
                </span>
                <span className="text-[0.68rem] leading-snug text-muted-foreground/85">
                  {family.sanskrit ?? family.blurb}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onQuietSpace}
            className="group glass-1 flex flex-col items-start gap-2.5 rounded-2xl border border-border/30 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[linear-gradient(155deg,hsl(var(--primary)/0.16),hsl(var(--primary)/0.05))] text-primary shadow-[inset_0_1px_0_hsl(var(--gold-50)/0.12)]">
              <MoonStar className="h-4 w-4" />
            </span>
            <span className="font-display text-[0.95rem] font-semibold tracking-tight text-foreground">Quiet Space</span>
            <span className="text-[0.68rem] leading-snug text-muted-foreground/85">
              Silence, unguided and unhurried
            </span>
          </button>
        </div>

        {/* The four classical paths — a doorway, not a personality label */}
        <div className="mt-4">
          <p className="mb-2 text-[0.62rem] uppercase tracking-[0.22em] text-muted-foreground/70">
            Or walk a path
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                { id: "raja", modality: "obs_breath", Icon: Eye },
                { id: "jnana", modality: "inq_who_am_i", Icon: Sparkles },
                { id: "bhakti", modality: "wis_devotion_bhakti", Icon: HeartPulse },
                { id: "karma", modality: "wis_service_karma", Icon: Compass },
              ] as const
            ).map(({ id, modality, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onPickModality(modality)}
                title={YOGA_PATH_LABEL[id].hint}
                className="group flex items-center gap-2 rounded-xl border border-border/25 bg-background/25 px-3 py-2.5 text-left transition-colors hover:border-primary/35 hover:bg-primary/5"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                <span className="truncate font-display text-[0.76rem] text-foreground/90">
                  {YOGA_PATH_LABEL[id].name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── Your journey ────────────────────────────────────────── */}
      {(threads.length > 0 || discoveries.length > 0 || explorationCount > 0 || !!activeExploration || !!recentEntry) && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease }}
          className="mt-11"
        >
          <SectionLabel icon={History}>Your journey</SectionLabel>
          <div className="glass-1 divide-y divide-border/20 rounded-2xl border border-border/30">
            {activeExploration && onResumeExploration && (
              <button
                type="button"
                onClick={() => onResumeExploration(activeExploration.id)}
                className="group flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-muted/20"
              >
                <Compass className="h-4 w-4 shrink-0 text-primary/80" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-body text-sm text-foreground">
                    Continue {activeExploration.title}
                  </span>
                  <span className="text-[0.68rem] text-muted-foreground">
                    Paused exploration · your place is kept
                  </span>
                </span>
                <span className="shrink-0 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Continue →
                </span>
              </button>
            )}
            {recentEntry && onExploreRecentEntry && (
              <button
                type="button"
                onClick={onExploreRecentEntry}
                className="group flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-muted/20"
              >
                <PenLine className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground/70">
                    From your journal
                  </span>
                  <span className="mt-1 block truncate font-body text-sm text-foreground">
                    {recentEntry.title || recentEntry.content.slice(0, 80)}
                  </span>
                  <span className="mt-0.5 block text-[0.68rem] text-muted-foreground">
                    Explore what this experience is holding →
                  </span>
                </span>
              </button>
            )}
            {threads.slice(0, 1).map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => onContinueThread(thread)}
                className="group flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-muted/20"
              >
                <Lightbulb className="h-4 w-4 shrink-0 text-primary/80" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-body text-sm text-foreground">{thread.question}</span>
                  <span className="text-[0.68rem] text-muted-foreground">
                    Open inquiry · depth {thread.depthMode} · {thread.sessionsCount} session{thread.sessionsCount === 1 ? "" : "s"}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Continue →
                </span>
              </button>
            ))}
            {discoveries.slice(0, 3).map((d) => (
              <div key={d.id} className="flex items-start gap-3 p-4 transition-colors hover:bg-muted/15">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary/60" />
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={onOpenDiscoveries}
                    className="block w-full text-left"
                  >
                    <span className="block text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground/70">Recent discovery</span>
                    <span className="mt-1 block font-sacred text-sm leading-relaxed text-foreground/90">{d.statement}</span>
                  </button>
                  {onRevisitDiscovery && (
                    <button
                      type="button"
                      onClick={() => onRevisitDiscovery(d.statement)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[0.66rem] text-primary/80 transition-colors hover:text-primary"
                    >
                      Revisit through a new lens
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                setHistoryOpen((v) => !v);
                onOpenHistory();
              }}
              className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-muted/20"
            >
              <span className="text-sm text-muted-foreground">
                Your evolving understanding
                {explorationCount > 0 ? ` · ${explorationCount} exploration${explorationCount === 1 ? "" : "s"}` : ""}
              </span>
              <ArrowRight className={`h-4 w-4 text-muted-foreground transition-transform ${historyOpen ? "rotate-90" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {historyOpen && history.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease }}
                  className="overflow-hidden"
                >
                  <div className="space-y-1.5 px-4 pb-4">
                    {history.slice(0, 8).map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => onResumeExploration?.(h.id)}
                        className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-left text-[0.8rem] transition-colors hover:bg-muted/30"
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary/50" />
                        <span className="min-w-0 flex-1 truncate text-foreground/85">{h.title}</span>
                        <span className="shrink-0 text-[0.65rem] text-muted-foreground">
                          {new Date(h.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                          {h.status === "complete" ? "" : " · in progress"}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>
      )}

      {explorationCount === 0 && discoveries.length === 0 && threads.length === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.34 }}
          className="mx-auto mt-6 max-w-md text-center font-sacred text-[0.82rem] italic leading-relaxed text-muted-foreground/80"
        >
          There is no right way to begin. Say what is here, or let one of these doors open first.
        </motion.p>
      )}

      {/* ── Browse all (quiet link) ─────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.36, ease }}
        className="mt-8 text-center"
      >
        <button
          type="button"
          onClick={() => setBrowseOpen(true)}
          className="inline-flex items-center gap-1.5 text-[0.72rem] uppercase tracking-[0.24em] text-muted-foreground transition-colors hover:text-primary"
        >
          Browse all explorations
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </motion.div>

      <AnimatePresence>
        {browseOpen && (
          <ExplorationBrowser
            onPick={(id) => {
              setBrowseOpen(false);
              onPickModality(id);
            }}
            onClose={() => setBrowseOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function SectionLabel({ icon: Icon, children }: { icon: typeof Eye; children: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 text-primary/70" />
      <span className="text-[0.68rem] uppercase tracking-[0.28em] text-muted-foreground">{children}</span>
      <span className="h-px flex-1 bg-[linear-gradient(90deg,hsl(var(--border)/0.4),transparent)]" />
    </div>
  );
}

function MasterAvatar({
  master,
  size = "sm",
}: {
  master: GuideMasterLens;
  size?: "xs" | "sm";
}) {
  const cls = size === "xs" ? "h-5 w-5 text-[0.55rem]" : "h-9 w-9 text-xs";
  if (master.image) {
    return (
      <img
        src={master.image}
        alt=""
        aria-hidden
        loading="lazy"
        className={`${cls} shrink-0 rounded-full border border-primary/25 object-cover object-[center_22%]`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`${cls} flex shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 font-display text-primary`}
    >
      {master.name.slice(0, 1)}
    </span>
  );
}