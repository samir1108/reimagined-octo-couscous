import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { MAP_STATUS_LABEL, V_BANDS_21, V_LEVELS_21, PRE_AWAKENING } from "@/lib/framework";
import { loadConsciousnessMap, type ConsciousnessMapResult } from "@/lib/session-shell/api";

const STATUS_TONE: Record<string, string> = {
  measured: "border-primary/50 text-primary",
  self_report: "border-border/60 text-foreground/75",
  inferred: "border-amber-300/40 text-amber-200/90",
  not_yet: "border-border/40 text-muted-foreground",
};

const EVIDENCE_TONE: Record<string, string> = {
  measured: "border-primary/50 text-primary",
  self_report: "border-border/60 text-foreground/75",
  inferred: "border-amber-300/40 text-amber-200/90",
  unmeasured: "border-border/40 text-muted-foreground",
};

export default function ConsciousnessMapPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<ConsciousnessMapResult | null>(null);

  useEffect(() => {
    let mounted = true;
    void loadConsciousnessMap().then((res) => {
      if (mounted) setData(res);
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (!data) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-muted-foreground">Loading your Consciousness Map…</div>
      </main>
    );
  }

  const currentLevel = data.vLevel?.level ?? null;
  const measured = data.map.filter((d) => d.status === "measured").length;
  const modelled = data.map.filter((d) => d.status !== "not_yet").length;
  const measuredCapacities = data.capacities.filter((c) => c.score !== null).length;
  const activeLife = data.lifeDomains.filter((l) => l.count > 0);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
        <header className="mb-6">
          <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Consciousness Map</p>
          <h1 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">15 dimensions of one human being</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            V-21 depth, H-12 capacities, nine life domains, loops and the subtle layers — one map instead of
            scattered numbers. Every reading carries its honest status:{" "}
            {(["measured", "self_report", "inferred", "not_yet"] as const).map((s) => MAP_STATUS_LABEL[s]).join(" · ")}.
          </p>
        </header>

        {/* V-21 vertical scale */}
        <section className="mb-5 rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Vertical V-21">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Vertical · V-21</p>
              <h2 className="font-serif text-xl leading-snug">
                {data.vLevel ? `${data.vLevel.label} · ${data.vLevel.name}` : "Not yet placed"}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {data.vLevel
                  ? `${data.vLevel.bandName} — ${data.vLevel.bandTagline}. Inferred from your evidence, not a measurement.`
                  : "A few sittings give the Twin evidence to place you on the 21-stage scale."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/app/universe")}
              className="rounded-full border border-border/60 px-3 py-1.5 text-xs text-foreground/80 hover:border-primary/40"
            >
              Open the session universe →
            </button>
          </div>
          {currentLevel === null && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PRE_AWAKENING.map((stage) => (
                <span key={stage.label} className="rounded-full border border-border/50 px-2.5 py-1 text-[11px] text-muted-foreground">
                  {stage.label} {stage.name}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3 space-y-2">
            {V_BANDS_21.map((band) => {
              const stages = V_LEVELS_21.filter((s) => s.band === band.band);
              const active = data.vLevel?.band === band.band;
              return (
                <div
                  key={band.band}
                  className={`rounded-xl border p-2.5 ${active ? "border-primary/50 bg-primary/10" : "border-border/40 bg-background/40"}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-foreground/90">
                      Band {band.band} · {band.name}
                    </span>
                    <span className="text-muted-foreground">{band.tagline}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {stages.map((stage) => (
                      <span
                        key={stage.level}
                        className={`rounded-full border px-2 py-0.5 text-[10px] ${
                          currentLevel === stage.level
                            ? "border-primary/60 bg-primary/20 text-foreground"
                            : "border-border/40 text-muted-foreground"
                        }`}
                      >
                        V{stage.level} {stage.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* H-12 capacities */}
        <section className="mb-5 rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Horizontal capacities H-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Horizontal · H-12 Capacities</p>
              <h2 className="font-serif text-xl leading-snug">
                {measuredCapacities}/12 capacities measured
              </h2>
            </div>
            {data.hOverall !== null && (
              <span className="text-xs text-muted-foreground">Breadth {Math.round(data.hOverall * 100)}% (8 domains)</span>
            )}
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {data.capacities.map((c) => (
              <div key={c.id} className="rounded-xl border border-border/40 bg-background/40 p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-foreground/90">{c.label}</span>
                  <span className="tabular-nums text-foreground/80">{c.score !== null ? `${c.score}/10` : "—"}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-[10px]">
                  <span className="text-muted-foreground">{c.stageLabel}</span>
                  <span className={`rounded-full border px-1.5 py-0.5 ${EVIDENCE_TONE[c.evidence] ?? ""}`}>
                    {MAP_STATUS_LABEL[c.evidence as keyof typeof MAP_STATUS_LABEL] ?? c.evidence}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9 life domains */}
        <section className="mb-5 rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Nine life domains">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Life · 9 Domains</p>
          <h2 className="font-serif text-xl leading-snug">Where your practice has landed</h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {data.lifeDomains.map((domain) => (
              <span
                key={domain.id}
                className={`rounded-full border px-3 py-1.5 text-xs ${
                  domain.count > 0 ? "border-primary/50 bg-primary/10 text-foreground" : "border-border/40 text-muted-foreground"
                }`}
              >
                {domain.label}
                {domain.count > 0 ? ` · ${domain.count}` : ""}
              </span>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {activeLife.length > 0
              ? `${activeLife.length} of 9 life domains touched by your universe sittings.`
              : "No universe sittings yet — choose a life domain in the Session Universe to begin."}
          </p>
        </section>

        {/* 15-dimension map */}
        <section className="rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Fifteen dimensions">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">The 15 Dimensions</p>
              <h2 className="font-serif text-xl leading-snug">
                {modelled}/15 dimensions have data · {measured} measured
              </h2>
            </div>
          </div>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {data.map.map((dimension) => (
              <article key={dimension.id} className="rounded-xl border border-border/40 bg-background/40 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      {dimension.index}. {dimension.area}
                    </p>
                    <h3 className="text-sm font-medium text-foreground/90">{dimension.label}</h3>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${STATUS_TONE[dimension.status]}`}>
                    {MAP_STATUS_LABEL[dimension.status]}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-foreground/85">{dimension.value ?? "Not yet modelled"}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{dimension.note}</p>
              </article>
            ))}
          </div>
        </section>

        <footer className="mt-6 text-[11px] leading-relaxed text-muted-foreground">
          <p>
            {data.authenticated
              ? "Readings are derived from your Twin evidence and outcomes. Inferred values are syntheses, never measurements."
              : "Sign in to see your personal readings — the map below shows the framework and its honest coverage."}
          </p>
        </footer>
      </div>
    </main>
  );
}
