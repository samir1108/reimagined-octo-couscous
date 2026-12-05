import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BookmarkPlus, Eye, Leaf, Play, Quote, Sparkles } from "lucide-react";
import type { GuideMasterLens, GuidePracticeBridge, GuideProgramContext, InsightDraft } from "@/lib/guide";
import { getModality, insightProvenanceNote } from "@/lib/guide";
import PracticeRitual from "./PracticeRitual";

interface Props {
  draft: InsightDraft;
  modalityName: string;
  minutes: number;
  saving: boolean;
  saved: boolean;
  master?: GuideMasterLens | null;
  practice?: GuidePracticeBridge | null;
  program?: GuideProgramContext | null;
  programCompletedToday?: boolean;
  onSaveInsight: () => void;
  onSaveObservation: () => void;
  observationSaved: boolean;
  onOpenMaster?: () => void;
  onOpenProgram?: () => void;
  onStartNext?: (modalityId: string) => void;
  onOpenJournal?: () => void;
  onAnother: () => void;
  onClose: () => void;
}

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * SESSION SUMMARY — what the exploration discovered, stated only from the
 * user's own words. Every action requires explicit consent; nothing is saved
 * silently. The insight is an invitation, never a manufactured breakthrough.
 */
export default function SessionSummary({
  draft,
  modalityName,
  minutes,
  saving,
  saved,
  master = null,
  practice = null,
  program = null,
  programCompletedToday = false,
  onSaveInsight,
  onSaveObservation,
  observationSaved,
  onOpenMaster,
  onOpenProgram,
  onStartNext,
  onOpenJournal,
  onAnother,
  onClose,
}: Props) {
  const nextModality = draft.nextModalityId ? getModality(draft.nextModalityId) : undefined;
  const [practiceOpen, setPracticeOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease }}
      className="mx-auto w-full max-w-2xl px-1 pb-28 pt-6"
    >
      <div className="text-center">
        <div className="mb-3 inline-flex items-center gap-2">
          <span className="h-px w-8 bg-[linear-gradient(90deg,transparent,hsl(var(--primary)/0.5))]" />
          <span className="font-sacred text-[0.68rem] uppercase tracking-[0.4em] text-primary/80">Exploration complete</span>
          <span className="h-px w-8 bg-[linear-gradient(90deg,hsl(var(--primary)/0.5),transparent)]" />
        </div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          What you found
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">
          {modalityName} · about {minutes} minute{minutes === 1 ? "" : "s"}
          {master ? ` · held by ${master.name}` : ""}
        </p>
      </div>

      {/* What I noticed */}
      <section className="mt-8">
        <BlockLabel icon={Eye}>What you noticed</BlockLabel>
        <p className="font-sacred text-lg leading-[1.85] text-foreground/95">{draft.statement}</p>
      </section>

      {/* What I explored */}
      <section className="mt-7">
        <BlockLabel icon={Sparkles}>What you explored</BlockLabel>
        <p className="font-body text-[0.92rem] leading-relaxed text-foreground/85">{draft.explanation}</p>
      </section>

      {/* Evidence — user's own words */}
      {draft.evidence.length > 0 && (
        <section className="mt-7">
          <BlockLabel icon={Quote}>In your words</BlockLabel>
          <ul className="space-y-2">
            {draft.evidence.map((e, i) => (
              <li
                key={i}
                className="border-l-2 border-primary/25 pl-3 font-sacred text-[0.88rem] italic leading-relaxed text-muted-foreground"
              >
                {e}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Something to observe */}
      {draft.carry && (
        <section className="mt-7">
          <BlockLabel icon={ArrowRight}>Something to observe</BlockLabel>
          <div className="rounded-2xl border border-primary/25 bg-[linear-gradient(150deg,hsl(var(--primary)/0.08),hsl(var(--card)/0.85))] p-4">
            <p className="font-body text-[0.92rem] leading-relaxed text-foreground/90">{draft.carry}</p>
          </div>
        </section>
      )}

      {/* A practice from the holding lineage */}
      {practice && (
        <section className="mt-7">
          <BlockLabel icon={Leaf}>A practice from this lineage</BlockLabel>
          <div className="rounded-2xl border border-border/35 bg-card/35 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-[0.95rem] font-semibold text-foreground">{practice.name}</p>
                <p className="mt-0.5 text-[0.68rem] text-muted-foreground">
                  {master ? `${master.name} · ` : ""}{practice.duration} · {practice.difficulty}
                </p>
              </div>
              {master?.image && (
                <img
                  src={master.image}
                  alt=""
                  aria-hidden
                  className="h-9 w-9 shrink-0 rounded-full border border-primary/25 object-cover object-[center_22%]"
                />
              )}
            </div>
            <p className="mt-2 font-body text-[0.85rem] leading-relaxed text-foreground/85">{practice.description}</p>
            {master?.quote && (
              <p className="mt-2 font-sacred text-[0.8rem] italic leading-relaxed text-muted-foreground">
                “{master.quote}”
                <span className="not-italic"> — {master.name}</span>
              </p>
            )}
            {practice.steps.length > 0 && (
              <ol className="mt-2.5 space-y-1.5 border-t border-border/25 pt-2.5">
                {practice.steps.map((step, i) => (
                  <li key={i} className="flex gap-2 font-body text-[0.8rem] leading-relaxed text-muted-foreground">
                    <span className="font-display text-primary/70">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPracticeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(160deg,hsl(var(--primary)/0.85),hsl(var(--primary)/0.6))] px-3.5 py-1.5 text-[0.72rem] font-medium text-[hsl(var(--primary-foreground))] transition-transform hover:scale-[1.02]"
              >
                <Play className="h-3 w-3" />
                Begin this practice
              </button>
              {onOpenMaster && (
                <button
                  type="button"
                  onClick={onOpenMaster}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-[0.72rem] text-primary transition-colors hover:bg-primary/20"
                >
                  Open {master?.name ?? "this master"}'s path
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {program && (
        <section className="mt-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/30 bg-background/35 p-4">
            <div className="min-w-0">
              <p className="text-[0.64rem] uppercase tracking-[0.2em] text-muted-foreground/70">
                Your program · day {program.day} of {program.totalDays}
              </p>
              <p className="mt-0.5 truncate font-display text-[0.9rem] text-foreground">{program.title}</p>
              {program.masterName && (
                <p className="mt-0.5 text-[0.68rem] text-muted-foreground">with {program.masterName}</p>
              )}
              {programCompletedToday && (
                <p className="mt-0.5 text-[0.66rem] text-primary/80">Today’s program day is marked complete.</p>
              )}
            </div>
            {onOpenProgram && (
              <button
                type="button"
                onClick={onOpenProgram}
                className="shrink-0 text-[0.72rem] text-primary transition-colors hover:text-primary/80"
              >
                Continue →
              </button>
            )}
          </div>
        </section>
      )}

      {nextModality && onStartNext && (
        <section className="mt-6">
          <button
            type="button"
            onClick={() => onStartNext(nextModality.id)}
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-[linear-gradient(150deg,hsl(var(--primary)/0.07),transparent)] p-4 text-left transition-colors hover:border-primary/40"
          >
            <span className="min-w-0">
              <span className="block text-[0.64rem] uppercase tracking-[0.2em] text-primary/70">
                A natural next exploration
              </span>
              <span className="mt-0.5 block font-display text-[0.92rem] text-foreground">{nextModality.name}</span>
              <span className="mt-0.5 block line-clamp-1 text-[0.74rem] text-muted-foreground">
                {nextModality.purpose}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
          </button>
        </section>
      )}

      <p className="mt-7 text-center text-[0.7rem] leading-relaxed text-muted-foreground/75">
        {insightProvenanceNote()}
      </p>

      {/* Actions — explicit consent, user controls saving */}
      <div className="mt-6 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onSaveInsight}
          disabled={saving || saved}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(160deg,hsl(var(--primary)/0.9),hsl(var(--primary)/0.65))] px-5 py-3.5 font-display text-sm font-semibold text-[hsl(var(--primary-foreground))] shadow-[0_0_22px_hsl(var(--primary)/0.25)] transition-all hover:scale-[1.02] disabled:opacity-60 disabled:hover:scale-100"
        >
          <BookmarkPlus className="h-4 w-4" />
          {saved ? "Saved to your Journal" : saving ? "Saving…" : "Save this discovery to my Journal"}
        </button>
        <button
          type="button"
          onClick={onSaveObservation}
          disabled={observationSaved}
          className="flex items-center justify-center gap-2 rounded-2xl border border-border/40 px-5 py-3 font-body text-sm text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-60"
        >
          <Eye className="h-4 w-4" />
          {observationSaved ? "Observation saved" : "Save the observation only"}
        </button>
        <div className="mt-1.5 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={onAnother}
            className="text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            Another exploration
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            Done for now
          </button>
          {saved && onOpenJournal && (
            <button
              type="button"
              onClick={onOpenJournal}
              className="text-sm text-primary/90 transition-colors hover:text-primary"
            >
              View in Journal
            </button>
          )}
        </div>
      </div>

      <PracticeRitual open={practiceOpen} practice={practice} master={master} onClose={() => setPracticeOpen(false)} />
    </motion.div>
  );
}

function BlockLabel({ icon: Icon, children }: { icon: typeof Eye; children: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 text-primary/70" />
      <span className="text-[0.66rem] uppercase tracking-[0.26em] text-muted-foreground">{children}</span>
    </div>
  );
}