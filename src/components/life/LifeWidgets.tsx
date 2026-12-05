// ============================================================
// LIFE V1 — Widget ecosystem
// ------------------------------------------------------------
// Reusable, composable widgets with defined inputs, outputs, state
// management, persistence, accessibility and responsive behaviour.
// Every widget writes to real LIFE tables — nothing is local-only.
// ============================================================

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck, Check, Compass, PenLine, Sparkles, Target } from "lucide-react";
import { Body, Button, Textarea } from "@/design-system";
import { useLifeEntries } from "@/hooks/useLife";
import type { LifeCaptureKind } from "@/lib/life/types";
import { LifeSectionLabel } from "@/components/life/LifeShell";

const ease = [0.16, 1, 0.3, 1] as const;

/* ── Quick Thought Capture ─────────────────────────────────────────────
   A one-line thought, captured with the smallest possible friction. */

export function QuickThoughtCapture({
  onCapture,
}: {
  onCapture: (input: { content: string; kind: LifeCaptureKind }) => Promise<unknown>;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit() {
    const value = text.trim();
    if (!value || busy) return;
    setBusy(true);
    try {
      await onCapture({ content: value, kind: "thought" });
      setText("");
      setDone(true);
      setTimeout(() => setDone(false), 2200);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border/25 bg-background/35 p-3">
      <div className="flex items-center gap-2">
        <PenLine className="h-3.5 w-3.5 shrink-0 text-primary/60" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void submit();
            }
          }}
          aria-label="Quick thought"
          placeholder="A thought passing through…"
          className="w-full bg-transparent font-body text-[0.84rem] text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => void submit()}
          disabled={!text.trim() || busy}
          aria-label="Capture thought"
          className="shrink-0 rounded-full border border-primary/30 px-2.5 py-1 text-[0.66rem] text-primary transition-colors hover:bg-primary/12 disabled:opacity-40"
        >
          {done ? <Check className="h-3 w-3" /> : "Keep"}
        </button>
      </div>
    </div>
  );
}

/* ── Thought Stream ────────────────────────────────────────────────────
   A vertical stream of everything written today, read-only. */

export function ThoughtStream() {
  const { data: entries = [] } = useLifeEntries(12);
  const today = new Date().toDateString();
  const todayEntries = entries.filter((entry) => new Date(entry.created_at).toDateString() === today);

  if (todayEntries.length === 0) {
    return (
      <p className="px-1 text-[0.76rem] italic text-muted-foreground/70">
        Nothing written today yet.
      </p>
    );
  }

  return (
    <ul className="space-y-1.5">
      {todayEntries.map((entry, i) => (
        <motion.li
          key={entry.id}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.28, delay: Math.min(i * 0.04, 0.2) }}
          className="flex gap-2.5 text-[0.8rem] leading-relaxed text-foreground/85"
        >
          <span aria-hidden className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-primary/50" />
          <span className="min-w-0">{entry.content.slice(0, 160)}</span>
        </motion.li>
      ))}
    </ul>
  );
}

/* ── Intention Setting ─────────────────────────────────────────────────
   Intentions are real captures (kind: "event", titled), so they persist
   in the same table as everything else and stay analysable. */

export function IntentionSetting({
  onHold,
  pending = false,
}: {
  onHold: (content: string) => Promise<unknown>;
  pending?: boolean;
}) {
  const [intention, setIntention] = useState("");

  async function save() {
    const value = intention.trim();
    if (!value || pending) return;
    try {
      await onHold(value);
      setIntention("");
    } catch {
      /* the surface shows its own error state */
    }
  }

  return (
    <div className="rounded-2xl border border-border/25 bg-background/35 p-3.5">
      <div className="flex items-center gap-2">
        <Target className="h-3.5 w-3.5 text-primary/60" />
        <Body size="sm" color="muted" className="font-body">
          What do you want to carry into today?
        </Body>
      </div>
      <div className="mt-2 flex gap-2">
        <Textarea
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void save();
            }
          }}
          placeholder="One sentence is enough."
          rows={2}
          aria-label="Intention for today"
          className="min-h-[44px] flex-1 resize-none rounded-xl border border-border/25 bg-transparent px-2.5 py-2 font-body text-[0.82rem] text-foreground placeholder:text-muted-foreground/60 focus:border-primary/40 focus:outline-none"
        />
        <Button
          onClick={() => void save()}
          disabled={!intention.trim() || pending}
          variant="outline"
          size="sm"
          className="h-auto self-end rounded-xl px-3 text-[0.7rem]"
        >
          {pending ? "…" : "Hold"}
        </Button>
      </div>
    </div>
  );
}

/* ── Weekly Reflection ─────────────────────────────────────────────────
   A short review drawn from the last 7 days of real captures. It shows
   counts and the entries themselves — no invented weekly narrative. */

export function WeeklyReflection() {
  const { data: entries = [] } = useLifeEntries(120);

  const week = useMemo(() => {
    const cutoff = Date.now() - 7 * 86_400_000;
    return entries.filter((entry) => new Date(entry.created_at).getTime() >= cutoff);
  }, [entries]);

  if (week.length === 0) {
    return (
      <div className="rounded-2xl border border-border/25 bg-background/35 p-4 text-center">
        <CalendarCheck className="mx-auto h-6 w-6 text-muted-foreground/30" />
        <Body size="sm" color="muted" className="font-body mt-2 leading-relaxed">
          Nothing captured this week yet. Write anything and this becomes a real review.
        </Body>
      </div>
    );
  }

  const kinds = week.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.entry_kind] = (acc[entry.entry_kind] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="rounded-2xl border border-border/25 bg-background/35 p-4">
      <div className="flex items-center gap-2">
        <CalendarCheck className="h-3.5 w-3.5 text-primary/60" />
        <Body size="sm" color="muted" className="font-body">
          {week.length} capture{week.length === 1 ? "" : "s"} in the last 7 days
        </Body>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {Object.entries(kinds).map(([kind, count]) => (
          <span key={kind} className="rounded-full bg-muted/35 px-2 py-0.5 text-[0.64rem] capitalize text-muted-foreground">
            {kind} {count}
          </span>
        ))}
      </div>
      <ul className="mt-3 space-y-1.5 border-t border-border/20 pt-3">
        {week.slice(0, 4).map((entry) => (
          <li key={entry.id} className="line-clamp-2 text-[0.78rem] leading-relaxed text-foreground/85">
            {entry.content.slice(0, 130)}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Discovery Journal ─────────────────────────────────────────────────
   Reads real LIFE discoveries and offers the four validation actions. */

export function DiscoveryJournal({
  discoveries,
  onReview,
  pending,
}: {
  discoveries: Array<{
    id: string;
    statement: string;
    analyst: string;
    confidence: number;
    user_state: string;
  }>;
  onReview: (id: string, action: "confirm" | "not_quite" | "dismiss") => void;
  pending: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const active = discoveries.filter((d) => d.user_state !== "dismissed");

  if (active.length === 0) {
    return (
      <div className="rounded-2xl border border-border/25 bg-background/35 p-4 text-center">
        <Sparkles className="mx-auto h-6 w-6 text-muted-foreground/30" />
        <Body size="sm" color="muted" className="font-body mt-2 leading-relaxed">
          No discoveries yet. LIFE needs the same theme in at least two entries before it says anything.
        </Body>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {active.map((discovery) => {
        const open = openId === discovery.id;
        return (
          <li key={discovery.id} className="rounded-2xl border border-amber-300/20 bg-amber-300/5 p-3">
            <button
              type="button"
              onClick={() => setOpenId(open ? null : discovery.id)}
              aria-expanded={open}
              className="flex w-full items-start justify-between gap-2 text-left"
            >
              <span className="min-w-0">
                <span className="block text-[0.6rem] uppercase tracking-[0.18em] text-primary/75">
                  {discovery.analyst.replace("_", " ")}
                </span>
                <Body size="sm" color="default" className="font-body mt-1 leading-relaxed">
                  {discovery.statement}
                </Body>
              </span>
              <Compass className={`mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/50 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.22, ease }}
                className="overflow-hidden"
              >
                <div className="mt-2 flex flex-wrap gap-1.5 border-t border-border/20 pt-2">
                  {discovery.user_state === "confirmed" ? (
                    <span className="text-[0.66rem] text-emerald-300">You confirmed this.</span>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => onReview(discovery.id, "confirm")}
                      className="h-7 rounded-lg px-2.5 text-[0.68rem] text-emerald-300"
                    >
                      Yes
                    </Button>
                  )}
                  {discovery.user_state === "not_quite" ? (
                    <span className="text-[0.66rem] text-amber-300">Marked not quite.</span>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => onReview(discovery.id, "not_quite")}
                      className="h-7 rounded-lg px-2.5 text-[0.68rem] text-amber-300"
                    >
                      Not quite
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={pending}
                    onClick={() => onReview(discovery.id, "dismiss")}
                    className="ml-auto h-7 rounded-lg px-2.5 text-[0.68rem] text-muted-foreground hover:text-destructive"
                  >
                    Dismiss
                  </Button>
                </div>
              </motion.div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Section label re-exported so widgets can be composed in any LIFE screen. */
export { LifeSectionLabel };