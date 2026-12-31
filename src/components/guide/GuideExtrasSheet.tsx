import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bookmark, BookOpen, ChevronRight, Lightbulb, Mic, Play, Search, Target, Trash2, X,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/design-system";
import {
  GUIDE_JOURNEYS,
  modeLabel,
} from "@/lib/guide/guideExtras";
import {
  advanceJourney,
  getBookmarks,
  getJourneyProgress,
  getRecentInsights,
  removeBookmark,
} from "@/lib/guide/guideMemory";
import { getModeOutcomes } from "@/lib/guide/modeAnalytics";

type Tab = "journeys" | "saved" | "insights" | "outcomes";

const TABS: Array<{ id: Tab; label: string; Icon: typeof Bookmark }> = [
  { id: "journeys", label: "Journeys", Icon: Target },
  { id: "saved", label: "Saved", Icon: Bookmark },
  { id: "insights", label: "Insights", Icon: Lightbulb },
  { id: "outcomes", label: "Outcomes", Icon: BookOpen },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStartPrompt: (modeId: string, prompt: string) => void;
}

export default function GuideExtrasSheet({ open, onOpenChange, onStartPrompt }: Props) {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("journeys");
  const [query, setQuery] = useState("");
  const [refresh, setRefresh] = useState(0);

  const q = query.trim().toLowerCase();
  const journeyProgress = useMemo(() => getJourneyProgress(), [open, refresh]);
  const bookmarks = useMemo(
    () => getBookmarks().filter((b) => !q || b.content.toLowerCase().includes(q)),
    [q, open, refresh],
  );
  const insights = useMemo(
    () => getRecentInsights(20).filter((i) => !q || i.text.toLowerCase().includes(q)),
    [q, open, refresh],
  );
  const outcomes = useMemo(() => getModeOutcomes(), [open, refresh]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col border-border/40 bg-background/95 p-0 backdrop-blur-xl sm:max-w-md"
      >
        <SheetHeader className="shrink-0 px-4 pb-2 pt-4">
          <SheetTitle className="flex items-center gap-2 font-display text-lg">
            <Lightbulb className="h-4 w-4 text-primary" />
            Your Guide space
          </SheetTitle>
        </SheetHeader>

        {/* tabs */}
        <div className="shrink-0 px-4 pb-2">
          <div className="flex gap-1.5 rounded-full border border-border/35 bg-background/30 p-1">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => { setTab(id); setQuery(""); }}
                className={`inline-flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-1.5 text-[10.5px] font-display transition ${
                  tab === id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-3 w-3" /> {label}
              </button>
            ))}
          </div>
        </div>

        {(tab === "saved" || tab === "insights") && (
          <div className="shrink-0 px-4 pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tab === "saved" ? "Search saved replies…" : "Search insights…"}
                className="w-full rounded-xl border border-border/40 bg-background/40 py-2 pl-9 pr-8 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-muted/40"
                >
                  <X className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>
          </div>
        )}

        <div className="shrink-0 px-4 pb-2">
          <button
            type="button"
            onClick={() => { onOpenChange(false); navigate("/app/guide/voice"); }}
            className="flex w-full items-center gap-2 rounded-2xl border border-border/35 bg-background/25 px-3 py-2 text-left transition hover:border-primary/35"
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg border border-primary/20 bg-primary/[0.07] text-primary">
              <Mic className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[12px] text-foreground">Voice conversation</span>
              <span className="block text-[10.5px] text-muted-foreground">Speak freely — hands-free Guide mode</span>
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {tab === "journeys" && (
            <div className="space-y-2.5">
              {GUIDE_JOURNEYS.map((j) => {
                const p = journeyProgress[j.id];
                const nextDay = Math.min(j.days.length, (p?.day ?? 0) + 1);
                const dayInfo = j.days.find((d) => d.day === nextDay) || j.days[0];
                const done = (p?.day ?? 0) >= j.days.length;
                return (
                  <div key={j.id} className="rounded-2xl border border-border/35 bg-background/25 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-display text-[13.5px] font-semibold text-foreground">{j.title}</h4>
                        <p className="mt-0.5 text-[11.5px] text-muted-foreground leading-snug">{j.blurb}</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-border/35 px-2 py-0.5 text-[9.5px] text-muted-foreground">
                        {Math.min(p?.day ?? 0, j.days.length)}/{j.days.length}
                      </span>
                    </div>
                    <div className="mt-2 h-1 rounded-full bg-muted/35 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary/70"
                        style={{ width: `${Math.min(100, ((p?.day ?? 0) / j.days.length) * 100)}%` }}
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[10.5px] text-muted-foreground">
                        {done ? "Complete — revisit any day" : `Day ${nextDay}: ${modeLabel(dayInfo.modeId)}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          advanceJourney(j.id, j.days.length);
                          setRefresh((r) => r + 1);
                          onStartPrompt(dayInfo.modeId, dayInfo.prompt);
                          onOpenChange(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/25 px-3 py-1.5 text-[11px] font-display text-primary hover:bg-primary/15 transition"
                      >
                        <Play className="h-3 w-3" /> {done ? "Revisit" : p ? "Continue" : "Begin"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "saved" && (
            <div className="space-y-2">
              {bookmarks.length === 0 ? (
                <p className="py-10 text-center text-[12.5px] text-muted-foreground">
                  Saved replies will appear here. Tap <span className="text-foreground/80">Save</span> under any Guide reply.
                </p>
              ) : (
                bookmarks.map((b) => (
                  <div key={b.id} className="rounded-2xl border border-border/35 bg-background/25 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-primary/80">
                        {modeLabel(b.modeId)}
                      </span>
                      <button
                        type="button"
                        onClick={() => { removeBookmark(b.id); setRefresh((r) => r + 1); }}
                        aria-label="Remove bookmark"
                        className="rounded-full p-1 text-muted-foreground hover:text-rose-300"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/85 line-clamp-4 whitespace-pre-wrap">
                      {b.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "insights" && (
            <div className="space-y-2">
              {insights.length === 0 ? (
                <p className="py-10 text-center text-[12.5px] text-muted-foreground">
                  Insights from your conversations will be remembered here.
                </p>
              ) : (
                insights.map((ins, i) => (
                  <div key={`${ins.at}-${i}`} className="rounded-2xl border border-border/35 bg-background/25 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-primary/80">
                        {modeLabel(ins.modeId)}
                      </span>
                      <span className="text-[9.5px] text-muted-foreground/60">
                        {new Date(ins.at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/85">{ins.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "outcomes" && (
            <div className="space-y-2">
              {outcomes.length === 0 ? (
                <p className="py-10 text-center text-[12.5px] text-muted-foreground">
                  Outcomes will appear after a few sessions — how often each mode is used,
                  the mood shift, and whether it helped.
                </p>
              ) : (
                outcomes.map((o) => (
                  <div key={o.modeId} className="flex items-center gap-2 rounded-2xl border border-border/35 bg-background/25 px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[12.5px] text-foreground">{modeLabel(o.modeId)}</p>
                      <p className="text-[10.5px] text-muted-foreground">
                        {o.uses} use{o.uses === 1 ? "" : "s"}
                        {o.avgMoodShift !== null && (
                          <span> · mood {o.avgMoodShift > 0 ? "+" : ""}{o.avgMoodShift}</span>
                        )}
                        {o.helpfulPct !== null && <span> · {o.helpfulPct}% helpful</span>}
                      </p>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <p className="shrink-0 border-t border-border/30 px-4 py-2.5 text-[9.5px] leading-relaxed text-muted-foreground/60">
          If you are in immediate danger or crisis, please contact your local emergency services or a trusted
          adult right now. The Guide is a companion, not an emergency service.
        </p>
      </SheetContent>
    </Sheet>
  );
}
