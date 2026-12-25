import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface StateCheckValue {
  energy: number | null;
  stress: number | null;
  sleep: number | null;
  mood: number | null;
  sleepHours: string | null;
}

interface Props {
  value: StateCheckValue;
  onChange: (value: StateCheckValue) => void;
  onNext: () => void;
  onBack: () => void;
}

const SCALES: Array<{ key: "energy" | "stress" | "sleep" | "mood"; label: string; low: string; high: string }> = [
  { key: "energy", label: "Energy right now", low: "Drained", high: "Charged" },
  { key: "stress", label: "Stress load right now", low: "Calm", high: "Overloaded" },
  { key: "sleep", label: "Sleep quality (last night)", low: "Poor", high: "Deep" },
  { key: "mood", label: "Mood right now", low: "Low", high: "Light" },
];

const SLEEP_HOURS = [
  { id: "<5", label: "Under 5h" },
  { id: "5-6", label: "5–6h" },
  { id: "6-7", label: "6–7h" },
  { id: "7-8", label: "7–8h" },
  { id: "8+", label: "8h+" },
];

export default function StateCheckScreen({ value, onChange, onNext, onBack }: Props) {
  const ready =
    value.energy !== null &&
    value.stress !== null &&
    value.sleep !== null &&
    value.mood !== null &&
    value.sleepHours !== null;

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
          <span className="text-[10px] uppercase tracking-[0.28em] text-primary/80">Today's state</span>
        </div>

        <h1 className="font-display text-2xl leading-snug sm:text-3xl">How is today, honestly?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This sets today's psych band and the dose of your first sittings. Not sure? Pick the middle.
        </p>

        <div className="mt-5 space-y-3">
          {SCALES.map((scale) => (
            <div key={scale.key} className="rounded-2xl border border-border/40 bg-card/40 p-3">
              <p className="text-xs text-foreground/90">{scale.label}</p>
              <div className="mt-2 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => {
                  const active = value[scale.key] === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => onChange({ ...value, [scale.key]: n })}
                      className={`flex-1 rounded-full border py-1.5 text-xs transition ${
                        active
                          ? "border-primary/60 bg-primary/20 text-foreground"
                          : "border-border/40 text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
                <span>{scale.low}</span>
                <span>{scale.high}</span>
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-border/40 bg-card/40 p-3">
            <p className="text-xs text-foreground/90">Hours slept last night</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SLEEP_HOURS.map((opt) => {
                const active = value.sleepHours === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...value, sleepHours: opt.id })}
                    className={`rounded-full border px-3 py-1.5 text-xs transition ${
                      active
                        ? "border-primary/60 bg-primary/20 text-foreground"
                        : "border-border/40 text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onNext}
            disabled={!ready}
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
