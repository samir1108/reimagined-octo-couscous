import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Share2, Trash2, X } from "lucide-react";
import type { InteractionType, ModalitySpec } from "@/lib/guide";

interface Props {
  modality: ModalitySpec;
  onClose: () => void;
  onShare: (text: string) => void;
}

interface CanvasEntry {
  id: string;
  label: string;
  detail: string;
  weight: number;
}

interface CanvasFormat {
  kind: InteractionType;
  title: string;
  noun: string;
  labelPlaceholder: string;
  detailPlaceholder: string;
  weightLabel: string;
}

const FORMATS: Partial<Record<InteractionType, CanvasFormat>> = {
  thought_map: {
    kind: "thought_map",
    title: "Thought map",
    noun: "thought",
    labelPlaceholder: "The thought, roughly word for word",
    detailPlaceholder: "What it makes you feel or do",
    weightLabel: "How convincing is it?",
  },
  belief_exploration: {
    kind: "belief_exploration",
    title: "Belief exploration",
    noun: "belief",
    labelPlaceholder: "The belief underneath this",
    detailPlaceholder: "Where did it come from?",
    weightLabel: "How held is it?",
  },
  emotion_map: {
    kind: "emotion_map",
    title: "Emotion map",
    noun: "feeling",
    labelPlaceholder: "What you are feeling",
    detailPlaceholder: "Where do you feel it in the body?",
    weightLabel: "How strong?",
  },
  timeline: {
    kind: "timeline",
    title: "Timeline",
    noun: "moment",
    labelPlaceholder: "What happened",
    detailPlaceholder: "What you felt at that point",
    weightLabel: "How present is it now?",
  },
  relationship_map: {
    kind: "relationship_map",
    title: "Relationship map",
    noun: "dynamic",
    labelPlaceholder: "Person or situation",
    detailPlaceholder: "The recurring dynamic between you",
    weightLabel: "How charged is it?",
  },
  decision: {
    kind: "decision",
    title: "Decision exploration",
    noun: "option",
    labelPlaceholder: "One option you are carrying",
    detailPlaceholder: "What draws you toward it?",
    weightLabel: "How alive does it feel?",
  },
};

const CANVAS_KINDS: InteractionType[] = [
  "thought_map",
  "belief_exploration",
  "emotion_map",
  "timeline",
  "relationship_map",
  "decision",
];

export function supportsCanvas(interaction: InteractionType): boolean {
  return CANVAS_KINDS.includes(interaction);
}

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * EXPLORATION CANVAS — the visual half of Guide V12. Some explorations are not
 * words: mapping a thought, a feeling, a timeline or a relationship lets the
 * user see the shape of what they are carrying. The map is always shared back
 * into the conversation as their own words, so the AI works with real evidence
 * rather than a widget transcript.
 */
export default function ExplorationCanvas({ modality, onClose, onShare }: Props) {
  const format = FORMATS[modality.interaction] ?? FORMATS.thought_map!;
  const [entries, setEntries] = useState<CanvasEntry[]>([]);
  const [label, setLabel] = useState("");
  const [detail, setDetail] = useState("");
  const [weight, setWeight] = useState(3);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const add = () => {
    const value = label.trim();
    if (!value) return;
    setEntries((prev) => [
      ...prev,
      { id: `${prev.length}-${Date.now()}`, label: value, detail: detail.trim(), weight },
    ]);
    setLabel("");
    setDetail("");
    setWeight(3);
  };

  const remove = (id: string) => setEntries((prev) => prev.filter((entry) => entry.id !== id));

  const shareText = useMemo(() => {
    if (entries.length === 0) return "";
    const header = `[${format.kind}] ${format.noun} map from "${modality.name}":`;
    const body = entries
      .map(
        (entry, i) =>
          `${i + 1}. ${entry.label}${entry.detail ? ` — ${entry.detail}` : ""}${
            entry.weight ? ` (${format.weightLabel.toLowerCase()} ${entry.weight}/5)` : ""
          }`,
      )
      .join("\n");
    return `${header}\n${body}`;
  }, [entries, format, modality.name]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[85] flex justify-center overflow-y-auto bg-[hsl(240_14%_2%/0.82)] px-1 py-6 backdrop-blur-md"
    >
      <motion.div
        initial={{ y: 26, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ duration: 0.32, ease }}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${format.title} for ${modality.name}`}
        className="my-auto w-full max-w-xl overflow-hidden rounded-[1.5rem] border border-border/40 bg-[hsl(var(--card))] shadow-[var(--elev-4)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border/25 p-4 sm:p-5">
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.24em] text-primary/70">{modality.family}</p>
            <h2 className="mt-1 font-display text-lg font-semibold tracking-tight text-foreground">{format.title}</h2>
            <p className="mt-1 text-[0.78rem] leading-relaxed text-muted-foreground">
              {modality.questions[0]?.q ?? modality.purpose}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close the map"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          <label className="block">
            <span className="mb-1.5 block text-[0.66rem] uppercase tracking-[0.18em] text-muted-foreground/80">
              {format.labelPlaceholder}
            </span>
            <input
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  add();
                }
              }}
              className="w-full rounded-xl border border-border/35 bg-background/40 px-3 py-2.5 font-body text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary/40 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[0.66rem] uppercase tracking-[0.18em] text-muted-foreground/80">
              {format.detailPlaceholder}
            </span>
            <textarea
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
              rows={2}
              className="w-full resize-none rounded-xl border border-border/35 bg-background/40 px-3 py-2.5 font-body text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:border-primary/40 focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="min-w-[10rem] flex-1">
              <span className="mb-1.5 block text-[0.66rem] uppercase tracking-[0.18em] text-muted-foreground/80">
                {format.weightLabel} · {weight}/5
              </span>
              <input
                type="range"
                min={1}
                max={5}
                value={weight}
                onChange={(event) => setWeight(Number(event.target.value) || 3)}
                className="w-full accent-[hsl(var(--primary))]"
                aria-label={format.weightLabel}
              />
            </label>
            <button
              type="button"
              onClick={add}
              disabled={!label.trim()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border/40 px-3.5 text-sm text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              Add {format.noun}
            </button>
          </div>

          {entries.length > 0 && (
            <ul className="mt-4 space-y-2 border-t border-border/25 pt-4">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start gap-3 rounded-xl border border-border/25 bg-background/35 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-sm text-foreground">{entry.label}</p>
                    {entry.detail && (
                      <p className="mt-0.5 text-[0.78rem] leading-relaxed text-muted-foreground">{entry.detail}</p>
                    )}
                    <span className="mt-1 inline-block text-[0.62rem] uppercase tracking-[0.16em] text-primary/70">
                      intensity {entry.weight}/5
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(entry.id)}
                    aria-label={`Remove ${entry.label}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border/25 bg-background/30 p-4">
          <p className="text-[0.68rem] text-muted-foreground/80">
            {entries.length === 0
              ? "Add what you notice. This stays private until you share it."
              : "Share the map and Guide will work with your words."}
          </p>
          <button
            type="button"
            onClick={() => onShare(shareText)}
            disabled={!shareText}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[linear-gradient(160deg,hsl(var(--primary)/0.9),hsl(var(--primary)/0.65))] px-4 text-sm font-medium text-[hsl(var(--primary-foreground))] shadow-[0_0_18px_hsl(var(--primary)/0.2)] transition-transform hover:scale-[1.02] disabled:opacity-40"
          >
            <Share2 className="h-4 w-4" />
            Share with Guide
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}