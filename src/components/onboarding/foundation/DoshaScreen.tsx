import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AYURVEDA_QUESTIONS, type DoshaId } from "@/lib/wisdom/systems";

interface Props {
  value: Record<string, DoshaId>;
  onChange: (value: Record<string, DoshaId>) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function DoshaScreen({ value, onChange, onNext, onBack }: Props) {
  const answered = AYURVEDA_QUESTIONS.filter((q) => value[q.id] !== undefined).length;
  const ready = answered === AYURVEDA_QUESTIONS.length;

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
          <span className="text-[10px] uppercase tracking-[0.28em] text-primary/80">Ayurveda · dosha reflection</span>
        </div>

        <h1 className="font-display text-2xl leading-snug sm:text-3xl">Six questions, three qualities.</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          A self-reflection quiz for body–mind tendencies (vata · pitta · kapha). It is not a medical or constitutional diagnosis.
        </p>

        <div className="mt-5 space-y-3">
          {AYURVEDA_QUESTIONS.map((q, qi) => (
            <section key={q.id} className="rounded-2xl border border-border/40 bg-card/40 p-3">
              <p className="text-xs text-foreground/90">
                {qi + 1}. {q.prompt}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {q.options.map((opt) => {
                  const active = value[q.id] === opt.dosha;
                  return (
                    <button
                      key={`${q.id}-${opt.dosha}`}
                      type="button"
                      onClick={() => onChange({ ...value, [q.id]: opt.dosha })}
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
            </section>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <span className="text-[11px] text-muted-foreground">
            {answered}/{AYURVEDA_QUESTIONS.length} answered
          </span>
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
