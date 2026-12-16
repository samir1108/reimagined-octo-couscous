/**
 * ReactionReplayWidget — reconstruct one reaction, then run the pause
 * (upgrades write_three_beats from writing-only to a full replay arc).
 *
 * Trigger → body signal → urge → 10-second hold (the pause that wasn't
 * taken) → alternative door. Each step is skippable; the payload records
 * the whole arc so the Twin sees trigger/signal/urge patterns over time.
 */
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { HoldRing } from "./HoldRing";

interface Props {
  prompt?: string;
  onComplete: (payload: Record<string, unknown>) => void;
}

type StepId = "trigger" | "signal" | "urge" | "pause" | "alt";

const SIGNALS = [
  { value: "jaw", label: "Jaw clenched" },
  { value: "heat", label: "Face heated" },
  { value: "chest", label: "Chest tightened" },
  { value: "restless", label: "Restless hands" },
  { value: "blank", label: "Went numb / blank" },
] as const;

const ALTS = [
  { value: "respond", label: "Respond, not react" },
  { value: "wait", label: "Wait 24 hours" },
  { value: "ask", label: "Ask instead of assume" },
  { value: "letgo", label: "Let it pass" },
] as const;

const ORDER: StepId[] = ["trigger", "signal", "urge", "pause", "alt"];

export function ReactionReplayWidget({ prompt, onComplete }: Props) {
  const [step, setStep] = useState<StepId>("trigger");
  const [trigger, setTrigger] = useState("");
  const [signal, setSignal] = useState("");
  const [urge, setUrge] = useState("");
  const startedRef = useRef(Date.now());

  const idx = ORDER.indexOf(step);

  const go = (next: StepId) => setStep(next);
  const skip = () => {
    const next = ORDER[idx + 1];
    if (next) go(next);
    else finish("");
  };

  const finish = (altValue: string) => {
    onComplete({
      trigger: trigger.trim() || "(skipped)",
      signal: signal || "(skipped)",
      urge: urge.trim() || "(skipped)",
      heldSec: 10,
      alt: altValue || "(skipped)",
      durationSec: Math.round((Date.now() - startedRef.current) / 1000),
    });
  };

  const dots = (
    <div className="flex justify-center gap-2" aria-hidden="true">
      {ORDER.map((s, i) => (
        <span
          key={s}
          className={`h-2 w-2 rounded-full transition-colors ${
            i < idx ? "bg-emerald-400/70" : i === idx ? "bg-primary" : "bg-border"
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="w-full space-y-5">
      {prompt && step === "trigger" && (
        <p className="text-sm text-muted-foreground font-body leading-relaxed text-center px-2">{prompt}</p>
      )}
      {dots}

      {step === "trigger" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <p className="text-sm font-body text-foreground/90 text-center">One recent moment that hooked you. What happened?</p>
          <textarea
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            rows={3}
            autoFocus
            placeholder="they ignored my message…"
            className="w-full resize-none rounded-xl border border-border/30 bg-muted/20 px-3.5 py-2.5 text-sm font-body text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
          />
          <Row onNext={() => go("signal")} onSkip={skip} nextLabel="Continue →" />
        </motion.div>
      )}

      {step === "signal" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <p className="text-sm font-body text-foreground/90 text-center">Where did it hit first?</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SIGNALS.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => { setSignal(s.value); go("urge"); }}
                className="rounded-xl border border-border/30 bg-card/50 px-2 py-3 text-xs font-display text-foreground/85 transition-all hover:border-primary/40 hover:-translate-y-0.5"
              >
                {s.label}
              </button>
            ))}
          </div>
          <SkipRow onSkip={skip} />
        </motion.div>
      )}

      {step === "urge" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <p className="text-sm font-body text-foreground/90 text-center">What did the body want to do?</p>
          <input
            type="text"
            value={urge}
            onChange={(e) => setUrge(e.target.value)}
            autoFocus
            placeholder="send another message…"
            maxLength={140}
            onKeyDown={(e) => { if (e.key === "Enter") go("pause"); }}
            className="w-full rounded-xl border border-border/30 bg-muted/20 px-3.5 py-2.5 text-sm font-body text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
          />
          <Row onNext={() => go("pause")} onSkip={skip} nextLabel="Run the pause →" />
        </motion.div>
      )}

      {step === "pause" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-4">
          <p className="text-sm font-body text-foreground/90 text-center max-w-xs">
            Now run the 10-second pause you didn&apos;t take then.
          </p>
          <HoldRing seconds={10} onHeld={() => go("alt")} label="Stay with the urge — watch it peak and begin to fall." />
          <SkipRow onSkip={skip} />
        </motion.div>
      )}

      {step === "alt" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <p className="text-sm font-body text-foreground/90 text-center">With the gap installed, which door opens?</p>
          <div className="grid grid-cols-2 gap-2">
            {ALTS.map((a) => (
              <button
                key={a.value}
                type="button"
                onClick={() => finish(a.value)}
                className="rounded-xl border border-border/30 bg-card/50 px-2 py-3 text-xs font-display text-foreground/85 transition-all hover:border-primary/40 hover:-translate-y-0.5"
              >
                {a.label}
              </button>
            ))}
          </div>
          <SkipRow onSkip={() => finish("")} />
        </motion.div>
      )}
    </div>
  );
}

function Row({ onNext, onSkip, nextLabel }: { onNext: () => void; onSkip: () => void; nextLabel: string }) {
  return (
    <div className="flex justify-center gap-2">
      <button
        type="button"
        onClick={onNext}
        className="rounded-full bg-primary px-4 py-2 text-xs font-display font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
      >
        {nextLabel}
      </button>
      <button
        type="button"
        onClick={onSkip}
        className="rounded-full px-3 py-2 text-xs font-display text-muted-foreground hover:text-foreground transition-colors"
      >
        skip
      </button>
    </div>
  );
}

function SkipRow({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="text-center">
      <button
        type="button"
        onClick={onSkip}
        className="text-[11px] font-display text-muted-foreground/70 hover:text-foreground transition-colors"
      >
        skip
      </button>
    </div>
  );
}
