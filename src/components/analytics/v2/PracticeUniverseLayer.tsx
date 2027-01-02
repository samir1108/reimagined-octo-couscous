import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePracticeMirror } from "@/hooks/usePracticeMirror";
import { PracticeLevelsRadar } from "@/components/analytics/PracticeLevelsRadar";
import { getUniversePracticeById } from "@/lib/practice/universe/library";
import {
  buildPracticeTimeline,
  buildWeeklyPracticeReport,
  downloadPracticeEvidence,
} from "@/lib/practice/universe/report";
import type { PracticeFamilyId } from "@/lib/practice/universe/taxonomy";

function signalClass(signal: string): string {
  if (signal === "strength") return "border-primary/30 bg-primary/10 text-primary";
  if (signal === "gap") return "border-primary/40 text-primary";
  if (signal === "emerging") return "border-border/40 text-muted-foreground";
  return "border-border/30 text-muted-foreground/70";
}

export function PracticeUniverseLayer() {
  const { ready, model, isEmpty, evidence } = usePracticeMirror();
  const [familyId, setFamilyId] = useState<PracticeFamilyId | null>(null);

  if (!ready) {
    return (
      <div className="glass-card rounded-2xl border border-border/40 p-6 text-center text-sm text-muted-foreground">
        Loading practice mastery…
      </div>
    );
  }

  if (!model || isEmpty) return <PracticeLevelsRadar />;

  const { analytics, momentum } = model;
  const weeklyReport = buildWeeklyPracticeReport(evidence);
  const timeline = buildPracticeTimeline(evidence, 12);
  const topDomainName = weeklyReport.topDomainId
    ? analytics.domains.find((domain) => domain.domainId === weeklyReport.topDomainId)
        ?.domainName ?? null
    : null;
  const activeFamily = familyId
    ? analytics.families.find((family) => family.familyId === familyId) ?? null
    : null;
  const activeDomains = familyId
    ? analytics.domains.filter((domain) => domain.familyId === familyId)
    : [];

  return (
    <div className="space-y-4">
      <section className="glass-card rounded-3xl border border-border/40 p-5">
        <p className="eyebrow text-muted-foreground/80">Practice Universe</p>
        <h2 className="mt-1.5 font-editorial text-[24px] leading-tight text-foreground">
          {analytics.totals.families} categories · {analytics.totals.domains} masters · 6 levels
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric label="Practices" value={analytics.totals.completedPractices.toLocaleString()} />
          <Metric
            label="Masters started"
            value={`${analytics.totals.startedDomains}/${analytics.totals.domains}`}
          />
          <Metric label="Streak" value={`${momentum.currentStreak}d`} />
          <Metric label="Minutes" value={momentum.totalMinutes.toLocaleString()} />
        </div>
      </section>

      <section className="glass-card rounded-3xl border border-border/40 p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow text-muted-foreground/80">Categories</p>
          <span className="text-[10.5px] text-muted-foreground/60">
            pick a category to open its masters
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {analytics.families.map((family) => (
            <button
              key={family.familyId}
              type="button"
              aria-pressed={familyId === family.familyId}
              onClick={() => setFamilyId(family.familyId)}
              className={cn(
                "rounded-2xl border p-3 text-left transition",
                familyId === family.familyId
                  ? "border-primary/50 bg-primary/10"
                  : "border-border/35 bg-background/20 hover:border-primary/35",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2">
                  <span aria-hidden>{family.emoji}</span>
                  <span className="truncate font-display text-sm text-foreground">
                    {family.familyName}
                  </span>
                </span>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {family.startedDomains}/{family.domains}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border/40">
                <div
                  className="h-full rounded-full bg-primary/70 transition-all"
                  style={{ width: `${Math.round(family.capabilityScore * 100)}%` }}
                />
              </div>
              <p className="mt-1.5 text-[10px] text-muted-foreground">
                {family.completedPractices}/{family.totalPractices} practices ·{" "}
                {Math.round(family.capabilityScore * 100)}% capability
              </p>
            </button>
          ))}
        </div>
      </section>

      {activeFamily && (
        <section className="glass-card rounded-3xl border border-border/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-muted-foreground/80">
                {activeFamily.emoji} {activeFamily.familyName}
              </p>
              <h3 className="mt-1 font-editorial text-[20px] leading-tight text-foreground">
                {activeDomains.length} masters · {activeFamily.completedPractices}/
                {activeFamily.totalPractices} practices
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setFamilyId(null)}
              className="inline-flex items-center gap-1 text-[11px] font-display text-primary/85 hover:text-primary"
            >
              <ChevronLeft className="h-3 w-3" /> All categories
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {activeDomains.map((domain) => {
              const nextSpec = domain.nextPracticeId
                ? getUniversePracticeById(domain.nextPracticeId)
                : null;
              return (
                <div
                  key={domain.domainId}
                  className="rounded-2xl border border-border/35 bg-background/20 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span aria-hidden>{domain.emoji}</span>
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm text-foreground">
                          {domain.domainName}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Level {domain.currentLevel} · {domain.completed}/{domain.total} ·{" "}
                          {domain.percent}%
                          {domain.sampleSize > 0 && ` · n=${domain.sampleSize}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[9px] capitalize",
                          signalClass(domain.signal),
                        )}
                      >
                        {domain.signal}
                      </span>
                      <Link
                        to={`/app/practice?domain=${domain.domainId}`}
                        className="inline-flex items-center gap-1 text-[10px] text-primary hover:text-primary/80"
                      >
                        Practice <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border/40">
                    <div
                      className="h-full rounded-full bg-primary/70 transition-all"
                      style={{ width: `${domain.percent}%` }}
                    />
                  </div>
                  {nextSpec && (
                    <p className="mt-1.5 truncate text-[10px] text-muted-foreground/80">
                      Next: {nextSpec.name}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="glass-card rounded-3xl border border-border/40 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow text-muted-foreground/80">Weekly practice report</p>
            <h3 className="mt-1 font-editorial text-[20px] leading-tight text-foreground">
              {weeklyReport.practices} practices · {weeklyReport.minutes} min this week
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadPracticeEvidence(evidence, "json")}
              className="rounded-full border border-border/40 px-3 py-1.5 text-[10px] text-muted-foreground transition hover:text-foreground"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => downloadPracticeEvidence(evidence, "csv")}
              className="rounded-full border border-border/40 px-3 py-1.5 text-[10px] text-muted-foreground transition hover:text-foreground"
            >
              Export CSV
            </button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric label="Active days" value={`${weeklyReport.activeDays}/7`} />
          <Metric label="Avg self-report" value={`${weeklyReport.averageSelfReport}/10`} />
          <Metric label="Avg confidence" value={`${weeklyReport.averageConfidence}/10`} />
          <Metric label="Top master" value={topDomainName ?? "—"} />
        </div>
        {weeklyReport.byFamily.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {weeklyReport.byFamily.map((family) => (
              <span
                key={family.familyId}
                className="rounded-full border border-border/35 px-2.5 py-1 text-[10px] text-muted-foreground"
              >
                {family.familyName} · {family.count} · {family.minutes} min
              </span>
            ))}
          </div>
        )}
      </section>

      {timeline.length > 0 && (
        <section className="glass-card rounded-3xl border border-border/40 p-5">
          <p className="eyebrow text-muted-foreground/80">Practice timeline</p>
          <div className="mt-3 space-y-1.5">
            {timeline.map((event) => (
              <div
                key={event.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/30 bg-background/20 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate text-foreground">{event.practiceName}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {event.domainName} · {event.level} · self {event.selfReport}/10
                    {event.minutes > 0 ? ` · ${event.minutes} min` : ""}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] text-muted-foreground/70">
                  {new Date(event.completedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/30 bg-background/20 px-3 py-2">
      <p className="font-display text-base font-semibold text-foreground">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}
