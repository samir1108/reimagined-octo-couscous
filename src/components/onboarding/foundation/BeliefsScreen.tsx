import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BELIEF_LIKERT_LABELS, BELIEF_STATEMENTS, beliefKey } from "@/lib/onboarding/beliefStatements";

interface Props {
  value: Record<string, number>;
  onChange: (value: Record<string, number>) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function BeliefsScreen({ value, onChange, onNext, onBack }: Props) {
  const [index, setIndex] = useState(0);
  const statement = BELIEF_STATEMENTS[index];
  const total = BELIEF_STATEMENTS.length;

  function choose(score: number) {
    onChange({ ...value, [beliefKey(statement.id)]: score });
    if (index + 1 >= total) onNext();
    else setIndex(index + 1);
  }

  function back() {
    if (index > 0) setIndex(index - 1);
    else onBack();
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background px-5 py-8 text-foreground">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={back}
            aria-label="Back"
            className="grid h-9 w-9 place-items-center rounded-full border border-border/30 text-muted-foreground hover:border-border/60 hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex flex-1 items-center gap-1.5">
            {BELIEF_STATEMENTS.map((s, i) => (
              <div
                key={s.id}
                className={`h-1 flex-1 rounded-full transition-all ${
                  i < index ? "bg-primary/70" : i === index ? "bg-primary" : "bg-border/30"
                }`}
              />
            ))}
          </div>
          <span className="text-[10px] tabular-nums tracking-widest text-muted-foreground/70">
            {index + 1}/{total}
          </span>
        </div>

        <p className="text-[10px] uppercase tracking-[0.3em] text-primary/80">Beliefs &amp; conditioning</p>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Answer from today — there are no wrong answers, and nothing here is a verdict.
        </p>

        <AnimatePresence mode="wait">
          <motion.div
            key={statement.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="mt-8"
          >
            <h1 className="font-display text-2xl leading-snug sm:text-[28px]">“{statement.text}”</h1>

            <div className="mt-6 space-y-2">
              {BELIEF_LIKERT_LABELS.map((label, score) => {
                const active = value[beliefKey(statement.id)] === score;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => choose(score)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition ${
                      active
                        ? "border-primary/60 bg-primary/10 text-foreground"
                        : "border-border/40 bg-card/40 text-foreground/80 hover:border-border/70"
                    }`}
                  >
                    <span>{label}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
