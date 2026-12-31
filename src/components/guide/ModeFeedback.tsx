import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import {
  recordModeFeedback,
  recordModeMoodAfter,
  type ModeFeedback as Feedback,
} from "@/lib/guide/modeAnalytics";

/**
 * Two-tap close to a mode session: did it help, and how do you feel now?
 * Feeds the device-local per-mode outcomes (helpful %, average mood shift).
 */
export default function ModeFeedback({ modeId }: { modeId: string }) {
  const [voted, setVoted] = useState<Feedback | null>(null);
  const [moodDelta, setMoodDelta] = useState<number | null | "pending">("pending");

  if (!voted) {
    return (
      <div className="inline-flex items-center gap-1.5 text-[10.5px] text-muted-foreground/70">
        <span>Did this mode help?</span>
        <button
          type="button"
          aria-label="Helpful"
          onClick={() => { recordModeFeedback(modeId, "helpful"); setVoted("helpful"); }}
          className="grid h-6 w-6 place-items-center rounded-full border border-border/35 text-muted-foreground transition hover:border-emerald-400/40 hover:text-emerald-300"
        >
          <ThumbsUp className="h-3 w-3" />
        </button>
        <button
          type="button"
          aria-label="Not helpful"
          onClick={() => { recordModeFeedback(modeId, "not-helpful"); setVoted("not-helpful"); }}
          className="grid h-6 w-6 place-items-center rounded-full border border-border/35 text-muted-foreground transition hover:border-rose-400/40 hover:text-rose-300"
        >
          <ThumbsDown className="h-3 w-3" />
        </button>
      </div>
    );
  }

  if (moodDelta === "pending") {
    return (
      <div className="inline-flex items-center gap-1.5 text-[10.5px] text-muted-foreground/70">
        <span>How do you feel now?</span>
        {["😞", "😕", "😐", "🙂", "😊"].map((face, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Mood ${i + 1} of 5`}
            onClick={() => setMoodDelta(recordModeMoodAfter(modeId, i + 1))}
            className="grid h-6 w-6 place-items-center rounded-full border border-border/35 text-[11px] transition hover:border-primary/40"
          >
            {face}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setMoodDelta(null)}
          className="ml-1 text-[10px] text-muted-foreground/50 hover:text-foreground"
        >
          skip
        </button>
      </div>
    );
  }

  const note =
    typeof moodDelta === "number"
      ? moodDelta > 0
        ? `Noted — you feel a little ${moodDelta >= 2 ? "lighter" : "better"}.`
        : moodDelta < 0
          ? "Noted — this one stirred things up."
          : "Noted — you stayed steady."
      : voted === "helpful"
        ? "Noted — this mode worked."
        : "Noted — we'll lean less on this one.";

  return <span className="text-[10.5px] text-muted-foreground/70">{note}</span>;
}
