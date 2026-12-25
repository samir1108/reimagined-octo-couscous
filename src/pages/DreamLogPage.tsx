import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LUCID_SAFETY_NOTE,
  LUCID_TECHNIQUES,
  lucidTrainingDays,
  type DreamEntry,
} from "@/lib/dreams";
import { createDreamEntry, loadDreamEntries, removeDreamEntry } from "@/lib/session-shell/api";

function formatWhen(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function DreamLogPage() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<DreamEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [narrative, setNarrative] = useState("");
  const [lucidity, setLucidity] = useState(0);
  const [vividness, setVividness] = useState(3);
  const [emotions, setEmotions] = useState("");

  useEffect(() => {
    let mounted = true;
    void loadDreamEntries(100).then((list) => {
      if (mounted) {
        setEntries(list);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  async function save() {
    if (saving) return;
    setError(null);
    setSaving(true);
    try {
      const res = await createDreamEntry({
        title,
        narrative,
        lucidity,
        vividness,
        emotions: emotions
          .split(",")
          .map((e) => e.trim())
          .filter(Boolean),
      });
      if (!res.entry) {
        setError(res.reason ?? "Could not save the dream.");
      } else {
        setEntries((prev) => [res.entry as DreamEntry, ...prev]);
        setTitle("");
        setNarrative("");
        setEmotions("");
        setLucidity(0);
        setVividness(3);
      }
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    const ok = await removeDreamEntry(id);
    if (ok) setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  const training = lucidTrainingDays();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
        <header className="mb-6">
          <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Dream Consciousness</p>
          <h1 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">The dream, met before it is interpreted</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Write what you remember. The log names a symbolic category, a chakra theme, recurring symbols and the
            waking loop it may echo — never a diagnosis, never a prediction.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate("/app/wisdom")}
              className="rounded-full border border-border/60 px-3 py-1.5 text-xs text-foreground/80 hover:border-primary/40"
            >
              Open the Wisdom hub →
            </button>
            <button
              type="button"
              onClick={() => navigate("/app/universe")}
              className="rounded-full border border-border/60 px-3 py-1.5 text-xs text-foreground/80 hover:border-primary/40"
            >
              Session universe →
            </button>
          </div>
        </header>

        {/* New dream */}
        <section className="mb-6 rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Log a dream">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">New dream</p>
          <div className="mt-3 grid gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="A title (optional) — e.g. The old house by the river"
              className="w-full rounded-xl border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary/50"
            />
            <textarea
              value={narrative}
              onChange={(e) => setNarrative(e.target.value)}
              placeholder="What happened in the dream? Plain words, fragments are fine."
              rows={4}
              className="w-full rounded-xl border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary/50"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-xs text-muted-foreground">
                Lucidity: {lucidity}/5
                <input
                  type="range"
                  min={0}
                  max={5}
                  value={lucidity}
                  onChange={(e) => setLucidity(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <label className="text-xs text-muted-foreground">
                Vividness: {vividness}/5
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={vividness}
                  onChange={(e) => setVividness(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <input
                type="text"
                value={emotions}
                onChange={(e) => setEmotions(e.target.value)}
                placeholder="Emotions, comma separated"
                className="rounded-xl border border-border/60 bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary/50"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void save()}
                disabled={saving || narrative.trim().length < 3}
                className="rounded-full border border-primary/60 bg-primary/15 px-4 py-2 text-sm text-foreground transition hover:bg-primary/25 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save dream"}
              </button>
              {error && <span className="text-xs text-amber-200/90">{error}</span>}
            </div>
          </div>
        </section>

        {/* Dream log */}
        <section className="mb-6" aria-label="Dream log">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-serif text-xl">Your dream log</h2>
            <span className="text-xs text-muted-foreground">{entries.length} dream{entries.length === 1 ? "" : "s"}</span>
          </div>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : entries.length === 0 ? (
            <div className="rounded-2xl border border-border/50 bg-card/50 p-6 text-sm text-muted-foreground">
              No dreams logged yet. Even one fragment is enough to begin.
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => (
                <article key={entry.id} className="rounded-2xl border border-border/50 bg-card/60 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        <span>{formatWhen(entry.at)}</span>
                        <span aria-hidden>·</span>
                        <span>{entry.categoryLabel}</span>
                        {entry.chakraLabel && (
                          <>
                            <span aria-hidden>·</span>
                            <span>{entry.chakraLabel}</span>
                          </>
                        )}
                        <span aria-hidden>·</span>
                        <span>lucidity {entry.lucidity}/5</span>
                      </div>
                      <h3 className="mt-1 font-serif text-lg leading-snug">{entry.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => void remove(entry.id)}
                      className="shrink-0 rounded-full border border-border/50 px-2.5 py-1 text-[11px] text-muted-foreground hover:border-primary/40"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/85">{entry.narrative}</p>
                  {(entry.symbols.length > 0 || entry.loopHints.length > 0) && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {entry.symbols.map((s) => (
                        <span key={`s-${s}`} className="rounded-full border border-border/40 px-2 py-0.5 text-[10px] text-muted-foreground">
                          {s}
                        </span>
                      ))}
                      {entry.loopHints.map((h) => (
                        <span key={`l-${h.loop}`} className="rounded-full border border-amber-300/30 px-2 py-0.5 text-[10px] text-amber-200/80">
                          loop hint: {h.label}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="mt-2 text-xs italic text-muted-foreground">{entry.reflectionPrompt}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Lucid training */}
        <section className="rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Lucid dreaming training">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Lucid dreaming — gentle 7-day training</p>
          <h2 className="mt-1 font-serif text-xl">Recall first; lucidity follows</h2>
          <p className="mt-1 text-[11px] text-amber-200/80">{LUCID_SAFETY_NOTE}</p>
          <ol className="mt-3 space-y-2">
            {training.map((day) => (
              <li key={day.day} className="rounded-xl border border-border/40 bg-background/40 p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-foreground/90">
                    Day {day.day} · {day.title}
                  </span>
                  <span className="text-muted-foreground">{day.minutes} min</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{day.practice}</p>
              </li>
            ))}
          </ol>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {LUCID_TECHNIQUES.map((tech) => (
              <div key={tech.id} className="rounded-xl border border-border/40 bg-background/40 p-3">
                <p className="text-xs font-medium text-foreground/90">{tech.name}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{tech.description}</p>
                {tech.caution && <p className="mt-1 text-[10px] text-amber-200/80">{tech.caution}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
