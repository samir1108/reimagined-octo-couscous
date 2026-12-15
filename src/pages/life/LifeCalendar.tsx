// ============================================================
// LIFE V1 — Calendar
// A month grid of the user's real captures. Every day is writable:
// click a day, write whatever is there, and it is stored against that
// date as a real journal entry. No dates are invented and no entries
// are fabricated — the dots only appear where captures already exist.
// ============================================================

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLifeEntries } from "@/hooks/useLife";
import { LifeShell } from "@/components/life/LifeShell";
import DayPage from "@/components/life/DayPage";
import type { LifeEntryRow } from "@/lib/life/captureService";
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
  const [sheetDay, setSheetDay] = useState<string | null>(null);

  const { data: entries = [] } = useLifeEntries(400);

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
  const sheetEntries = sheetDay ? (byDay.get(sheetDay) ?? []) : [];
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
                setSheetDay(key);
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

      {/* Tap a day → its own page (entries timeline + write/speak composer) */}
      {sheetDay && (
        <DayPage
          key={sheetDay}
          day={sheetDay}
          entries={sheetEntries}
          onBack={() => setSheetDay(null)}
        />
      )}
    </LifeShell>
  );
}