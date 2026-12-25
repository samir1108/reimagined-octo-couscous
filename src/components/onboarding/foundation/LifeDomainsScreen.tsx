import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LIFE_DOMAINS } from "@/lib/session/universe/lifeDomains";

export interface LifeDomainsValue {
  domains: string[];
  ratings: Record<string, number>;
  values: string[];
  intention: string;
}

interface Props {
  value: LifeDomainsValue;
  onChange: (value: LifeDomainsValue) => void;
  onNext: () => void;
  onBack: () => void;
}

const VALUE_OPTIONS = [
  "Honesty", "Compassion", "Courage", "Freedom", "Discipline", "Devotion",
  "Creativity", "Family", "Service", "Learning", "Peace", "Truth",
];
const RATING_LABELS = ["Struggling", "Shaky", "Okay", "Good", "Thriving"];

export default function LifeDomainsScreen({ value, onChange, onNext, onBack }: Props) {
  const toggleDomain = (id: string) => {
    const active = value.domains.includes(id);
    if (active) {
      const domains = value.domains.filter((d) => d !== id);
      const ratings = { ...value.ratings };
      delete ratings[id];
      onChange({ ...value, domains, ratings });
    } else if (value.domains.length < 3) {
      onChange({ ...value, domains: [...value.domains, id], ratings: { ...value.ratings, [id]: value.ratings[id] ?? 3 } });
    }
  };
  const setRating = (id: string, rating: number) => onChange({ ...value, ratings: { ...value.ratings, [id]: rating } });
  const toggleValue = (v: string) => {
    const active = value.values.includes(v);
    if (active) onChange({ ...value, values: value.values.filter((x) => x !== v) });
    else if (value.values.length < 3) onChange({ ...value, values: [...value.values, v] });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="min-h-[100dvh] bg-background px-5 py-8 text-foreground"
    >
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-5 flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Back"
            className="grid h-9 w-9 place-items-center rounded-full border border-border/30 text-muted-foreground hover:border-border/60 hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[10px] uppercase tracking-[0.28em] text-primary/80">Life domains</span>
        </div>

        <h1 className="font-display text-2xl leading-snug sm:text-3xl">Where should the practice land?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose up to 3 life domains and rate how each feels right now. Then choose up to 3 values that matter most this season.
        </p>

        <div className="mt-5 space-y-2">
          {LIFE_DOMAINS.map((domain) => {
            const active = value.domains.includes(domain.id);
            const rating = value.ratings[domain.id] ?? 3;
            return (
              <div
                key={domain.id}
                className={`rounded-2xl border p-3 transition ${active ? "border-primary/50 bg-primary/5" : "border-border/40 bg-card/40"}`}
              >
                <button
                  type="button"
                  onClick={() => toggleDomain(domain.id)}
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <span className={`text-sm ${active ? "text-primary" : "text-foreground/85"}`}>{domain.label}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {active ? `Now: ${RATING_LABELS[rating - 1]}` : value.domains.length >= 3 ? "Limit 3" : "Tap to add"}
                  </span>
                </button>
                {active && (
                  <div className="mt-2 flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRating(domain.id, n)}
                        className={`flex-1 rounded-full border px-2 py-1 text-[10px] transition ${
                          rating === n
                            ? "border-primary/60 bg-primary/20 text-foreground"
                            : "border-border/40 text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {RATING_LABELS[n - 1]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6">
          <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Values · up to 3</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {VALUE_OPTIONS.map((v) => {
              const active = value.values.includes(v);
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => toggleValue(v)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${
                    active ? "border-primary/60 bg-primary/15 text-foreground" : "border-border/50 text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {v}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <label className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
            Next 30 days — one line (optional)
          </label>
          <textarea
            value={value.intention}
            onChange={(e) => onChange({ ...value, intention: e.target.value.slice(0, 200) })}
            rows={2}
            placeholder="What do you want from the next 30 days?"
            className="mt-2 w-full rounded-2xl border border-border/50 bg-card/40 px-4 py-3 text-sm text-foreground outline-none focus:border-primary/60"
          />
        </div>

        <div className="mt-7 flex items-center justify-between gap-3">
          <span className="text-[11px] text-muted-foreground">
            {value.domains.length}/3 domains selected
          </span>
          <button
            type="button"
            onClick={onNext}
            disabled={value.domains.length === 0}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-display text-sm tracking-wide text-primary-foreground transition hover:bg-primary/90 disabled:opacity-30"
          >
            Continue
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
