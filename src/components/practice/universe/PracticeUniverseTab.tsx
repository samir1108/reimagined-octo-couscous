import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { Lock, Search, Star, X } from "lucide-react";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { familyAccent } from "./familyAccent";
import {
  TAXONOMY_DOMAINS,
  TAXONOMY_FAMILIES,
  type PracticeFamilyId,
  type PracticeTaxonomyDomain,
} from "@/lib/practice/universe/taxonomy";
import { usePracticeUniverse } from "@/hooks/usePracticeUniverse";
import { getUniversePracticeById } from "@/lib/practice/universe/library";
import { adaptPractice } from "@/lib/practice/universe/adaptive";
import { searchPractices } from "@/lib/practice/universe/search";
import { buildTodayModel } from "@/lib/practice/universe/today";
import { readFavorites, writeFavorites } from "@/lib/practice/universe/favorites";
import { draftForPractice, readDraft, type PracticeDraft } from "@/lib/practice/universe/draft";
import { recordPracticeCompletion } from "@/lib/practice/universe/record";
import { trackPracticeEvent } from "@/lib/practice/universe/telemetry";
import type {
  PracticeEvidenceEntryV3,
  PracticeLevel,
  PracticeSpec,
  PracticeType,
} from "@/lib/practice/universe/types";
import { DomainCard } from "./DomainCard";
import { DomainDetail } from "./DomainDetail";
import { FamilyPills } from "./FamilyPills";
import { PracticeSessionModal, type PracticeSessionResult } from "./PracticeSessionModal";
import { PracticeUniverseSkeleton } from "./PracticeUniverseSkeleton";

type EnergyState = "low" | "medium" | "high";

const ENERGY_OPTIONS: { id: EnergyState; label: string; hint: string }[] = [
  { id: "low", label: "Low energy", hint: "2-minute gentle route" },
  { id: "medium", label: "Steady", hint: "As designed" },
  { id: "high", label: "Deep", hint: "Full practice" },
];

const PRACTICE_TYPES: PracticeType[] = [
  "guided",
  "interactive",
  "independent",
  "inquiry",
  "contemplation",
  "movement",
  "writing",
  "reflection",
];

const MAX_MINUTE_OPTIONS = [3, 5, 10, 15, 45];
const SEARCH_PAGE_SIZE = 30;

const FAMILY_DOMAIN_COUNTS: Record<string, number> = Object.fromEntries(
  TAXONOMY_FAMILIES.map((family) => [
    family.id,
    TAXONOMY_DOMAINS.filter((domain) => domain.familyId === family.id).length,
  ]),
);

export function PracticeUniverseTab() {
  const { evidence, ready, stats, progressionByDomain, rhythm, saveEvidence } =
    usePracticeUniverse();
  const [familyId, setFamilyId] = useState<PracticeFamilyId>(TAXONOMY_FAMILIES[0].id);
  const [energy, setEnergy] = useState<EnergyState>("medium");
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [activePracticeId, setActivePracticeId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(SEARCH_PAGE_SIZE);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readFavorites());
  const [completionNotice, setCompletionNotice] = useState<{
    message: string;
    nextPracticeId: string | null;
  } | null>(null);
  const [draft, setDraft] = useState<PracticeDraft | null>(() => readDraft());

  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const filterFamily = searchParams.get("family") ?? "";
  const filterLevel = searchParams.get("level") ?? "";
  const filterType = searchParams.get("type") ?? "";
  const filterMax = searchParams.get("max") ?? "";
  const domainParam = searchParams.get("domain");
  const practiceParam = searchParams.get("practice");
  const searchActive = Boolean(
    query.trim() || filterFamily || filterLevel || filterType || filterMax,
  );

  // Debounced search input so typing does not rewrite the URL on every key.
  const [queryInput, setQueryInput] = useState(query);
  const contentTopRef = useRef<HTMLDivElement>(null);
  const listScrollRef = useRef(0);

  useEffect(() => {
    setQueryInput(query);
  }, [query]);

  useEffect(() => {
    setVisibleCount(SEARCH_PAGE_SIZE);
  }, [query, filterFamily, filterLevel, filterType, filterMax]);

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => {
      searchPractices("", {}, 1);
    }, 1200);
    return () => window.clearTimeout(id);
  }, [ready]);

  useEffect(() => {
    if (!practiceParam) return;
    const spec = getUniversePracticeById(practiceParam);
    if (!spec) return;
    setActivePracticeId(practiceParam);
    const domain = TAXONOMY_DOMAINS.find((entry) => entry.id === spec.domainId);
    if (domain) {
      setFamilyId(domain.familyId);
      setSelectedDomainId(domain.id);
    }
  }, [practiceParam]);

  useEffect(() => {
    if (!domainParam) return;
    const domain = TAXONOMY_DOMAINS.find((entry) => entry.id === domainParam);
    if (!domain) return;
    setFamilyId(domain.familyId);
    setSelectedDomainId(domain.id);
  }, [domainParam]);

  const updateSearchParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (queryInput === query) return;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (queryInput) next.set("q", queryInput);
      else next.delete("q");
      setSearchParams(next, { replace: true });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [queryInput, query, searchParams, setSearchParams]);

  const scrollToContent = () => {
    const anchor = contentTopRef.current;
    if (!anchor) return;
    const top = anchor.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({ top: Math.max(0, top), behavior: "instant" as ScrollBehavior });
  };

  const handleSelectDomain = (domainId: string | null) => {
    if (domainId) {
      if (!selectedDomainId) listScrollRef.current = window.scrollY;
      setSelectedDomainId(domainId);
      requestAnimationFrame(scrollToContent);
    } else {
      setSelectedDomainId(null);
      requestAnimationFrame(() => {
        window.scrollTo({ top: listScrollRef.current, behavior: "instant" as ScrollBehavior });
      });
    }
  };

  const clearSearch = () => {
    const next = new URLSearchParams(searchParams);
    for (const key of ["q", "family", "level", "type", "max"]) next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearPracticeParam = () => {
    if (!searchParams.get("practice")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("practice");
    setSearchParams(next, { replace: true });
  };

  const closeSession = () => {
    setActivePracticeId(null);
    clearPracticeParam();
    setDraft(readDraft());
  };

  const toggleFavorite = (practiceId: string) => {
    setFavoriteIds((previous) => {
      const next = previous.includes(practiceId)
        ? previous.filter((id) => id !== practiceId)
        : [...previous, practiceId];
      writeFavorites(next);
      return next;
    });
  };

  const family = TAXONOMY_FAMILIES.find((entry) => entry.id === familyId) ?? TAXONOMY_FAMILIES[0];
  const familyTone = familyAccent(familyId);
  const familyDomains = useMemo(
    () => TAXONOMY_DOMAINS.filter((domain) => domain.familyId === familyId),
    [familyId],
  );
  const familyPractices = useMemo(
    () =>
      familyDomains.reduce(
        (sum, domain) => sum + (progressionByDomain.get(domain.id)?.total ?? 0),
        0,
      ),
    [familyDomains, progressionByDomain],
  );

  const searchResult = useMemo(() => {
    if (!searchActive) return null;
    return searchPractices(
      query,
      {
        familyId: filterFamily || null,
        level: (filterLevel || null) as PracticeLevel | null,
        practiceType: (filterType || null) as PracticeType | null,
        maxMinutes: filterMax ? Number(filterMax) : null,
      },
      visibleCount,
    );
  }, [searchActive, query, filterFamily, filterLevel, filterType, filterMax, visibleCount]);

  const continueCandidate = useMemo(() => {
    const entries = Object.values(evidence.entries);
    if (entries.length === 0) return null;
    const latest = entries.reduce((a, b) =>
      Date.parse(b.completedAt) > Date.parse(a.completedAt) ? b : a,
    );
    return progressionByDomain.get(latest.domainId)?.nextPractice?.id ?? null;
  }, [evidence, progressionByDomain]);

  const todayModel = useMemo(
    () =>
      buildTodayModel(evidence, {
        energy,
        now: new Date(),
        continuePracticeId: draft?.practiceId ?? continueCandidate,
      }),
    [evidence, energy, continueCandidate, draft?.practiceId],
  );
  const todayPrimary = todayModel.primary;
  const todayDomain = todayPrimary
    ? TAXONOMY_DOMAINS.find((domain) => domain.id === todayPrimary.practice.domainId) ?? null
    : null;

  const recentPractices = useMemo(() => {
    const items: {
      entry: PracticeEvidenceEntryV3;
      spec: PracticeSpec;
      domain: PracticeTaxonomyDomain | null;
    }[] = [];
    const sorted = Object.values(evidence.entries).sort(
      (a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt),
    );
    for (const entry of sorted) {
      if (items.length >= 4) break;
      const spec = getUniversePracticeById(entry.practiceId);
      if (!spec) continue;
      items.push({
        entry,
        spec,
        domain: TAXONOMY_DOMAINS.find((domain) => domain.id === entry.domainId) ?? null,
      });
    }
    return items;
  }, [evidence]);

  const selectedDomain = selectedDomainId
    ? TAXONOMY_DOMAINS.find((domain) => domain.id === selectedDomainId) ?? null
    : null;
  const selectedProgression = selectedDomainId
    ? progressionByDomain.get(selectedDomainId) ?? null
    : null;

  const activePractice = activePracticeId
    ? getUniversePracticeById(activePracticeId) ?? null
    : null;
  const activeDomain = activePractice
    ? TAXONOMY_DOMAINS.find((domain) => domain.id === activePractice.domainId) ?? null
    : null;
  const activeAdaptation =
    activePractice !== null
      ? adaptPractice(activePractice, evidence.entries[activePractice.id], { energy })
      : null;

  const handleComplete = (result: PracticeSessionResult) => {
    if (!activePractice) return;
    const recorded = recordPracticeCompletion({
      evidence,
      practice: activePractice,
      selfReport: result.selfReport,
      confidence: result.confidence,
      integration: result.integration,
      note: result.note,
      observations: result.observations,
      durationSec: result.durationSec,
    });
    saveEvidence(recorded.evidence);
    const nextId = recorded.nextPractice?.id ?? recorded.nextSession?.practice.id ?? null;
    const nextName = recorded.nextPractice?.name ?? recorded.nextSession?.practice.name ?? null;
    setCompletionNotice({
      message: recorded.unlockedLevel
        ? `"${activePractice.name}" sealed — Level ${recorded.unlockedLevel} unlocked.${nextName ? ` Next: ${nextName}.` : ""}`
        : `"${activePractice.name}" sealed.${nextName ? ` Next: ${nextName}.` : ""}`,
      nextPracticeId: nextId,
    });
    trackPracticeEvent("completed", {
      practiceId: activePractice.id,
      domainId: activePractice.domainId,
      level: activePractice.level,
      selfReport: result.selfReport,
      confidence: result.confidence,
      durationSec: result.durationSec,
      unlockedLevel: recorded.unlockedLevel,
      completionPercent: recorded.progression?.percent,
    });
    setActivePracticeId(null);
    clearPracticeParam();
    setDraft(null);
  };

  if (!ready || !stats) {
    return <PracticeUniverseSkeleton />;
  }

  return (
    <div className="space-y-5 pb-10">
      <section
        className="relative overflow-hidden rounded-[30px] border border-primary/25 bg-gradient-to-br from-primary/15 via-card/50 to-background p-5 sm:p-6"
        style={{ backgroundImage: `linear-gradient(135deg, ${familyTone.soft}, transparent 62%)` }}
      >
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary/20 blur-3xl"
          style={{ background: familyTone.glow }}
        />
        <div className="relative flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-primary/80 font-display">
                ConsciousOS Practice Universe
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Adaptive Practice
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {stats.domains} masters across {stats.families} categories, six levels each. Every
                session adapts to your evidence, energy and available time.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-3">
              <Stat label="Categories" value={String(stats.families)} />
              <Stat label="Masters" value={String(stats.domains)} />
              <Stat label="Practices" value={stats.practices.toLocaleString()} />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/30 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">
                Explore categories
              </span>
              <span className="text-xs text-muted-foreground">
                <span className="text-foreground">{rhythm.totalEntries}</span> completions recorded
                {rhythm.currentStreak > 0 ? ` · ${rhythm.currentStreak}-day streak` : ""}
              </span>
            </div>
            <FamilyPills
              families={TAXONOMY_FAMILIES}
              activeFamilyId={familyId}
              counts={FAMILY_DOMAIN_COUNTS}
              onSelect={(nextFamilyId) => {
                setFamilyId(nextFamilyId);
                setSelectedDomainId(null);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">
              Adapt to today
            </span>
            {ENERGY_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setEnergy(option.id)}
                title={option.hint}
                aria-pressed={energy === option.id}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs transition-colors",
                  energy === option.id
                    ? "border-primary/60 bg-primary/15 text-primary"
                    : "border-border/40 text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {completionNotice && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3">
          <p className="text-xs text-foreground/90">{completionNotice.message}</p>
          <div className="flex items-center gap-2">
            {completionNotice.nextPracticeId && (
              <button
                type="button"
                onClick={() => {
                  if (completionNotice.nextPracticeId) {
                    setActivePracticeId(completionNotice.nextPracticeId);
                  }
                }}
                className="rounded-full border border-primary/40 bg-primary/15 px-3 py-1.5 text-xs text-primary transition-colors hover:bg-primary/25"
              >
                Open next
              </button>
            )}
            <button
              type="button"
              aria-label="Dismiss completion notice"
              onClick={() => setCompletionNotice(null)}
              className="rounded-full p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {todayPrimary && (
        <section className="rounded-2xl border border-primary/25 bg-card/40 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.28em] text-primary/75">
                Today · {todayModel.timeOfDay}
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-foreground">
                {todayModel.headline}
              </h2>
              <div className="mt-3 flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/40 bg-background/40 text-lg">
                  <span aria-hidden>{todayDomain?.emoji}</span>
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-foreground">
                    {todayPrimary.practice.name}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {todayDomain?.name} · {todayPrimary.practice.level} ·{" "}
                    {todayPrimary.adaptation.minutes} min · {todayPrimary.adaptation.mode}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{todayPrimary.why}</p>
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                <span className="rounded-full border border-border/40 px-2 py-1">
                  {todayModel.rhythm.currentStreak}-day streak
                </span>
                <span className="rounded-full border border-border/40 px-2 py-1">
                  {todayModel.dueCount} due
                </span>
              </div>
              <Button
                className="w-full sm:w-auto"
                onClick={() => setActivePracticeId(todayPrimary.practice.id)}
              >
                {todayPrimary.reason === "continue" ? "Continue practice" : "Begin today's practice"}
              </Button>
            </div>
          </div>
        </section>
      )}

      {favoriteIds.length > 0 && (
        <section className="rounded-2xl border border-border/40 bg-card/30 p-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">
            Favorites
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {favoriteIds.map((id) => {
              const spec = getUniversePracticeById(id);
              if (!spec) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActivePracticeId(id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/40 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  <Star className="h-3 w-3 fill-current text-primary/70" />
                  {spec.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {recentPractices.length > 0 && (
        <section className="rounded-2xl border border-border/40 bg-card/30 p-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">
            Recent practices
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {recentPractices.map(({ entry, spec, domain }) => (
              <button
                key={entry.practiceId}
                type="button"
                onClick={() => setActivePracticeId(entry.practiceId)}
                className="flex items-center gap-2 rounded-xl border border-border/30 bg-background/20 px-3 py-2 text-left transition-colors hover:border-primary/35"
              >
                <span aria-hidden>{domain?.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs text-foreground">{spec.name}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {domain?.name} · {entry.level}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-border/40 bg-card/35 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
          <input
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Search practices, masters, qualities..."
            className="w-full rounded-xl border border-border/40 bg-background/50 py-2.5 pl-9 pr-9 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/50"
          />
          {queryInput && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQueryInput("");
                updateSearchParam("q", "");
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SearchSelect
            ariaLabel="Filter by family"
            value={filterFamily}
            onChange={(value) => updateSearchParam("family", value)}
          >
            <option value="">All categories</option>
            {TAXONOMY_FAMILIES.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.shortName}
              </option>
            ))}
          </SearchSelect>
          <SearchSelect
            ariaLabel="Filter by level"
            value={filterLevel}
            onChange={(value) => updateSearchParam("level", value)}
          >
            <option value="">Any level</option>
            {(["L0", "L1", "L2", "L3", "L4", "L5"] as PracticeLevel[]).map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </SearchSelect>
          <SearchSelect
            ariaLabel="Filter by practice type"
            value={filterType}
            onChange={(value) => updateSearchParam("type", value)}
          >
            <option value="">Any type</option>
            {PRACTICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </SearchSelect>
          <SearchSelect
            ariaLabel="Filter by length"
            value={filterMax}
            onChange={(value) => updateSearchParam("max", value)}
          >
            <option value="">Any length</option>
            {MAX_MINUTE_OPTIONS.map((minutes) => (
              <option key={minutes} value={String(minutes)}>
                Up to {minutes} min
              </option>
            ))}
          </SearchSelect>
          {searchActive && (
            <button
              type="button"
              onClick={clearSearch}
              className="ml-auto text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
      </section>

      <div ref={contentTopRef} aria-hidden className="h-0" />

      {searchActive && searchResult ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] uppercase tracking-[0.28em] text-primary/70">
              Search results
            </p>
            <p className="text-xs text-muted-foreground">
              {searchResult.total} practices
              {searchResult.total > 0 ? ` · showing ${searchResult.hits.length}` : ""}
            </p>
          </div>

          {searchResult.total === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-border/30 bg-card/30 p-6 text-center text-sm text-muted-foreground">
              <p>No practice matches that search.</p>
              <button
                type="button"
                onClick={clearSearch}
                className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs text-primary transition-colors hover:bg-primary/20"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {searchResult.hits.map((hit) => {
                const progression = progressionByDomain.get(hit.practice.domainId);
                const levelProgress = progression?.levels.find(
                  (level) => level.level === hit.practice.level,
                );
                const locked = levelProgress ? !levelProgress.unlocked : false;
                const isNext = progression?.nextPractice?.id === hit.practice.id;
                const isFavorite = favoriteIds.includes(hit.practice.id);
                return (
                  <div
                    key={hit.practice.id}
                    className={cn(
                      "flex items-center gap-1 rounded-xl border transition-colors",
                      locked
                        ? "border-border/25 opacity-55"
                        : "border-border/40 bg-card/35 hover:border-primary/40 hover:bg-card/55",
                    )}
                  >
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => setActivePracticeId(hit.practice.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left text-xs"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/40 bg-background/40 text-base">
                        <span aria-hidden>{hit.emoji}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-sm text-foreground">
                          {hit.practice.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {hit.practice.level} ·{" "}
                          {Math.max(1, Math.round(hit.practice.durationSec / 60))} min ·{" "}
                          {hit.practice.practiceType} · {hit.domainName}
                        </span>
                      </span>
                      {locked && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border/40 px-2 py-0.5 text-[9px] text-muted-foreground">
                          <Lock className="h-2.5 w-2.5" /> Locked
                        </span>
                      )}
                      {!locked && isNext && (
                        <span className="shrink-0 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-[9px] text-primary">
                          Next
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                      aria-pressed={isFavorite}
                      onClick={() => toggleFavorite(hit.practice.id)}
                      className="mr-2 rounded-full p-1.5 text-muted-foreground/60 transition-colors hover:text-primary"
                    >
                      <Star className={cn("h-3.5 w-3.5", isFavorite && "fill-current text-primary")} />
                    </button>
                  </div>
                );
              })}
              {searchResult.hits.length < searchResult.total && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((value) => value + SEARCH_PAGE_SIZE)}
                  className="w-full rounded-xl border border-border/40 bg-background/30 px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  Show more ({searchResult.total - searchResult.hits.length} remaining)
                </button>
              )}
            </div>
          )}
        </div>
      ) : selectedDomain && selectedProgression ? (
        <DomainDetail
          domain={selectedDomain}
          progression={selectedProgression}
          evidence={evidence}
          familyName={family.name}
          onBack={() => handleSelectDomain(null)}
          onSelectPractice={setActivePracticeId}
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-primary/70">
                {family.name} · {familyDomains.length} masters ·{" "}
                {familyPractices.toLocaleString()} practices
              </p>
              <h2 className="mt-0.5 font-display text-lg font-semibold text-foreground">
                Choose a {family.name} domain
              </h2>
            </div>
          </div>

          <motion.div
            key={familyId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="grid gap-3 sm:grid-cols-2"
          >
            {familyDomains.map((domain, index) => {
              const progression = progressionByDomain.get(domain.id);
              if (!progression) return null;
              return (
                <DomainCard
                  key={domain.id}
                  domain={domain}
                  progression={progression}
                  index={index}
                  onSelect={handleSelectDomain}
                />
              );
            })}
          </motion.div>
        </>
      )}

      <section className="rounded-2xl border border-border/30 bg-background/20 px-4 py-3 text-[10px] leading-relaxed text-muted-foreground/75">
        {stats.practices.toLocaleString()} structured practices across {stats.domains} masters and{" "}
        {stats.families} categories. Practice level is independent of V-Level and IQ. Evidence is
        self-reported or observed — never a clinical diagnosis or validated psychological
        measurement.
      </section>

      {activePractice && activeDomain && activeAdaptation && (
        <PracticeSessionModal
          practice={activePractice}
          domain={activeDomain}
          adaptation={activeAdaptation}
          initialDraft={draftForPractice(activePractice.id)}
          onClose={closeSession}
          onComplete={handleComplete}
        />
      )}
    </div>
  );
}

function SearchSelect({
  value,
  onChange,
  ariaLabel,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  children: ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={ariaLabel}
      className="rounded-full border border-border/40 bg-background/40 px-3 py-1.5 text-xs text-foreground outline-none transition-colors focus:border-primary/50"
    >
      {children}
    </select>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/40 bg-background/30 px-3 py-2">
      <p className="font-display text-base font-semibold text-foreground">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}
