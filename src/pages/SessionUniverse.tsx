import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  CONTEXTS,
  DEPTHS,
  LIFE_DOMAINS,
  MODES,
  SESSION_DOMAINS,
  YOGA_PATHS,
  foundationUniversePaths,
  getSessionDomain,
  getYogaPath,
  lifeDomainLabel,
  listUniverseSessions,
  universeStats,
  yogaParts,
  type ConsciousSession,
} from "@/lib/session/universe";
import { FOUNDATION_CHAPTERS } from "@/lib/foundation/curriculum";
import { recommendUniverseSession, startUniverseSession } from "@/lib/session-shell/api";

const PAGE_SIZE = 12;

const EVIDENCE_LABEL: Record<string, string> = {
  self_report: "self-report",
  observed: "observed",
  device: "device",
  inferred: "inferred",
};

function evidenceTone(evidence: string): string {
  switch (evidence) {
    case "observed":
      return "border-primary/40 text-primary";
    case "self_report":
      return "border-border/60 text-foreground/75";
    case "device":
      return "border-sky-400/40 text-sky-300";
    default:
      return "border-border/40 text-muted-foreground";
  }
}

export default function SessionUniverse() {
  const navigate = useNavigate();
  const stats = useMemo(() => universeStats(), []);
  const [domain, setDomain] = useState<string>("all");
  const [context, setContext] = useState<string>("");
  const [depth, setDepth] = useState<string>("");
  const [mode, setMode] = useState<string>("");
  const [lifeDomain, setLifeDomain] = useState<string>("");
  const [yogaPath, setYogaPath] = useState<string>("");
  const [openChapter, setOpenChapter] = useState<number | null>(null);
  const [openPart, setOpenPart] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [startingId, setStartingId] = useState<string | null>(null);
  const [recommended, setRecommended] = useState<{ session: ConsciousSession | null; reason: string }>({
    session: null,
    reason: "",
  });

  useEffect(() => {
    let mounted = true;
    void recommendUniverseSession().then((res) => {
      if (mounted) setRecommended({ session: res.session, reason: res.reason });
    });
    return () => {
      mounted = false;
    };
  }, []);

  const result = useMemo(
    () =>
      listUniverseSessions({
        domain: domain === "all" ? undefined : domain,
        context: context || undefined,
        depth: depth || undefined,
        mode: mode || undefined,
        lifeDomain: lifeDomain || undefined,
        yogaPath: yogaPath || undefined,
        query: query.trim() || undefined,
        offset: page * PAGE_SIZE,
        limit: PAGE_SIZE,
      }),
    [domain, context, depth, mode, lifeDomain, yogaPath, query, page],
  );

  const foundationPaths = useMemo(() => foundationUniversePaths(), []);
  const parts = useMemo(() => yogaParts(), []);

  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);

  const resetPage = () => {
    setPage(0);
    setExpandedId(null);
  };

  async function beginId(id: string) {
    if (startingId) return;
    setStartingId(id);
    try {
      const { sessionId } = await startUniverseSession(id);
      navigate(`/app/session/${sessionId}`);
    } catch (e) {
      toast.error((e as Error)?.message || "Could not begin this sitting.");
    } finally {
      setStartingId(null);
    }
  }

  async function begin(session: ConsciousSession) {
    await beginId(session.id);
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
        <header className="mb-8">
          <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
            Conscious Session Universe
          </p>
          <h1 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">
            {stats.total.toLocaleString()} sessions, one Living Human Model
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {stats.domains} domains × {stats.basePerDomain} base designs = {stats.baseSessions.toLocaleString()} core
            sittings. Each expands across {stats.contexts} life contexts, {stats.depths} depth levels and {stats.modes}{" "}
            experience modes into a computable {stats.total.toLocaleString()}-session library, built on{" "}
            {stats.widgetCount.toLocaleString()} live widgets.
          </p>
        </header>

        <section className="mb-6 flex flex-wrap gap-2" aria-label="Universe statistics">
          {[
            [`${stats.domains}`, "domains"],
            [`${stats.baseSessions.toLocaleString()}`, "base designs"],
            [`${stats.total.toLocaleString()}`, "sessions"],
            [`${stats.widgetCount.toLocaleString()}`, "widgets"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl border border-border/50 bg-card/60 px-3 py-2">
              <div className="text-lg font-medium tabular-nums">{value}</div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
            </div>
          ))}
        </section>

        {recommended.session && (
          <section
            className="mb-5 rounded-2xl border border-primary/40 bg-primary/5 p-4"
            aria-label="Recommended for you"
          >
            <p className="text-[10px] uppercase tracking-[0.2em] text-primary">For you</p>
            <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-serif text-lg leading-snug">{recommended.session.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {recommended.session.objective.primary}
                </p>
                {recommended.reason && (
                  <p className="mt-1 text-[11px] italic text-muted-foreground/90">
                    {recommended.reason}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => void begin(recommended.session!)}
                disabled={startingId !== null}
                className="shrink-0 rounded-full border border-primary/60 bg-primary/20 px-4 py-2 text-sm text-foreground transition hover:bg-primary/30 disabled:opacity-60"
              >
                {startingId === recommended.session.id ? "Opening…" : "Begin for me"}
              </button>
            </div>
          </section>
        )}

        {/* 118 PATHS — the Foundation, each day mapped to a universe session */}
        <section className="mb-5 rounded-2xl border border-border/50 bg-card/50 p-4" aria-label="118 path Foundation">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">118 Paths</p>
              <h2 className="font-serif text-lg leading-snug">Foundation — 118 days, each a universe session</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                12 chapters mapped to universe domains; every day runs real steps, tracking and safety.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpenChapter(openChapter === null ? 0 : null)}
              className="rounded-full border border-border/60 px-3 py-1.5 text-xs text-foreground/80 transition hover:border-primary/40"
              aria-expanded={openChapter !== null}
            >
              {openChapter === null ? "Browse 118 paths" : "Hide paths"}
            </button>
          </div>
          {openChapter !== null && (
            <div className="mt-3 space-y-2">
              {FOUNDATION_CHAPTERS.map((chapter) => {
                const open = openChapter === chapter.index;
                const days = foundationPaths.filter(
                  (path) => path.day >= chapter.range[0] && path.day <= chapter.range[1],
                );
                return (
                  <div key={chapter.index} className="rounded-xl border border-border/40 bg-background/40">
                    <button
                      type="button"
                      onClick={() => setOpenChapter(open ? null : chapter.index)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs"
                      aria-expanded={open}
                    >
                      <span className="font-medium text-foreground/90">
                        {chapter.index}. {chapter.title}{" "}
                        <span className="text-muted-foreground">
                          · Days {chapter.range[0]}–{chapter.range[1]}
                        </span>
                      </span>
                      <span className="text-muted-foreground">{chapter.outcome}</span>
                    </button>
                    {open && (
                      <div className="space-y-1 border-t border-border/40 p-2">
                        {days.map((day) => (
                          <div
                            key={day.day}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[11px] hover:bg-muted/30"
                          >
                            <div className="min-w-0">
                              <span className="text-foreground/90">
                                Day {day.day} · {day.theme}
                              </span>
                              <span className="ml-2 text-muted-foreground">
                                → {day.universeTitle} ({getSessionDomain(day.universeDomain)?.label})
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => void beginId(day.variantId)}
                              disabled={startingId !== null}
                              className="shrink-0 rounded-full border border-primary/50 px-2.5 py-1 text-[11px] text-foreground hover:bg-primary/15 disabled:opacity-60"
                            >
                              {startingId === day.variantId ? "Opening…" : "Begin"}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 4 PATHS · 11 PARTS — Karma, Bhakti, Jnana, Raja and the 7-day programs */}
        <section className="mb-5 rounded-2xl border border-border/50 bg-card/50 p-4" aria-label="Four yogic paths and eleven parts">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">4 Paths · 11 Parts</p>
              <h2 className="font-serif text-lg leading-snug">Karma, Bhakti, Jnana, Raja — eleven 7-day parts</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Each part is 7 days; every day runs a universe session inside that path&apos;s domains.
              </p>
            </div>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {YOGA_PATHS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setYogaPath(yogaPath === p.id ? "" : p.id);
                  resetPage();
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  yogaPath === p.id
                    ? "border-primary/60 bg-primary/10"
                    : "border-border/40 bg-background/40 hover:border-primary/40"
                }`}
              >
                <div className="text-xs font-medium text-foreground/90">
                  {p.name} {p.sanskrit && <span className="text-muted-foreground">{p.sanskrit}</span>}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{p.essence}</p>
                <p className="mt-1 text-[10px] text-muted-foreground/80">
                  {p.domains.length} domains · {parts.filter((part) => part.path === p.id).length} parts ·{" "}
                  {p.levelNames.length} levels
                </p>
              </button>
            ))}
          </div>
          <div className="mt-3 space-y-1.5">
            {parts.map((part) => {
              const open = openPart === part.slug;
              return (
                <div key={part.slug} className="rounded-xl border border-border/40 bg-background/40">
                  <button
                    type="button"
                    onClick={() => setOpenPart(open ? null : part.slug)}
                    className="flex w-full flex-wrap items-center justify-between gap-2 px-3 py-2 text-left text-xs"
                    aria-expanded={open}
                  >
                    <span className="text-foreground/90">
                      Part {part.index} · {part.title}{" "}
                      <span className="text-muted-foreground">· {part.guru}</span>
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-primary/80">
                      {getYogaPath(part.path)?.name} · 7 days
                    </span>
                  </button>
                  {open && (
                    <div className="space-y-1 border-t border-border/40 p-2">
                      {part.days.map((day) => (
                        <div
                          key={day.day}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[11px] hover:bg-muted/30"
                        >
                          <div className="min-w-0">
                            <span className="text-foreground/90">
                              Day {day.day} · {day.title}
                            </span>
                            <span className="ml-2 text-muted-foreground">
                              → {getSessionDomain(day.universeDomain)?.label}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => void beginId(day.variantId)}
                            disabled={startingId !== null}
                            className="shrink-0 rounded-full border border-primary/50 px-2.5 py-1 text-[11px] text-foreground hover:bg-primary/15 disabled:opacity-60"
                          >
                            {startingId === day.variantId ? "Opening…" : "Begin"}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mb-5" aria-label="Domains">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDomain("all");
                resetPage();
              }}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${
                domain === "all"
                  ? "border-primary/60 bg-primary/15 text-foreground"
                  : "border-border/50 text-muted-foreground hover:border-primary/40"
              }`}
            >
              All domains · {stats.total.toLocaleString()}
            </button>
            {SESSION_DOMAINS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDomain(d.id);
                  resetPage();
                }}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${
                  domain === d.id
                    ? "border-primary/60 bg-primary/15 text-foreground"
                    : "border-border/50 text-muted-foreground hover:border-primary/40"
                }`}
              >
                {d.label} · {stats.byDomain[d.id].total.toLocaleString()}
              </button>
            ))}
          </div>
        </section>

        <section className="mb-6 flex flex-wrap items-center gap-2" aria-label="Filters">
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              resetPage();
            }}
            placeholder="Search sessions, e.g. first witness, anger, sleep"
            className="min-w-[220px] flex-1 rounded-full border border-border/60 bg-card/60 px-4 py-2 text-sm outline-none focus:border-primary/50"
          />
          <select
            value={context}
            onChange={(e) => {
              setContext(e.target.value);
              resetPage();
            }}
            className="rounded-full border border-border/60 bg-card/60 px-3 py-2 text-sm"
            aria-label="Life context"
          >
            <option value="">Every context</option>
            {CONTEXTS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={depth}
            onChange={(e) => {
              setDepth(e.target.value);
              resetPage();
            }}
            className="rounded-full border border-border/60 bg-card/60 px-3 py-2 text-sm"
            aria-label="Depth"
          >
            <option value="">Every depth</option>
            {DEPTHS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <select
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              resetPage();
            }}
            className="rounded-full border border-border/60 bg-card/60 px-3 py-2 text-sm"
            aria-label="Experience mode"
          >
            <option value="">Every mode</option>
            {MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            value={lifeDomain}
            onChange={(e) => {
              setLifeDomain(e.target.value);
              resetPage();
            }}
            className="rounded-full border border-border/60 bg-card/60 px-3 py-2 text-sm"
            aria-label="Life domain"
          >
            <option value="">Every life domain</option>
            {LIFE_DOMAINS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
          <select
            value={yogaPath}
            onChange={(e) => {
              setYogaPath(e.target.value);
              resetPage();
            }}
            className="rounded-full border border-border/60 bg-card/60 px-3 py-2 text-sm"
            aria-label="Yogic path"
          >
            <option value="">Every yogic path</option>
            {YOGA_PATHS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </section>

        <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {result.total.toLocaleString()} matching session{result.total === 1 ? "" : "s"}
          </span>
          <span>
            Page {safePage + 1} of {totalPages.toLocaleString()}
          </span>
        </div>

        {result.sessions.length === 0 ? (
          <div className="rounded-2xl border border-border/50 bg-card/50 p-8 text-center text-sm text-muted-foreground">
            No sessions match these filters. Broaden the domain or clear the search.
          </div>
        ) : (
          <div className="space-y-3">
            {result.sessions.map((session) => {
              const domainMeta = getSessionDomain(session.classification.domain);
              const open = expandedId === session.id;
              return (
                <article key={session.id} className="rounded-2xl border border-border/50 bg-card/60 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        <span>{domainMeta?.label ?? session.classification.domain}</span>
                        <span aria-hidden>·</span>
                        <span>{session.classification.subdomain}</span>
                        <span aria-hidden>·</span>
                        <span>{CONTEXTS.find((c) => c.id === session.context)?.label}</span>
                        <span aria-hidden>·</span>
                        <span>{DEPTHS.find((d) => d.id === session.depth)?.label}</span>
                        <span aria-hidden>·</span>
                        <span>{MODES.find((m) => m.id === session.mode)?.label}</span>
                        {session.lifeDomains.length > 0 && (
                          <>
                            <span aria-hidden>·</span>
                            <span className="text-primary/80">
                              {session.lifeDomains.map((id) => lifeDomainLabel(id)).join(" / ")}
                            </span>
                          </>
                        )}
                        {session.yogaPaths.length > 0 && (
                          <>
                            <span aria-hidden>·</span>
                            <span className="text-amber-200/80">
                              {session.yogaPaths.map((id) => getYogaPath(id)?.name ?? id).join(" / ")}
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="mt-1 font-serif text-xl leading-snug">{session.title}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{session.objective.primary}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                        <span>{session.experience.steps.length} steps</span>
                        <span aria-hidden>·</span>
                        <span>
                          {session.experience.steps.reduce((sum, s) => sum + s.durationMinutes, 0)} min
                        </span>
                        <span aria-hidden>·</span>
                        <span className="font-mono text-[10px]">{session.id}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(open ? null : session.id)}
                        className="rounded-full border border-border/60 px-3 py-1.5 text-xs text-foreground/80 transition hover:border-primary/40"
                        aria-expanded={open}
                      >
                        {open ? "Hide structure" : "View structure"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void begin(session)}
                        disabled={startingId !== null}
                        className="rounded-full border border-primary/60 bg-primary/15 px-3 py-1.5 text-xs text-foreground transition hover:bg-primary/25 disabled:opacity-60"
                      >
                        {startingId === session.id ? "Opening…" : "Begin sitting"}
                      </button>
                    </div>
                  </div>

                  {open && (
                    <div className="mt-4 grid gap-4 border-t border-border/40 pt-4 md:grid-cols-2">
                      <div>
                        <h3 className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Experience</h3>
                        <p className="mt-1 text-xs leading-relaxed text-foreground/80">
                          {session.experience.introduction}
                        </p>
                        <ol className="mt-3 space-y-2">
                          {session.experience.steps.map((step) => (
                            <li key={step.order} className="rounded-lg border border-border/40 bg-background/40 p-2.5">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-medium text-foreground/90">
                                  {step.order}. {step.title}
                                </span>
                                <span className="text-muted-foreground">{step.durationMinutes} min</span>
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{step.instruction}</p>
                              <p className="mt-1 font-mono text-[10px] text-muted-foreground/80">
                                widget: {step.widgetId} · engine: {step.engine}
                              </p>
                            </li>
                          ))}
                        </ol>
                        <p className="mt-3 text-xs italic text-muted-foreground">{session.experience.conclusion}</p>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                            What it observes
                          </h3>
                          <ul className="mt-2 space-y-1.5">
                            {[
                              ...session.tracking.inputMetrics,
                              ...session.tracking.outputMetrics,
                              ...session.tracking.reflectionMetrics,
                            ].map((metric) => (
                              <li key={metric.id} className="flex items-start justify-between gap-2 text-[11px]">
                                <span className="text-foreground/80">{metric.label}</span>
                                <span
                                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${evidenceTone(metric.evidence)}`}
                                >
                                  {EVIDENCE_LABEL[metric.evidence] ?? metric.evidence}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h3 className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                            Adaptation &amp; safety
                          </h3>
                          <ul className="mt-2 space-y-1 text-[11px] text-muted-foreground">
                            {session.adaptation.difficultyRules.map((rule) => (
                              <li key={rule}>{rule}</li>
                            ))}
                            {session.eligibility.exclusionRules.map((rule) => (
                              <li key={rule} className="text-amber-200/80">
                                {rule}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h3 className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Progression</h3>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            Prerequisites: {session.progression.prerequisites.join(", ") || "none"} · Next:{" "}
                            {session.progression.recommendedNext.join(", ") || "open"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <nav className="mt-6 flex items-center justify-between gap-3" aria-label="Pagination">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={safePage === 0}
            className="rounded-full border border-border/60 px-4 py-2 text-sm text-foreground/80 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-muted-foreground">
            {safePage * PAGE_SIZE + 1}–
            {Math.min((safePage + 1) * PAGE_SIZE, result.total).toLocaleString()} of{" "}
            {result.total.toLocaleString()}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={safePage >= totalPages - 1}
            className="rounded-full border border-border/60 px-4 py-2 text-sm text-foreground/80 disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      </div>
    </main>
  );
}
