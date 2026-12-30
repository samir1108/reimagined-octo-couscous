import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  TAXONOMY_DOMAINS,
  TAXONOMY_FAMILIES,
  type PracticeFamilyId,
} from "@/lib/practice/universe/taxonomy";
import { usePracticeUniverse } from "@/hooks/usePracticeUniverse";
import { getUniversePracticeById } from "@/lib/practice/universe/library";
import { adaptPractice } from "@/lib/practice/universe/adaptive";
import type {
  PracticeEvidenceEntryV3,
  PracticeEvidenceV3,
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

      {selectedDomain && selectedProgression ? (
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/40 bg-background/30 px-3 py-2">
      <p className="font-display text-base font-semibold text-foreground">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}
