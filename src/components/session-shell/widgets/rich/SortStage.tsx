/**
 * SortStage — order cards by truth (WidgetOS "object" atom).
 *
 * Tap two cards to swap; top of the list is the most true right now.
 * Ready fires once the reader confirms the order, so the spec can gate on
 * a deliberate arrangement rather than a single tap.
 */
import { useState } from "react";
import { motion } from "framer-motion";

interface Props {
  prompt: string;
  items: string[];
  onReady: (ready: boolean) => void;
  onValue: (value: unknown) => void;
}

export function SortStage({ prompt, items, onReady, onValue }: Props) {
  const [order, setOrder] = useState<string[]>(() => [...items]);
  const [first, setFirst] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  function swap(index: number) {
    if (confirmed) return;
    if (first === null) {
      setFirst(index);
      return;
    }
    const next = [...order];
    [next[first], next[index]] = [next[index], next[first]];
    setOrder(next);
    setFirst(null);
  }

  function confirm() {
    setConfirmed(true);
    onValue({ order, top: order[0] });
    onReady(true);
  }

  return (
    <div className="w-full space-y-3">
      <p className="text-center text-sm font-medium leading-relaxed">{prompt}</p>
      <p className="text-center text-[0.68rem] text-muted-foreground/70 font-body">
        Tap two cards to swap · top is the most true right now
      </p>
      <div className="space-y-2">
        {order.map((item, i) => (
          <motion.button
            key={item}
            type="button"
            layout
            onClick={() => swap(i)}
            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
              first === i
                ? "border-primary/50 bg-primary/10"
                : "border-border/30 bg-card/40 hover:border-primary/30"
            } ${confirmed ? "opacity-80" : ""}`}
            aria-label={`${i + 1}: ${item}`}
          >
            <span className="text-foreground/90">{item}</span>
            <span className="font-body text-[0.66rem] tabular-nums text-muted-foreground/60">#{i + 1}</span>
          </motion.button>
        ))}
      </div>
      {!confirmed && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={confirm}
            disabled={first !== null}
            className="rounded-full bg-primary px-4 py-2 text-xs font-display font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {first !== null ? "Tap a second card to swap" : "Lock this order →"}
          </button>
        </div>
      )}
    </div>
  );
}
