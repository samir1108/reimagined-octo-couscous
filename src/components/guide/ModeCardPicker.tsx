import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft, Check, ChevronRight, Clock, Search, Sparkles, X,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/design-system";
import { getModeFamilies, type GuideMode } from "@/lib/guideModes";
import { GUIDE_MODE_FRAMEWORKS } from "@/lib/guideModeFrameworks";
import { familyIcon, familyOfMode, findMode, masterForMode, modeIcon } from "@/lib/guide/modeMeta";
import { suggestModes, type ModeSuggestion } from "@/lib/guide/modeRouter";
import { getModeStats, recordModeMoodBefore, recordModeUse } from "@/lib/guide/modeAnalytics";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeMode: string;
  /** Last user message — used to suggest the most fitting modes. */
  contextText?: string;
  onSelect: (modeId: string) => void;
}

function ModeIconBox({ modeId, size = "md" }: { modeId: string; size?: "sm" | "md" | "lg" }) {
  const Icon = modeIcon(modeId);
  const cls =
    size === "lg"
      ? "h-12 w-12 rounded-2xl"
      : size === "sm"
        ? "h-7 w-7 rounded-lg"
        : "h-9 w-9 rounded-xl";
  return (
    <span
      className={`${cls} grid shrink-0 place-items-center border border-primary/20 bg-primary/[0.07] text-primary`}
    >
      <Icon className={size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-6 w-6" : "h-4 w-4"} />
    </span>
  );
}

export default function ModeCardPicker({
  open,
  onOpenChange,
  activeMode,
  contextText,
  onSelect,
}: Props) {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<string>("all");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [moodBefore, setMoodBefore] = useState<number | null>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setDetailId(null);
      setMoodBefore(null);
    }
  }, [open]);

  useEffect(() => {
    setMoodBefore(null);
  }, [detailId]);

  const families = useMemo(() => getModeFamilies(), []);

  const suggestions: ModeSuggestion[] = useMemo(
    () => suggestModes(query.trim() || contextText || "", 3),
    [query, contextText],
  );

  const recentModes: GuideMode[] = useMemo(() => {
    const stats = getModeStats();
    return Object.entries(stats)
      .filter(([, s]) => s.uses > 0 && s.lastUsedAt)
      .sort((a, b) => new Date(b[1].lastUsedAt).getTime() - new Date(a[1].lastUsedAt).getTime())
      .slice(0, 5)
      .map(([id]) => findMode(id))
      .filter((m): m is GuideMode => Boolean(m));
  }, [open]);

  const q = query.trim().toLowerCase();
  const visibleFamilies = families.filter((f) => family === "all" || f.id === family);
  const filtered = visibleFamilies.map((f) => ({
    ...f,
    entries: f.entries.filter((m) => {
      if (!q) return true;
      return (
        m.label.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.id.includes(q)
      );
    }),
  }));

  const detail = detailId ? findMode(detailId) : null;
  const detailFramework = detailId ? GUIDE_MODE_FRAMEWORKS[detailId] : undefined;

  const pick = (modeId: string) => {
    if (modeId !== "auto") {
      recordModeUse(modeId);
      if (moodBefore !== null) recordModeMoodBefore(modeId, moodBefore);
    }
    onSelect(modeId);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col border-border/40 bg-background/95 p-0 backdrop-blur-xl sm:max-w-lg"
      >
        <SheetHeader className="shrink-0 px-4 pb-2 pt-4">
          <SheetTitle className="flex items-center gap-2 font-display text-lg">
            {detail ? (
              <button
                type="button"
                onClick={() => setDetailId(null)}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> All modes
              </button>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-primary" />
                Choose a mode
                <span className="font-body text-xs font-normal text-muted-foreground">
                  · {families.reduce((n, f) => n + f.entries.length, 0)} modes
                </span>
              </>
            )}
          </SheetTitle>
        </SheetHeader>

        {detail ? (
          <div className="flex-1 overflow-y-auto px-4 pb-6">
            <div className="flex items-start gap-3 pt-2">
              <ModeIconBox modeId={detail.id} size="lg" />
              <div className="min-w-0">
                <h3 className="font-display text-xl font-semibold text-foreground">{detail.label}</h3>
                <p className="mt-0.5 font-body text-[12.5px] leading-relaxed text-muted-foreground">
                  {detail.description}
                </p>
              </div>
            </div>

            {(() => {
              const master = masterForMode(detail.id);
              if (!master) return null;
              return (
                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-border/35 bg-background/30 px-2.5 py-1">
                  {master.image && (
                    <img src={master.image} alt="" className="h-5 w-5 rounded-full object-cover" />
                  )}
                  <span className="text-[10.5px] text-muted-foreground">
                    Held in the lineage of <span className="text-foreground/85">{master.name}</span>
                  </span>
                </div>
              );
            })()}

            {detailFramework && (
              <div className="mt-5 space-y-3.5">
                <p className="text-[12.5px] leading-relaxed text-foreground/85">{detailFramework.purpose}</p>

                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-border/35 px-2.5 py-1 text-[10px] text-muted-foreground">
                    {detailFramework.lineage}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border/35 px-2.5 py-1 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> {detailFramework.duration}
                  </span>
                </div>

                <div>
                  <p className="mb-1.5 text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70">
                    How it moves
                  </p>
                  <ol className="space-y-1.5">
                    {detailFramework.arc.map((phase, i) => (
                      <li key={phase.phase} className="flex items-start gap-2.5 text-[12px]">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-primary/25 bg-primary/10 text-[10px] text-primary">
                          {i + 1}
                        </span>
                        <span className="text-foreground/85">
                          <span className="font-display">{phase.phase}</span>
                          <span className="text-muted-foreground"> — {phase.goal}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                {detailFramework.openers?.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70">
                      It may open with
                    </p>
                    <ul className="space-y-1">
                      {detailFramework.openers.slice(0, 3).map((o) => (
                        <li key={o} className="text-[12px] italic text-muted-foreground">
                          "{o}"
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-2.5">
                    <p className="mb-1 text-[9px] uppercase tracking-[0.18em] text-emerald-300/80">It does</p>
                    <p className="text-[11px] leading-snug text-foreground/80">
                      {detailFramework.dos.slice(0, 3).join(" · ")}
                    </p>
                  </div>
                  <div className="rounded-xl border border-rose-400/20 bg-rose-400/[0.04] p-2.5">
                    <p className="mb-1 text-[9px] uppercase tracking-[0.18em] text-rose-300/80">It won't</p>
                    <p className="text-[11px] leading-snug text-foreground/80">
                      {detailFramework.donts.slice(0, 3).join(" · ")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5">
              <p className="mb-1.5 text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70">
                How do you feel right now?
              </p>
              <div className="flex gap-1.5">
                {["😞", "😕", "😐", "🙂", "😊"].map((face, i) => {
                  const value = i + 1;
                  const active = moodBefore === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-label={`Mood ${value} of 5`}
                      aria-pressed={active}
                      onClick={() => setMoodBefore(active ? null : value)}
                      className={`grid h-9 w-9 place-items-center rounded-xl border text-base transition ${
                        active
                          ? "border-primary/45 bg-primary/10"
                          : "border-border/35 hover:border-primary/35"
                      }`}
                    >
                      {face}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => pick(detail.id)}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-display font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Begin with {detail.label}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            {/* Search */}
            <div className="shrink-0 px-4 pb-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What's happening? Search a mode…"
                  className="w-full rounded-xl border border-border/40 bg-background/40 py-2.5 pl-9 pr-9 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-muted/40"
                  >
                    <X className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-6">
              {/* Suggested */}
              {suggestions.length > 0 && (
                <div className="mb-4">
                  <p className="mb-2 text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70">
                    Suggested
                  </p>
                  <div className="space-y-1.5">
                    {suggestions.map((s) => (
                      <button
                        key={s.modeId}
                        type="button"
                        onClick={() => setDetailId(s.modeId)}
                        className="flex w-full items-center gap-2.5 rounded-2xl border border-primary/25 bg-primary/[0.05] px-3 py-2 text-left transition hover:border-primary/45 hover:bg-primary/10"
                      >
                        <ModeIconBox modeId={s.modeId} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-[12.5px] text-foreground">{s.label}</span>
                          <span className="block truncate text-[10.5px] text-muted-foreground">{s.reason}</span>
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent */}
              {recentModes.length > 0 && !q && (
                <div className="mb-4">
                  <p className="mb-2 text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70">
                    Recently used
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {recentModes.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setDetailId(m.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border/35 bg-background/30 px-2.5 py-1.5 text-[11px] text-foreground/85 transition hover:border-primary/35 hover:text-primary"
                      >
                        <ModeIconBox modeId={m.id} size="sm" />
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Auto */}
              {!q && family === "all" && (
                <button
                  type="button"
                  onClick={() => pick("auto")}
                  className={`mb-4 flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition ${
                    activeMode === "auto"
                      ? "border-primary/40 bg-primary/10"
                      : "border-border/35 bg-background/25 hover:border-primary/35"
                  }`}
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl border border-primary/20 bg-primary/[0.07] text-primary">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[13px] text-foreground">Auto</span>
                    <span className="block text-[11px] text-muted-foreground">
                      Let the Guide choose the best mode for this moment
                    </span>
                  </span>
                  {activeMode === "auto" && <Check className="h-4 w-4 text-primary" />}
                </button>
              )}

              {/* Family chips */}
              <div className="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 pb-1">
                <button
                  type="button"
                  onClick={() => setFamily("all")}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-display transition ${
                    family === "all"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border/30 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  All
                </button>
                {families.map((f) => {
                  const Icon = familyIcon(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFamily(f.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-display transition ${
                        family === f.id
                          ? "bg-primary text-primary-foreground"
                          : "border border-border/30 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-3 w-3" /> {f.label}
                    </button>
                  );
                })}
              </div>

              {/* Cards */}
              {filtered.every((f) => f.entries.length === 0) ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No mode matches "{query}". Try another word — or let Auto choose.
                </p>
              ) : (
                <div className="space-y-4">
                  {filtered.map((f) =>
                    f.entries.length === 0 ? null : (
                      <div key={f.id}>
                        <p className="mb-2 text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70">
                          {f.label}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {f.entries.map((m) => {
                            const active = activeMode === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setDetailId(m.id)}
                                className={`group flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                                  active
                                    ? "border-primary/45 bg-primary/[0.08]"
                                    : "border-border/35 bg-background/25 hover:border-primary/35 hover:bg-primary/[0.04]"
                                }`}
                              >
                                <div className="flex w-full items-start justify-between">
                                  <ModeIconBox modeId={m.id} />
                                  {active && <Check className="h-3.5 w-3.5 text-primary" />}
                                </div>
                                <span className="mt-2 font-display text-[12.5px] font-medium text-foreground">
                                  {m.label}
                                </span>
                                <span className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-muted-foreground">
                                  {m.description}
                                </span>
                                <span className="mt-2 inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.15em] text-muted-foreground/55">
                                  {familyOfMode(m.id) === f.id ? "Open →" : "Open →"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
