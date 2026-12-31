// ============================================================
// LIFE V1 — My Diary
// Every capture, newest first, with search, mood/kind/date
// filters, a 12-week rhythm map and day grouping. The original
// text is always kept verbatim; the intelligence lives in the
// entry detail alongside it.
// ============================================================

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Flame,
  Mic,
  PenLine,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Body } from "@/design-system";
import { Link, useSearchParams } from "react-router-dom";
import { useLifeEntries } from "@/hooks/useLife";
import { LIFE_CAPTURE_KINDS, type LifeCaptureKind } from "@/lib/life/types";
import {
  EMPTY_DIARY_FILTERS,
  buildActivityGrid,
  computeDiaryStats,
  excerptAroundMatch,
  filterEntries,
  groupEntriesByDay,
  hasActiveFilters,
  highlightSegments,
  readMinutes,
  relativeDayLabel,
  wordCount,
  type DiaryFilters,
  type DiaryRangeFilter,
  type DiarySort,
} from "@/lib/life/diaryInsights";
import { LifeSectionLabel, LifeShell } from "@/components/life/LifeShell";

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

const KIND_ACCENT: Record<string, string> = {
  text: "from-primary/70 to-primary/10",
  voice: "from-sky-400/70 to-sky-400/10",
  thought: "from-violet-400/70 to-violet-400/10",
  memory: "from-indigo-400/70 to-indigo-400/10",
  dream: "from-fuchsia-400/70 to-fuchsia-400/10",
  event: "from-amber-400/70 to-amber-400/10",
  emotion: "from-rose-400/70 to-rose-400/10",
  relationship: "from-emerald-400/70 to-emerald-400/10",
  decision: "from-blue-400/70 to-blue-400/10",
};

const PAGE_SIZE = 24;

const SORT_OPTIONS: { id: DiarySort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "longest", label: "Longest" },
];

const RANGE_OPTIONS: { id: DiaryRangeFilter; label: string }[] = [
  { id: "all", label: "All time" },
  { id: "year", label: "Year" },
  { id: "30d", label: "30 days" },
  { id: "7d", label: "7 days" },
];

export default function LifeDiary() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlKind = searchParams.get("kind");
  const initialKind: LifeCaptureKind | "all" =
    urlKind && LIFE_CAPTURE_KINDS.some((option) => option.id === urlKind)
      ? (urlKind as LifeCaptureKind)
      : "all";

  const [filters, setFilters] = useState<DiaryFilters>({ ...EMPTY_DIARY_FILTERS, kind: initialKind });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const searchRef = useRef<HTMLInputElement>(null);
  const { data: allEntries = [], isLoading } = useLifeEntries(400);

  const stats = useMemo(() => computeDiaryStats(allEntries), [allEntries]);
  const grid = useMemo(() => buildActivityGrid(allEntries), [allEntries]);

  const updateFilters = (patch: Partial<DiaryFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setVisibleCount(PAGE_SIZE);
  };

  const setKind = (kind: LifeCaptureKind | "all") => {
    updateFilters({ kind });
    const next = new URLSearchParams(searchParams);
    if (kind === "all") next.delete("kind");
    else next.set("kind", kind);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    updateFilters({ ...EMPTY_DIARY_FILTERS });
    const next = new URLSearchParams(searchParams);
    next.delete("kind");
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => filterEntries(allEntries, filters), [allEntries, filters]);
  const visible = filtered.slice(0, visibleCount);
  const groups = useMemo(() => groupEntriesByDay(visible), [visible]);
  const activeFilters = hasActiveFilters(filters);
  const hasEntries = allEntries.length > 0;

  return (
    <LifeShell title="My Diary" eyebrow="Your living record">
      {hasEntries && (
        <>
          {/* Stats strip */}
          <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <StatCard
              icon={<BookOpen className="h-3.5 w-3.5" />}
              value={stats.total}
              label={stats.total === 1 ? "capture" : "captures"}
            />
            <StatCard
              icon={<Flame className="h-3.5 w-3.5" />}
              value={stats.currentStreak}
              label={stats.currentStreak === 1 ? "day streak" : "day streak"}
              hint={stats.longestStreak > stats.currentStreak ? `best ${stats.longestStreak}` : undefined}
            />
            <StatCard
              icon={<PenLine className="h-3.5 w-3.5" />}
              value={stats.words.toLocaleString()}
              label="words written"
            />
            <StatCard
              icon={<CalendarDays className="h-3.5 w-3.5" />}
              value={stats.activeDays}
              label={stats.activeDays === 1 ? "day recorded" : "days recorded"}
            />
          </div>

          {/* 12-week rhythm map */}
          <RhythmMap
            grid={grid}
            selectedDay={filters.day}
            onSelectDay={(day) => updateFilters({ day: filters.day === day ? null : day })}
          />
        </>
      )}

      {/* Search */}
      <div className="mb-3 flex items-center gap-2 rounded-2xl border border-border/25 bg-background/40 px-3.5 py-2.5 focus-within:border-primary/40">
        <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
        <input
          ref={searchRef}
          value={filters.query}
          onChange={(event) => updateFilters({ query: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              updateFilters({ query: "" });
              searchRef.current?.blur();
            }
          }}
          placeholder="Search your life…"
          className="w-full bg-transparent font-body text-[0.84rem] text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
        />
        {filters.query && (
          <button
            type="button"
            onClick={() => updateFilters({ query: "" })}
            aria-label="Clear search"
            className="rounded-full p-1 text-muted-foreground/70 transition-colors hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {!filters.query && (
          <kbd className="hidden shrink-0 rounded-md border border-border/30 px-1.5 py-0.5 text-[0.6rem] text-muted-foreground/60 sm:block">
            /
          </kbd>
        )}
      </div>

      {/* Kind chips with counts */}
      <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <FilterChip active={filters.kind === "all"} onClick={() => setKind("all")} count={stats.total}>
          All
        </FilterChip>
        {LIFE_CAPTURE_KINDS.map((option) => (
          <FilterChip
            key={option.id}
            active={filters.kind === option.id}
            onClick={() => setKind(option.id)}
            count={stats.kindCounts[option.id] ?? 0}
            muted={(stats.kindCounts[option.id] ?? 0) === 0}
          >
            {option.label}
          </FilterChip>
        ))}
      </div>

      {/* Secondary controls */}
      <div className="mb-3 space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <div className="flex items-center gap-1">
            {RANGE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => updateFilters({ range: option.id })}
                aria-pressed={filters.range === option.id}
                className={`rounded-full px-2 py-0.5 text-[0.64rem] transition-colors ${
                  filters.range === option.id
                    ? "bg-primary/12 text-primary"
                    : "text-muted-foreground/70 hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <span className="hidden h-3 w-px bg-border/40 sm:block" />
          <div className="flex items-center gap-1">
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => updateFilters({ sort: option.id })}
                aria-pressed={filters.sort === option.id}
                className={`rounded-full px-2 py-0.5 text-[0.64rem] transition-colors ${
                  filters.sort === option.id
                    ? "bg-primary/12 text-primary"
                    : "text-muted-foreground/70 hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => updateFilters({ status: filters.status === "unread" ? "all" : "unread" })}
            aria-pressed={filters.status === "unread"}
            className={`ml-auto rounded-full border px-2.5 py-0.5 text-[0.64rem] transition-colors ${
              filters.status === "unread"
                ? "border-primary/40 bg-primary/12 text-primary"
                : "border-border/25 text-muted-foreground/75 hover:border-primary/30 hover:text-foreground"
            }`}
          >
            Unread only
          </button>
        </div>

        {stats.moodCounts.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground/60">
              Mood
            </span>
            {stats.moodCounts.slice(0, 8).map(({ mood, count }) => (
              <button
                key={mood}
                type="button"
                onClick={() => updateFilters({ mood: filters.mood === mood ? null : mood })}
                aria-pressed={filters.mood === mood}
                className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[0.64rem] transition-colors ${
                  filters.mood === mood
                    ? "border-rose-300/40 bg-rose-300/10 text-rose-200"
                    : "border-border/25 text-muted-foreground/70 hover:border-rose-300/30 hover:text-foreground"
                }`}
              >
                {mood} · {count}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Active day banner */}
      <AnimatePresence>
        {filters.day && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/8 px-3 py-2 text-[0.72rem] text-primary">
              <CalendarDays className="h-3.5 w-3.5" />
              Showing {relativeDayLabel(`${filters.day}T12:00:00`)} · {filters.day}
              <button
                type="button"
                onClick={() => updateFilters({ day: null })}
                className="ml-auto rounded-full p-0.5 text-primary/80 hover:text-primary"
                aria-label="Clear day filter"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result summary */}
      {hasEntries && !isLoading && (
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-[0.66rem] text-muted-foreground/70">
            {activeFilters
              ? `${filtered.length} of ${stats.total} ${stats.total === 1 ? "capture" : "captures"}`
              : `${stats.total} ${stats.total === 1 ? "capture" : "captures"} · ${stats.avgWords} words average`}
          </p>
          {activeFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-[0.66rem] text-primary/80 transition-colors hover:text-primary"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {isLoading ? (
        <LifeSectionLabel>Reading your record…</LifeSectionLabel>
      ) : !hasEntries ? (
        <EmptyDiary />
      ) : filtered.length === 0 ? (
        <NoMatches onClear={clearFilters} />
      ) : (
        <>
          <div className="space-y-6">
            {groups.map((group) => (
              <section key={group.key}>
                <div className="sticky top-0 z-10 -mx-1 mb-2 flex items-baseline gap-2 bg-background/80 px-1 py-1.5 backdrop-blur">
                  <h2 className="text-[0.72rem] font-medium uppercase tracking-[0.2em] text-foreground/80">
                    {group.label}
                  </h2>
                  <span className="text-[0.62rem] text-muted-foreground/55">{group.sublabel}</span>
                  <span className="ml-auto text-[0.62rem] text-muted-foreground/60">
                    {group.entries.length} {group.entries.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {group.entries.map((entry, index) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, delay: Math.min(index * 0.02, 0.14) }}
                    >
                      <DiaryCard entry={entry} query={filters.query} />
                    </motion.div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {filtered.length > visible.length && (
            <div className="mt-6 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                className="rounded-full border border-primary/30 bg-primary/8 px-4 py-1.5 text-[0.74rem] text-primary transition-colors hover:bg-primary/15"
              >
                Show more
              </button>
              <p className="text-[0.62rem] text-muted-foreground/55">
                Showing {visible.length} of {filtered.length}
              </p>
            </div>
          )}
        </>
      )}
    </LifeShell>
  );
}

function StatCard({
  icon,
  value,
  label,
  hint,
}: {
  icon: ReactNode;
  value: number | string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-border/25 bg-background/35 px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-primary/75">{icon}</div>
      <p className="mt-1 font-display text-[1.15rem] font-semibold leading-none tabular-nums text-foreground">
        {value}
      </p>
      <p className="mt-1 text-[0.62rem] text-muted-foreground/75">
        {label}
        {hint ? <span className="text-muted-foreground/50"> · {hint}</span> : null}
      </p>
    </div>
  );
}

function RhythmMap({
  grid,
  selectedDay,
  onSelectDay,
}: {
  grid: { key: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[];
  selectedDay: string | null;
  onSelectDay: (day: string) => void;
}) {
  const levelClass: Record<number, string> = {
    0: "bg-muted-foreground/12",
    1: "bg-primary/30",
    2: "bg-primary/50",
    3: "bg-primary/70",
    4: "bg-primary/90",
  };
  const recentCount = grid.reduce((sum, cell) => sum + cell.count, 0);
  return (
    <div className="mb-3 rounded-2xl border border-border/25 bg-background/35 p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground/70">
          <Sparkles className="h-3 w-3 text-primary/60" />
          Last 12 weeks
        </p>
        <p className="text-[0.62rem] text-muted-foreground/60">
          {recentCount} {recentCount === 1 ? "capture" : "captures"}
        </p>
      </div>
      <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
        {grid.map((cell) => (
          <button
            key={cell.key}
            type="button"
            onClick={() => onSelectDay(cell.key)}
            title={`${cell.key}: ${cell.count} ${cell.count === 1 ? "entry" : "entries"}`}
            aria-label={`${cell.key}, ${cell.count} entries`}
            aria-pressed={selectedDay === cell.key}
            className={`aspect-square min-h-[8px] rounded-[3px] transition-transform hover:scale-125 ${levelClass[cell.level]} ${
              selectedDay === cell.key ? "ring-2 ring-primary/70 ring-offset-1 ring-offset-background" : ""
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  count,
  muted,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count?: number;
  muted?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.68rem] transition-colors ${
        active
          ? "border-primary/40 bg-primary/12 text-primary"
          : muted
            ? "border-border/15 text-muted-foreground/45 hover:border-primary/25 hover:text-muted-foreground"
            : "border-border/25 text-muted-foreground/75 hover:border-primary/30 hover:text-foreground"
      }`}
    >
      {children}
      {typeof count === "number" && (
        <span className={`text-[0.58rem] tabular-nums ${active ? "text-primary/70" : "text-muted-foreground/45"}`}>
          {count}
        </span>
      )}
    </button>
  );
}

function Highlighted({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlightSegments(text, query).map((segment, index) =>
        segment.match ? (
          <mark key={index} className="rounded-sm bg-primary/20 px-0.5 text-foreground">
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
}

function DiaryCard({
  entry,
  query,
}: {
  entry: {
    id: string;
    title: string | null;
    content: string;
    entry_kind: string;
    analysis_status: string;
    mood: string | null;
    created_at: string;
  };
  query: string;
}) {
  const created = new Date(entry.created_at);
  const time = Number.isNaN(created.getTime())
    ? ""
    : created.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  const excerpt = excerptAroundMatch(entry.content, query);
  const words = wordCount(entry.content);
  const unread = entry.analysis_status !== "complete";

  return (
    <Link
      to={`/app/journal/entry/${entry.id}`}
      className="group relative block overflow-hidden rounded-2xl border border-border/25 bg-background/35 p-4 pl-5 transition-colors hover:border-primary/35 hover:bg-background/50"
    >
      <span
        aria-hidden
        className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${
          KIND_ACCENT[entry.entry_kind] ?? KIND_ACCENT.text
        }`}
      />

      <div className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground/70">
        <span className="text-primary/75">{KIND_LABEL[entry.entry_kind] ?? "Capture"}</span>
        {time && <span className="normal-case tracking-normal">{time}</span>}
        {entry.entry_kind === "voice" && <Mic className="h-3 w-3" />}
        {entry.mood && (
          <span className="rounded-full border border-rose-300/25 bg-rose-300/8 px-1.5 py-0.5 text-[0.58rem] normal-case tracking-normal text-rose-200/85">
            {entry.mood}
          </span>
        )}
        {unread && (
          <span className="ml-auto flex items-center gap-1 text-[0.58rem] normal-case tracking-normal text-amber-300/80">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300/80" />
            unread
          </span>
        )}
      </div>

      {entry.title && (
        <p className="mt-1.5 font-display text-[0.98rem] font-medium text-foreground">
          <Highlighted text={entry.title} query={query} />
        </p>
      )}
      <Body size="sm" color="muted" className="mt-1 line-clamp-2 font-body leading-relaxed">
        <Highlighted text={excerpt} query={query} />
      </Body>

      <div className="mt-2.5 flex items-center gap-2 text-[0.62rem] text-muted-foreground/55">
        <span>{words} {words === 1 ? "word" : "words"}</span>
        <span>·</span>
        <span>{readMinutes(entry.content)} min read</span>
        <span className="ml-auto inline-flex items-center gap-1 text-[0.68rem] text-primary/80 opacity-0 transition-opacity group-hover:opacity-100">
          Open
          <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}

function EmptyDiary() {
  return (
    <div className="py-12 text-center">
      <BookOpen className="mx-auto h-10 w-10 text-muted-foreground/30" />
      <p className="mt-3 font-sacred text-[1rem] italic leading-relaxed text-foreground/80">
        Nothing captured yet.
      </p>
      <Body size="sm" color="muted" className="mx-auto mt-2 max-w-sm font-body leading-relaxed">
        Every entry you write joins your diary here — searchable, grouped by day, and connected to
        the rest of your life.
      </Body>
      <Link
        to="/app/journal/capture"
        className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-[0.76rem] text-primary transition-colors hover:bg-primary/20"
      >
        <PenLine className="h-3.5 w-3.5" />
        Write your first capture
      </Link>
    </div>
  );
}

function NoMatches({ onClear }: { onClear: () => void }) {
  return (
    <div className="py-12 text-center">
      <Search className="mx-auto h-9 w-9 text-muted-foreground/30" />
      <p className="mt-3 font-sacred text-[0.95rem] italic text-muted-foreground/80">
        Nothing matches those filters.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-4 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-[0.76rem] text-primary transition-colors hover:bg-primary/20"
      >
        Clear filters
      </button>
    </div>
  );
}
