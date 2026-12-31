import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { usePracticeMirror } from "@/hooks/usePracticeMirror";
import type { PracticeInsight } from "@/lib/practice/universe/analytics";

interface PracticeMasterySectionProps {
  level: number;
  onOpenRoute: (route: string) => void;
}

const LEVEL_KEYS = ["L0", "L1", "L2", "L3", "L4", "L5"] as const;

export function practiceInsightRoute(insight: PracticeInsight): string {
  const params = new URLSearchParams();
  if (insight.domainId) params.set("domain", insight.domainId);
  if (insight.practiceId) params.set("practice", insight.practiceId);
  const query = params.toString();
  return query ? `/app/practice?${query}` : "/app/practice";
}

export function PracticeMasterySection({ level, onOpenRoute }: PracticeMasterySectionProps) {
  const { ready, model, isEmpty } = usePracticeMirror();
  if (!ready || !model || isEmpty) return null;

  const { analytics, momentum, insights } = model;
  const startedFamilies = analytics.families
    .filter((family) => family.startedDomains > 0)
    .sort((a, b) => b.capabilityScore - a.capabilityScore);
  const insightItems = insights.items.slice(0, level >= 3 ? 4 : 2);

  return (
    <section
      aria-label="Practice mastery"
      className="glass-card rounded-3xl border border-border/40 p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="eyebrow text-muted-foreground/80">Practice mastery</p>
          <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
            {analytics.totals.completedPractices.toLocaleString()} practices across{" "}
            {analytics.totals.startedDomains} domains
          </h3>
        </div>
        <button
          type="button"
          onClick={() => onOpenRoute("/app/practice")}
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-display text-primary/85 hover:text-primary"
        >
          Practice <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatTile label="Streak" value={`${momentum.currentStreak}d`} />
        <StatTile label="Last 7 days" value={`${momentum.activeDaysLast7}/7`} />
        <StatTile label="Practices" value={analytics.totals.completedPractices.toLocaleString()} />
        <StatTile label="Minutes" value={momentum.totalMinutes.toLocaleString()} />
      </div>

      {level >= 2 && startedFamilies.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="eyebrow text-muted-foreground/70">Family mastery</p>
          {startedFamilies.map((family) => (
            <div
              key={family.familyId}
              className="rounded-2xl border border-border/30 bg-background/20 px-3 py-2"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="flex min-w-0 items-center gap-1.5 text-foreground">
                  <span aria-hidden>{family.emoji}</span>
                  <span className="truncate">{family.familyName}</span>
                </span>
                <span className="shrink-0 text-right text-muted-foreground">
                  {family.completedPractices}/{family.totalPractices} ·{" "}
                  {Math.round(family.capabilityScore * 100)}%
                  {level >= 4 && ` · n=${family.sampleSize} · ${family.confidenceLevel}`}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border/40">
                <div
                  className="h-full rounded-full bg-primary/70 transition-all"
                  style={{ width: `${Math.round(family.capabilityScore * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {level >= 3 && (
        <div className="mt-4">
          <p className="eyebrow text-muted-foreground/70">Domains by current level</p>
          <div className="mt-1.5 grid grid-cols-6 gap-1.5">
            {LEVEL_KEYS.map((key) => (
              <div
                key={key}
                className="rounded-xl border border-border/30 bg-background/20 px-2 py-1.5 text-center"
              >
                <p className="font-display text-sm text-foreground">
                  {analytics.levelDistribution[key]}
                </p>
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{key}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {insightItems.length > 0 && (
        <div className="mt-4">
          <p className="eyebrow text-muted-foreground/70">Adaptive insights</p>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
            {insightItems.map((insight) => (
              <Link
                key={insight.id}
                to={practiceInsightRoute(insight)}
                className="group rounded-2xl border border-border/35 bg-background/20 p-3 transition hover:border-primary/40"
              >
                <p className="text-[9px] uppercase tracking-wider text-primary/70">
                  {insight.kind.replace("-", " ")}
                </p>
                <p className="mt-1 font-display text-sm text-foreground group-hover:text-primary">
                  {insight.title}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  {insight.body}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] text-primary">
                  Open in practice <ArrowUpRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/30 bg-background/20 px-3 py-2">
      <p className="font-display text-base font-semibold text-foreground">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}
