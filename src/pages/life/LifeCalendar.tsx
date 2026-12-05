// ============================================================
// LIFE V1 — Calendar
// A month grid of the user's real captures. Every day is writable:
// click a day, write whatever is there, and it is stored against that
// date as a real journal entry. No dates are invented and no entries
// are fabricated — the dots only appear where captures already exist.
// ============================================================

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, PenLine, Plus } from "lucide-react";
import { Body, Button } from "@/design-system";
import { Link } from "react-router-dom";
import { useLifeCapture, useLifeEntries } from "@/hooks/useLife";
import { LifeSectionLabel, LifeShell } from "@/components/life/LifeShell";
import type { LifeEntryRow } from "@/lib/life/captureService";

const ease = [0.16, 1, 0.3, 1] as const;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function monthMatrix(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday-first
  const cells: (Date | null)[] = Array.from({ length: startOffset }, () => null);
  const days = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= days; day++) cells.push(new Date(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const isoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export default function LifeCalendar() {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selectedDay, setSelectedDay] = useState<string | null>(isoDay(today));
  const [draft, setDraft] = useState("");
  const [kind, setKind] = useState<"text" | "thought" | "emotion">("text");

  const { data: entries = [] } = useLifeEntries(400);
  const capture = useLifeCapture();

  const byDay = useMemo(() => {
    const map = new Map<string, LifeEntryRow[]>();
    for (const entry of entries) {
      const key = isoDay(new Date(entry.created_at));
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(entry);
    }
    return map;
  }, [entries]);

  const cells = useMemo(() => monthMatrix(cursor.year, cursor.month), [cursor]);
  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const selectedEntries = selectedDay ? (byDay.get(selectedDay) ?? []) : [];
  const monthCount = useMemo(() => {
    const prefix = `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}`;
    return entries.filter((entry) => isoDay(new Date(entry.created_at)).startsWith(prefix)).length;
  }, [entries, cursor]);

  function shift(delta: number) {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  async function save() {
    const text = draft.trim();
    if (!text || !selectedDay) return;
    await capture.mutateAsync({
      content: text,
      kind,
      sourceChannel: "text",
      // Back-date the capture to the day the user is looking at.
      createdAt: `${selectedDay}T12:00:00`,
    });
    setDraft("");
  }

  return (
    <LifeShell title="Calendar" eyebrow="Your life, day by day">
      {/* Month header */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => shift(-1)}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/25 text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="text-center">
          <p className="font-display text-[1.05rem] font-semibold text-foreground">{monthLabel}</p>
          <p className="text-[0.66rem] text-muted-foreground/70">{monthCount} capture{monthCount === 1 ? "" : "s"}</p>
        </div>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/25 text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Weekday header */}
      <div className="mb-1 grid grid-cols-7 gap-1">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1 text-center text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground/55">
            {day.slice(0, 1)}
          </div>
        ))}
      </div>

      {/* Month grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, index) => {
          if (!date) return <div key={`empty-${index}`} aria-hidden className="aspect-square" />;
          const key = isoDay(date);
          const dayEntries = byDay.get(key) ?? [];
          const isToday = key === isoDay(today);
          const isSelected = key === selectedDay;
          const hasContent = dayEntries.length > 0;

          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSelectedDay(key);
                setDraft("");
              }}
              aria-label={`${date.toDateString()}${hasContent ? `, ${dayEntries.length} captures` : ", empty"}`}
              aria-pressed={isSelected}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border transition-colors ${
                isSelected
                  ? "border-primary/50 bg-primary/12"
                  : hasContent
                    ? "border-primary/22 bg-primary/6 hover:border-primary/40"
                    : "border-border/20 bg-background/25 hover:border-border/40"
              } ${isToday ? "ring-1 ring-primary/30" : ""}`}
            >
              <span
                className={`font-display text-[0.8rem] ${isSelected ? "text-primary" : hasContent ? "text-foreground/90" : "text-muted-foreground/55"}`}
              >
                {date.getDate()}
              </span>
              {hasContent && (
                <span className="absolute bottom-1.5 flex gap-0.5">
                  {dayEntries.slice(0, 3).map((entry, i) => (
                    <span
                      key={entry.id}
                      aria-hidden
                      className="h-1 w-1 rounded-full bg-primary/60"
                      style={{ opacity: 1 - i * 0.25 }}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected day */}
      {selectedDay && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease }}
          className="mt-6"
        >
          <LifeSectionLabel>
            {new Date(`${selectedDay}T12:00:00`).toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </LifeSectionLabel>

          {/* Existing captures for this day */}
          {selectedEntries.length > 0 && (
            <div className="mb-3 space-y-2">
              {selectedEntries.map((entry) => (
                <Link
                  key={entry.id}
                  to={`/app/journal/entry/${entry.id}`}
                  className="group block rounded-2xl border border-border/25 bg-background/35 p-3 transition-colors hover:border-primary/35"
                >
                  <Body size="sm" color="muted" className="line-clamp-2 font-body leading-relaxed">
                    {entry.content}
                  </Body>
                  <Body size="sm" color="muted" className="font-body mt-1 text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground/60">
                    {entry.entry_kind} · {new Date(entry.created_at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                  </Body>
                </Link>
              ))}
            </div>
          )}

          {/* Write for this day */}
          <div className="rounded-2xl border border-border/30 bg-background/20 p-3">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <PenLine className="h-3 w-3 text-primary/55" />
              <span className="mr-1 text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground/55">what is here</span>
              {(["thought", "emotion", "text"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setKind(option)}
                  aria-pressed={kind === option}
                  className={`rounded-full border px-2.5 py-0.5 text-[0.64rem] capitalize transition-colors ${
                    kind === option
                      ? "border-primary/40 bg-primary/12 text-primary"
                      : "border-border/25 text-muted-foreground/70 hover:border-primary/30 hover:text-foreground"
                  }`}
                >
                  {option === "text" ? "free write" : option}
                </button>
              ))}
            </div>

            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={4}
              aria-label={`Write for ${selectedDay}`}
              placeholder="What was happening within you on this day?"
              className="w-full resize-none rounded-xl border border-border/25 bg-transparent px-2.5 py-2 font-sacred text-[0.88rem] leading-[1.8] text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
            />

            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-[0.62rem] text-muted-foreground/60">
                {selectedEntries.length === 0 ? "Nothing captured on this day yet." : `${selectedEntries.length} saved here.`}
              </span>
              <Button
                onClick={() => void save()}
                disabled={!draft.trim() || capture.isPending}
                size="sm"
                className="h-8 rounded-xl px-3 font-display text-[0.72rem]"
              >
                {capture.isPending ? "…" : (<><Plus className="mr-1 h-3 w-3" />Capture</>)}
              </Button>
            </div>

            {capture.isError && (
              <Body size="sm" color="muted" className="font-body mt-2 leading-relaxed text-destructive">
                {(capture.error as Error)?.message ?? "Could not save. Try again."}
              </Body>
            )}
          </div>
        </motion.section>
      )}
    </LifeShell>
  );
}