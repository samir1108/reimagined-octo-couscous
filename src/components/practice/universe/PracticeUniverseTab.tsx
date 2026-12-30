import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { Lock, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  TAXONOMY_DOMAINS,
  TAXONOMY_FAMILIES,
  type PracticeFamilyId,
} from "@/lib/practice/universe/taxonomy";
import { usePracticeUniverse } from "@/hooks/usePracticeUniverse";
import { getUniversePracticeById } from "@/lib/practice/universe/library";
import { adaptPractice } from "@/lib/practice/universe/adaptive";
import { searchPractices } from "@/lib/practice/universe/search";
import type {
  PracticeEvidenceEntryV3,
  PracticeEvidenceV3,
  PracticeLevel,
  PracticeType,
} from "@/lib/practice/universe/types";
import { DomainCard } from "./DomainCard";
import { DomainDetail } from "./DomainDetail";
import { FamilyPills } from "./FamilyPills";
import { PracticeSessionModal, type PracticeSessionResult } from "./PracticeSessionModal";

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
  const { evidence, stats, progressionByDomain, rhythm, saveEvidence } = usePracticeUniverse();
  const [familyId, setFamilyId] = useState<PracticeFamilyId>(TAXONOMY_FAMILIES[0].id);
  const [energy, setEnergy] = useState<EnergyState>("medium");
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [activePracticeId, setActivePracticeId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(SEARCH_PAGE_SIZE);

  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const filterFamily = searchParams.get("family") ?? "";
  const filterLevel = searchParams.get("level") ?? "";
  const filterType = searchParams.get("type") ?? "";
  const filterMax = searchParams.get("max") ?? "";
  const searchActive = Boolean(
    query.trim() || filterFamily || filterLevel || filterType || filterMax,
  );

  useEffect(() => {
    setVisibleCount(SEARCH_PAGE_SIZE);
  }, [query, filterFamily, filterLevel, filterType, filterMax]);

  const updateSearchParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const clearSearch = () => {
    const next = new URLSearchParams(searchParams);
    for (const key of ["q", "family", "level", "type", "max"]) next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const family = TAXONOMY_FAMILIES.find((entry) => entry.id === familyId) ?? TAXONOMY_FAMILIES[0];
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
    const previous = evidence.entries[result.practiceId];
    const entry: PracticeEvidenceEntryV3 = {
      practiceId: activePractice.id,
      domainId: activePractice.domainId,
      level: activePractice.level,
      completedAt: new Date().toISOString(),
      selfReport: result.selfReport,
      confidence: result.confidence,
      attempts: (previous?.attempts ?? 0) + 1,
      observations: result.observations > 0 ? result.observations : undefined,
      note: result.note || undefined,
      integration: result.integration || undefined,
      durationSec: result.durationSec,
      source: "practice",
    };
    const next: PracticeEvidenceV3 = {
      version: 3,
      updatedAt: new Date().toISOString(),
      entries: { ...evidence.entries, [result.practiceId]: entry },
    };
    saveEvidence(next);
    setActivePracticeId(null);
  };

  return (
    <div className="space-y-5 pb-10">
      <section className="relative overflow-hidden rounded-[30px] border border-primary/25 bg-gradient-to-br from-primary/15 via-card/50 to-background p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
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
                {stats.domains} domains across {stats.families} families, six levels each. Every
                session adapts to your evidence, energy and available time.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-3">
              <Stat label="Families" value={String(stats.families)} />
              <Stat label="Domains" value={String(stats.domains)} />
              <Stat label="Practices" value={stats.practices.toLocaleString()} />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/30 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">
                Explore families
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

      <section className="rounded-2xl border border-border/40 bg-card/35 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
          <input
            value={query}
            onChange={(event) => updateSearchParam("q", event.target.value)}
            placeholder="Search practices, domains, qualities..."
            className="w-full rounded-xl border border-border/40 bg-background/50 py-2.5 pl-9 pr-9 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/50"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => updateSearchParam("q", "")}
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
            <option value="">All families</option>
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
            <div className="rounded-2xl border border-border/30 bg-card/30 p-6 text-center text-sm text-muted-foreground">
              No practice matches that search.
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
                return (
                  <button
                    key={hit.practice.id}
                    type="button"
                    disabled={locked}
                    onClick={() => setActivePracticeId(hit.practice.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors",
                      locked
                        ? "border-border/25 opacity-55"
                        : "border-border/40 bg-card/35 hover:border-primary/40 hover:bg-card/55",
                    )}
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
          onBack={() => setSelectedDomainId(null)}
          onSelectPractice={setActivePracticeId}
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-primary/70">
                {family.name} · {familyDomains.length} domains ·{" "}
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
                  onSelect={setSelectedDomainId}
                />
              );
            })}
          </motion.div>
        </>
      )}

      <section className="rounded-2xl border border-border/30 bg-background/20 px-4 py-3 text-[10px] leading-relaxed text-muted-foreground/75">
        {stats.practices.toLocaleString()} structured practices across {stats.domains} domains and{" "}
        {stats.families} families. Practice level is independent of V-Level and IQ. Evidence is
        self-reported or observed — never a clinical diagnosis or validated psychological
        measurement.
      </section>

      {activePractice && activeDomain && activeAdaptation && (
        <PracticeSessionModal
          practice={activePractice}
          domain={activeDomain}
          adaptation={activeAdaptation}
          onClose={() => setActivePracticeId(null)}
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
