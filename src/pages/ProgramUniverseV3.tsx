/**
 * Program Universe — browse the 10,000 programs, filter across every axis
 * (path · karma level · tradition · svadharma · profession · country · state
 * · language · age · sessions) and open one to run its sessions.
 *
 * Route: /app/programs-universe
 */

import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Search, Share2, Sparkles, X } from "lucide-react";
import { Button, Input } from "@/design-system";
import {
  decodeUniverseProgram,
  filterUniverseIndices,
  getUniverseProgram,
  PROGRAM_UNIVERSE_TOTAL,
  statesForCountry,
  universeFacets,
  type UniverseFacetKey,
  type UniverseFilters,
  type UniverseProgram,
  type UniverseSession,
} from "@/lib/programs/universe";
import { compileProgramArc } from "@/lib/programs/universe/compiler";
import { readUniverseProgress, readUniverseStreak } from "@/lib/programs/universe/progress";
import { shareUniverseCard } from "@/lib/programs/universe/shareCard";

const PAGE_SIZE = 48;

const SIZE_OPTIONS: Array<{ value: UniverseFilters["size"]; label: string }> = [
  { value: "single", label: "One sitting" },
  { value: "short", label: "2–10 sessions" },
  { value: "long", label: "11–30 sessions" },
  { value: "epic", label: "31–100 sessions" },
];

function FacetSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string; count: number }>;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="truncate text-[9px] uppercase tracking-[0.24em] text-muted-foreground/75">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full truncate rounded-xl border border-border/50 bg-card/70 px-3 text-[13px] text-foreground outline-none transition-colors focus:border-primary/50"
      >
        <option value="">All</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label} ({o.count})
          </option>
        ))}
      </select>
    </label>
  );
}

function ProgramCard({
  program,
  onOpen,
}: {
  program: UniverseProgram;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-border/40 bg-card/60 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card/90"
    >
      <div className="flex items-start justify-between gap-2">
        <span
          aria-hidden="true"
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${program.coverGradient} text-base text-white shadow-md`}
        >
          {program.icon}
        </span>
        <span className="rounded-full border border-border/50 bg-background/60 px-2 py-0.5 text-[10px] tabular-nums text-muted-foreground">
          {program.sessionCount} {program.sessionCount === 1 ? "session" : "sessions"}
        </span>
      </div>
      <div className="space-y-1">
        <h3 className="font-display text-[17px] leading-tight tracking-tight text-foreground">
          {program.title}
        </h3>
        <p className="text-[11px] leading-relaxed text-muted-foreground">{program.subtitle}</p>
      </div>
      <div className="mt-auto flex flex-wrap gap-1.5 text-[10px] text-muted-foreground">
        <span className="rounded-full bg-background/60 px-2 py-0.5">
          L{program.karmaLevel} · {program.karmaLevelName}
        </span>
        <span className="rounded-full bg-background/60 px-2 py-0.5">{program.traditionLabel}</span>
        <span className="rounded-full bg-background/60 px-2 py-0.5">{program.languageLabel}</span>
      </div>
    </button>
  );
}

function SessionRow({
  session,
  programId,
  done,
  review,
  onBegin,
}: {
  session: UniverseSession;
  programId: string;
  done: boolean;
  review?: boolean;
  onBegin: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/50 px-4 py-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border/50 text-[12px] tabular-nums text-muted-foreground">
        {String(session.index).padStart(2, "0")}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-foreground">{session.intent}</p>
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">
          {session.phase} · {session.targetMinutes} min · {session.atoms.length} steps
          {review ? " · review" : ""}
        </p>
      </div>
      {done ? (
        <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] text-primary">
          Done
        </span>
      ) : null}
      <Button size="sm" variant="secondary" onClick={onBegin} aria-label={`Begin session ${session.index} of ${programId}`}>
        Begin
      </Button>
    </div>
  );
}

export default function ProgramUniverseV3() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("p");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<UniverseFilters>({});
  const [ageOpen, setAgeOpen] = useState(false);

  const active: UniverseFilters = useMemo(
    () => ({ ...filters, query }),
    [filters, query],
  );

  const indices = useMemo(() => filterUniverseIndices(active), [active]);
  const visible = indices.slice(0, page * PAGE_SIZE);

  const facet = (key: UniverseFacetKey) => universeFacets(active, key);

  const set = (patch: Partial<UniverseFilters>) => {
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      ...patch,
      ...(patch.country !== undefined ? { state: undefined } : {}),
    }));
  };

  const clearAll = () => {
    setPage(1);
    setFilters({});
    setQuery("");
  };

  const selected = selectedId ? getUniverseProgram(selectedId) : null;
  const activeCount = Object.values(filters).filter(Boolean).length + (query.trim() ? 1 : 0);

  if (selected) {
    return (
      <ProgramDetail
        program={selected}
        onBack={() => {
          setSearchParams({});
        }}
        onBegin={(sessionIndex) => navigate(`/app/programs-universe/${selected.id}/${sessionIndex}`)}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pb-24 pt-6 sm:px-6">
      <header className="space-y-2">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground/80">
          The Program Universe
        </p>
        <h1 className="font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
          10,000 programs. One practice.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Every path, every duty, every land, every language, every age. One program is one
          path through 1–100 sessions — each session a sequence of live steps, each step a real
          widget. Runs through the same orb flow as your sitting.
        </p>
      </header>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setPage(1);
              setQuery(e.target.value);
            }}
            placeholder="Search path, tradition, profession, place, language…"
            className="h-11 rounded-xl pl-9"
          />
        </div>
        {activeCount > 0 ? (
          <Button variant="ghost" size="sm" onClick={clearAll}>
            <X className="mr-1 h-3.5 w-3.5" /> Clear
          </Button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <FacetSelect label="Path" value={filters.path ?? ""} onChange={(v) => set({ path: v || undefined })} options={facet("path")} />
        <FacetSelect label="Karma level" value={filters.level ?? ""} onChange={(v) => set({ level: v || undefined })} options={facet("level")} />
        <FacetSelect label="Religion · tradition" value={filters.tradition ?? ""} onChange={(v) => set({ tradition: v || undefined })} options={facet("tradition")} />
        <FacetSelect label="Svadharma · varna" value={filters.varna ?? ""} onChange={(v) => set({ varna: v || undefined })} options={facet("varna")} />
        <FacetSelect label="Profession" value={filters.profession ?? ""} onChange={(v) => set({ profession: v || undefined })} options={facet("profession")} />
        <FacetSelect label="Country" value={filters.country ?? ""} onChange={(v) => set({ country: v || undefined })} options={facet("country")} />
        <FacetSelect
          label="State / province"
          value={filters.state ?? ""}
          onChange={(v) => set({ state: v || undefined })}
          options={statesForCountry(filters.country ?? "")}
        />
        <FacetSelect label="Language" value={filters.language ?? ""} onChange={(v) => set({ language: v || undefined })} options={facet("language")} />
        <FacetSelect label="Age band" value={filters.age ?? ""} onChange={(v) => set({ age: v || undefined })} options={facet("age")} />
        <FacetSelect
          label="Sessions"
          value={filters.size ?? ""}
          onChange={(v) => set({ size: (v || undefined) as UniverseFilters["size"] })}
          options={SIZE_OPTIONS.map((s) => ({
            value: s.value ?? "",
            label: s.label,
            count: facet("size").find((f) => f.value === s.value)?.count ?? 0,
          }))}
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          {indices.length.toLocaleString()} of {PROGRAM_UNIVERSE_TOTAL.toLocaleString()} programs
        </p>
        <Button variant="ghost" size="sm" onClick={() => setAgeOpen((v) => !v)}>
          <Sparkles className="mr-1 h-3.5 w-3.5" />
          {ageOpen ? "Hide ladder" : "Karma-yoga ladder"}
        </Button>
      </div>

      {ageOpen ? (
        <div className="grid gap-2 rounded-2xl border border-border/40 bg-card/40 p-4 sm:grid-cols-2">
          {Array.from({ length: 7 }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => set({ level: String(i + 1) })}
              className="rounded-xl border border-border/40 px-3 py-2 text-left text-[12px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <span className="font-medium text-foreground">L{i + 1}</span> · {facet("level").find((f) => f.value === String(i + 1))?.label ?? ""}
            </button>
          ))}
        </div>
      ) : null}

      {indices.length === 0 ? (
        <div className="rounded-2xl border border-border/40 bg-card/40 p-10 text-center">
          <p className="text-sm text-muted-foreground">No program matches these filters.</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={clearAll}>
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((index) => {
              const program = decodeUniverseProgram(index);
              if (!program) return null;
              return (
                <ProgramCard
                  key={program.id}
                  program={program}
                  onOpen={() => setSearchParams({ p: program.id })}
                />
              );
            })}
          </div>
          {indices.length > visible.length ? (
            <div className="flex justify-center pt-2">
              <Button variant="secondary" onClick={() => setPage((p) => p + 1)}>
                Show {Math.min(PAGE_SIZE, indices.length - visible.length)} more
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

function ProgramDetail({
  program,
  onBack,
  onBegin,
}: {
  program: UniverseProgram;
  onBack: () => void;
  onBegin: (sessionIndex: number) => void;
}) {
  const arc = useMemo(() => compileProgramArc(program), [program]);
  const sessions = arc.sessions;
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? sessions : sessions.slice(0, 12);
  const doneSessions = useMemo(() => new Set(readUniverseProgress(program.id)), [program.id]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-24 pt-6 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All programs
      </button>

      <header className="space-y-3">
        <span className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${program.coverGradient} text-2xl text-white shadow-lg`}>
          {program.icon}
        </span>
        <h1 className="font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
          {program.title}
        </h1>
        <p className="text-sm text-muted-foreground">{program.subtitle}</p>
        <p className="max-w-2xl text-sm leading-relaxed text-foreground/80">{program.description}</p>

        <div className="grid grid-cols-2 gap-2 text-[12px] sm:grid-cols-4">
          <Meta label="Karma level" value={`L${program.karmaLevel} · ${program.karmaLevelName}`} />
          <Meta label="Tradition" value={program.traditionLabel} />
          <Meta label="Svadharma" value={program.varnaLabel} />
          <Meta label="Profession" value={program.professionLabel} />
          <Meta label="Age band" value={program.ageLabel} />
          <Meta label="Language" value={program.languageLabel} />
          <Meta label="Region" value={`${program.state}, ${program.country}`} />
          <Meta label="Path" value={program.pathLabel} />
        </div>
      </header>

      <CohortCard program={program} />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
            The arc · {program.sessionCount} {program.sessionCount === 1 ? "session" : "sessions"}
          </h2>
        </div>
        <p className="text-[12px] text-muted-foreground">
          Phase 1 Foundation (first 22%) → Practice (to 62%) → Integration (to 86%) → Mastery.
          Each session has its own steps — every step an interactive widget with deep guidance.
        </p>
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground/80">
          {arc.totalSteps} compiled steps · ~{arc.totalMinutes} min · {arc.reviewSessions} spaced-review sittings
        </p>
        <div className="space-y-2">
          {shown.map((session) => (
            <SessionRow
              key={session.index}
              session={session}
              programId={program.id}
              done={doneSessions.has(session.index)}
              review={session.review}
              onBegin={() => onBegin(session.index)}
            />
          ))}
        </div>
        {sessions.length > 12 ? (
          <Button variant="ghost" size="sm" onClick={() => setExpanded((v) => !v)}>
            {expanded ? "Show fewer" : `Show all ${sessions.length} sessions`}
          </Button>
        ) : null}
      </section>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/40 bg-card/50 px-3 py-2">
      <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground/75">{label}</p>
      <p className="mt-0.5 truncate text-[12px] text-foreground">{value}</p>
    </div>
  );
}

function CohortCard({ program }: { program: UniverseProgram }) {
  const [copied, setCopied] = useState(false);
  const streak = readUniverseStreak().count;
  const invite = async () => {
    try {
      const url = `${window.location.origin}/app/programs-universe?p=${program.id}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <section className="space-y-2 rounded-2xl border border-border/40 bg-card/40 p-4">
      <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">
        Your cohort{streak > 0 ? ` · ${streak}-day streak` : ""}
      </p>
      <p className="text-sm text-foreground">
        {program.professionLabel} · {program.languageLabel} · {program.state}
      </p>
      <p className="text-[12px] leading-relaxed text-muted-foreground">
        Walk this arc beside the others carrying the same duty, in the same tongue, in the same
        land. Invite someone you know to walk it with you.
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <Button size="sm" variant="secondary" onClick={() => void invite()}>
          {copied ? "Link copied" : "Copy invite link"}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => void shareUniverseCard(program, { streak, kind: "progress" })}
        >
          <Share2 className="mr-1.5 h-3.5 w-3.5" /> Share card
        </Button>
      </div>
    </section>
  );
}
