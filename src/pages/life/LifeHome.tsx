// ============================================================
// LIFE V1 — Home
// A personal experience, not an analytics dashboard. Only real
// user data appears: recent captures, emerging discoveries,
// things not yet understood, and a gentle way back into an
// exploration. Nothing here is fabricated.
// ============================================================

import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Compass, PenLine, Sparkles, CalendarClock } from "lucide-react";
import { Body, Button, Textarea } from "@/design-system";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  useLifeCapture,
  useLifeDiscoveries,
  useLifeEntries,
  useLifeOverview,
  useReviewDiscovery,
} from "@/hooks/useLife";
import { unexploredEntries } from "@/lib/life/intelligenceService";
import TwinLine from "@/components/home/TwinLine";
import { recommendSession } from "@/lib/life/sessionBridge";
import { revisitationCandidate } from "@/lib/life/memoryService";
import { LIFE_ANALYSTS, type LifeAnalyst } from "@/lib/life/types";
import { LifeSectionLabel, LifeShell, confidenceWord } from "@/components/life/LifeShell";
import {
  DiscoveryJournal,
  IntentionSetting,
  QuickThoughtCapture,
  ThoughtStream,
  WeeklyReflection,
} from "@/components/life/LifeWidgets";

const ease = [0.16, 1, 0.3, 1] as const;
const KIND_LABEL: Record<string, string> = {
  text: "Free write",
  voice: "Voice",
  thought: "Thought",
  memory: "Memory",
  dream: "Dream",
  event: "Event",
  emotion: "Emotion",
  relationship: "Relationship",
  decision: "Decision",
};

const ANALYST_LABEL = new Map<LifeAnalyst, string>(LIFE_ANALYSTS.map((a) => [a.id, a.label]));

const KIND_COLOR: Record<string, string> = {
  text: "hsl(var(--primary))",
  voice: "hsl(199 90% 64%)",
  thought: "hsl(258 90% 70%)",
  memory: "hsl(239 84% 72%)",
  dream: "hsl(292 84% 68%)",
  event: "hsl(38 92% 60%)",
  emotion: "hsl(350 85% 66%)",
  relationship: "hsl(160 70% 50%)",
  decision: "hsl(217 90% 66%)",
};

function kindColor(kind: string): string {
  return KIND_COLOR[kind] ?? "hsl(var(--primary))";
}

function relativeDay(iso: string): string {
  const then = new Date(iso);
  const now = new Date();
  const days = Math.floor((now.getTime() - then.getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return then.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function LifeHome() {
  const navigate = useNavigate();
  const [quick, setQuick] = useState("");
  const { data: overview } = useLifeOverview();
  const { data: entries = [] } = useLifeEntries(40);
  const { data: discoveries = [] } = useLifeDiscoveries("active");
  const capture = useLifeCapture();

  const recent = entries.slice(0, 4);
  const unexplored = unexploredEntries(entries);
  const topDiscoveries = discoveries.filter((d) => d.user_state !== "dismissed").slice(0, 3);
  const firstName = null;
  const isEmpty = (overview?.entryCount ?? 0) === 0;
  const review = useReviewDiscovery();

  const todayKey = new Date().toDateString();
  const todayEntries = entries.filter(
    (entry) => new Date(entry.created_at).toDateString() === todayKey,
  );
  const todayMood = todayEntries.find((entry) => entry.mood)?.mood ?? null;
  const revisit = revisitationCandidate(entries);

  async function quickCapture() {
    const text = quick.trim();
    if (!text) return;
    const result = await capture.mutateAsync({ content: text, sourceChannel: "quick" });
    setQuick("");
    navigate(`/app/journal/entry/${result.entry.id}`);
  }

  return (
    <LifeShell title="Your life, unfolding" eyebrow={firstName ? `Welcome, ${firstName}` : "Welcome to your Life"}>
      <TwinLine />

      {/* CAPTURE — always the primary act */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        className="glass-1 rounded-[1.5rem] border border-border/30 p-3.5"
      >
        <Textarea
          value={quick}
          onChange={(e) => setQuick(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void quickCapture();
            }
          }}
          rows={isEmpty ? 5 : 3}
          placeholder={isEmpty ? "What is happening within you today?" : "What is happening now?"}
          className="w-full resize-none border-0 bg-transparent px-1.5 py-1.5 font-sacred text-[0.98rem] leading-[1.85] text-foreground placeholder:text-muted-foreground/60 focus-visible:ring-0"
        />
        <div className="flex items-center justify-between gap-3 border-t border-border/20 px-1 pt-2.5">
          <Link
            to="/app/journal/capture"
            className="inline-flex items-center gap-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:text-primary"
          >
            <PenLine className="h-3.5 w-3.5" />
            Open the writing space
          </Link>
          <Button
            size="sm"
            onClick={() => void quickCapture()}
            disabled={!quick.trim() || capture.isPending}
            className="h-9 rounded-xl px-4 font-display text-[0.76rem]"
          >
            {capture.isPending ? "Reading…" : "Capture"}
          </Button>
        </div>
      </motion.section>

      {/* TODAY — a single living line: how today looks + a way to ask */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05, ease }}
        className="mt-3 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/journal/ask"
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-[0.72rem] font-medium text-primary transition-colors hover:bg-primary/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask your life
          </Link>
          <Link
            to="/app/journal/letter"
            className="inline-flex items-center gap-1.5 rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            Life letter
          </Link>
        </div>
        <span className="text-[0.68rem] text-muted-foreground/70">
          {todayEntries.length > 0
            ? `${todayEntries.length} capture${todayEntries.length === 1 ? "" : "s"} today${
                todayMood ? ` · feeling ${todayMood}` : ""
              }`
            : "Nothing captured today yet — one line is enough."}
        </span>
      </motion.div>

      {isEmpty ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease }}
          className="mt-8 text-center"
        >
          <p className="font-sacred text-[1rem] italic leading-relaxed text-foreground/80">
            A single sentence is enough to begin.
          </p>
          <p className="mx-auto mt-3 max-w-sm font-body text-[0.82rem] leading-relaxed text-muted-foreground">
            Write or speak anything — a thought, a feeling, a memory, a dream, a moment with someone.
            LIFE will organise it, connect it to everything else you have written, and show you what
            your own words actually support.
          </p>
          <div className="mt-6 flex flex-col items-center gap-2">
            <Button asChild variant="outline" className="w-56 rounded-2xl font-display">
              <Link to="/app/journal/explore-life">
                <Compass className="mr-1.5 h-4 w-4" />
                Explore first, write later
              </Link>
            </Button>
          </div>
        </motion.div>
      ) : null}

      {/* UNEXPLORED — things you wrote that LIFE has not yet read deeply */}
      {unexplored.length > 0 && (
        <section className="mt-9">
          <LifeSectionLabel>Worth opening</LifeSectionLabel>
          <div className="space-y-2">
            {unexplored.map((entry) => (
              <Link
                key={entry.id}
                to={`/app/journal/entry/${entry.id}`}
                className="group flex items-start gap-3 rounded-2xl border border-border/25 bg-background/35 p-3.5 transition-colors hover:border-primary/35"
              >
                <BookOpen
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary/55"
                  style={{ color: kindColor(entry.entry_kind) }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-body text-[0.86rem] text-foreground/90">
                    {entry.title || entry.content.slice(0, 70) || (KIND_LABEL[entry.entry_kind] ?? "Capture")}
                  </span>
                  <span className="mt-0.5 block text-[0.66rem] text-muted-foreground/75">
                    {KIND_LABEL[entry.entry_kind] ?? "Capture"} · {relativeDay(entry.created_at)} · not yet read deeply
                  </span>
                </span>
                <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/45 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* EMERGING DISCOVERIES — evidence-backed, tentative */}
      {topDiscoveries.length > 0 && (
        <section className="mt-9">
          <LifeSectionLabel>Emerging in your life</LifeSectionLabel>
          <div className="space-y-2.5">
            {topDiscoveries.map((discovery) => {
              const session = recommendSession({
                analyst: discovery.analyst,
                text: `${discovery.statement} ${discovery.explanation ?? ""}`,
                entryId: discovery.supporting_entry_ids[0] ?? null,
                confidence: discovery.confidence,
              });
              return (
                <div
                  key={discovery.id}
                  className="rounded-2xl border border-amber-300/20 bg-[linear-gradient(150deg,hsl(38_45%_50%/0.07),transparent)] p-4"
                >
                  <div className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.2em] text-primary/75">
                    <Sparkles className="h-3 w-3" />
                    {ANALYST_LABEL.get(discovery.analyst) ?? "Pattern"} · {confidenceWord(discovery.confidence)}
                  </div>
                  <p className="mt-1.5 font-sacred text-[0.98rem] leading-relaxed text-foreground/92">
                    {discovery.statement}
                  </p>
                  <p className="mt-1 text-[0.68rem] text-muted-foreground/75">
                    Supported by {discovery.supporting_entry_ids.length} of your entries — a suggestion, not a fact.
                  </p>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="mt-2.5 h-8 rounded-xl border-primary/30 px-3 text-[0.72rem] font-display text-primary"
                  >
                    <Link to={session.path}>
                      {session.title}
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              );
            })}
          </div>
          <Link
            to="/app/journal/discoveries"
            className="mt-2.5 inline-flex items-center gap-1 text-[0.72rem] text-muted-foreground transition-colors hover:text-primary"
          >
            All discoveries
            <ArrowRight className="h-3 w-3" />
          </Link>
        </section>
      )}

      {/* RECENT EXPERIENCES */}
      {recent.length > 0 && (
        <section className="mt-9">
          <LifeSectionLabel>Recent experiences</LifeSectionLabel>
          <div className="space-y-2">
            {recent.map((entry) => (
              <Link
                key={entry.id}
                to={`/app/journal/entry/${entry.id}`}
                className="group flex items-start gap-3 rounded-2xl border border-border/25 bg-background/35 p-3.5 transition-colors hover:border-primary/35"
              >
                <CalendarClock
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50"
                  style={{ color: kindColor(entry.entry_kind) }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-body text-[0.86rem] text-foreground/90">
                    {entry.title || entry.content.slice(0, 80) || (KIND_LABEL[entry.entry_kind] ?? "Capture")}
                  </span>
                  <span className="mt-0.5 block text-[0.66rem] text-muted-foreground/75">
                    {KIND_LABEL[entry.entry_kind] ?? "Capture"} · {relativeDay(entry.created_at)}
                  </span>
                </span>
                <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/45 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* WORTH REVISITING — an older capture from your own record */}
      {revisit && (
        <section className="mt-9">
          <LifeSectionLabel>Worth revisiting</LifeSectionLabel>
          <Link
            to={`/app/journal/entry/${revisit.id}`}
            className="group flex items-start gap-3 rounded-2xl border border-border/25 bg-background/35 p-3.5 transition-colors hover:border-primary/35"
          >
            <Sparkles
              className="mt-0.5 h-4 w-4 shrink-0 text-primary/55"
              style={{ color: kindColor(revisit.entry_kind) }}
            />
            <span className="min-w-0 flex-1">
              <span className="block font-body text-[0.86rem] leading-relaxed text-foreground/90">
                {revisit.content.slice(0, 140)}
              </span>
              <span className="mt-0.5 block text-[0.66rem] text-muted-foreground/75">
                {KIND_LABEL[revisit.entry_kind] ?? "Capture"} ·{" "}
                {relativeDay(revisit.created_at)}
              </span>
            </span>
            <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/45 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        </section>
      )}

      {/* WIDGETS — the living layer of LIFE */}
      <section className="mt-9 space-y-4">
        <LifeSectionLabel>Today</LifeSectionLabel>

        <QuickThoughtCapture
          onCapture={async (input) => {
            const result = await capture.mutateAsync({
              content: input.content,
              kind: input.kind,
              sourceChannel: "quick",
            });
            return result;
          }}
        />

        <div className="rounded-2xl border border-border/25 bg-background/35 p-3.5">
          <div className="mb-2 flex items-center gap-2">
            <PenLine className="h-3.5 w-3.5 text-primary/60" />
            <Body size="sm" color="muted" className="font-body">Thought stream</Body>
          </div>
          <ThoughtStream />
        </div>

        <IntentionSetting
          onHold={async (content) => {
            const result = await capture.mutateAsync({
              content,
              title: "Intention",
              kind: "event",
              sourceChannel: "text",
            });
            return result;
          }}
          pending={capture.isPending}
        />

        <div className="rounded-2xl border border-border/25 bg-background/35 p-3.5">
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-primary/60" />
            <Body size="sm" color="muted" className="font-body">Discovery journal</Body>
          </div>
          <DiscoveryJournal
            discoveries={discoveries}
            onReview={(id, action) => review.mutate({ id, action })}
            pending={review.isPending}
          />
        </div>

        <div className="rounded-2xl border border-border/25 bg-background/35 p-3.5">
          <div className="mb-2 flex items-center gap-2">
            <CalendarClock className="h-3.5 w-3.5 text-primary/60" />
            <Body size="sm" color="muted" className="font-body">This week</Body>
          </div>
          <WeeklyReflection />
        </div>
      </section>

      {/* GENTLE INVITATIONS */}
      <section className="mt-9">
        <LifeSectionLabel>Suggested reflections</LifeSectionLabel>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/app/journal/timeline"
            className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            Read my life timeline
          </Link>
          <Link
            to="/app/journal/calendar"
            className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            Write on a past day
          </Link>
          <Link
            to="/app/journal/graph"
            className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            See my Life Map
          </Link>
          <Link
            to="/app/journal/explore-life"
            className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            Explore an experience
          </Link>
        </div>
      </section>

      {overview && overview.entryCount > 0 && (
        <p className="mt-10 text-center text-[0.66rem] text-muted-foreground/60">
          {overview.entryCount} capture{overview.entryCount === 1 ? "" : "s"} held ·{" "}
          {overview.discoveryCount} discover{overview.discoveryCount === 1 ? "y" : "ies"} ·{" "}
          {overview.nodeCount} connections in your Life Map
        </p>
      )}
    </LifeShell>
  );
}