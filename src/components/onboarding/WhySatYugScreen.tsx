/**
 * WhySatYugScreen — "Why this app" opening (Gate 0)
 * ─────────────────────────────────
 * Four typographic slides that answer, for a 2026 reader, the only question
 * that matters before any practice: why this app?
 *
 *   1. The 2026 condition   — every app fights for your attention
 *   2. What they installed  — conditioning is assembled, so it can be taken apart
 *   3. What this app is     — a mirror, not a habit tracker
 *   4. What happens next    — what the first sittings are for
 *
 * No images: atmosphere is carried by gradients, typography and motion.
 * Every slide has an explicit Continue control — no tap-anywhere shortcut,
 * no auto-advance, no skip.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface Slide {
  eyebrow: string;
  preLine?: string;
  headline: { text: string; highlight?: string }[];
  body: { text: string; bold?: string[] }[];
  italic: string;
  tone: [string, string];
}

const SLIDES: Slide[] = [
  {
    eyebrow: "THE 2026 CONDITION",
    preLine: "Before anything else — know this…",
    headline: [
      { text: "Every app on your phone is fighting for" },
      { text: "one thing.", highlight: "one thing" },
    ],
    body: [
      { text: "Your attention. And it is winning — by design, by billions, by algorithms", bold: ["by design"] },
      { text: "that know your nervous system better than you do." },
      { text: "You didn't choose this battlefield. You were born into it." },
    ],
    italic: "The question was never how to focus harder.\nIt's who is choosing where your mind goes.",
    tone: ["#1b1206", "#0a0806"],
  },
  {
    eyebrow: "WHAT THEY INSTALLED",
    preLine: "Here is what nobody tells you…",
    headline: [
      { text: "You were" },
      { text: "not born", highlight: "not born" },
      { text: "conditioned." },
    ],
    body: [
      { text: "The comparing. The reaching. The 2am restlessness." },
      { text: "None of it is your nature — it was assembled: by feeds, by fear, by repetition.", bold: ["assembled"] },
    ],
    italic: "And what was assembled can be taken apart.",
    tone: ["#140f1e", "#07060a"],
  },
  {
    eyebrow: "WHAT THIS APP IS",
    headline: [
      { text: "This is" },
      { text: "not", highlight: "not" },
      { text: "another habit tracker." },
    ],
    body: [
      { text: "No chains to feed. No scores to chase. No notifications to fight." },
      { text: "This is a mirror — it shows you what is actually running the show.", bold: ["a mirror"] },
    ],
    italic: "You don't need to become someone better.\nYou need to see who you already are.",
    tone: ["#0d1614", "#060908"],
  },
  {
    eyebrow: "WHAT HAPPENS NEXT",
    headline: [
      { text: "A few honest sittings.", highlight: "A few honest sittings." },
      { text: "Then you'll see yourself." },
    ],
    body: [
      { text: "Short sessions about everything a 2026 human should be told —", bold: ["Short sessions"] },
      { text: "attention, fear, desire, identity, money, death, freedom." },
      { text: "Answer lightly. The questions do the work." },
    ],
    italic: "Shall we begin?",
    tone: ["#1a1408", "#080604"],
  },
];

interface Props {
  onComplete: () => void;
}

export default function WhySatYugScreen({ onComplete }: Props) {
  const [i, setI] = useState(0);
  const slide = SLIDES[i];
  const isLast = i === SLIDES.length - 1;

  const next = () => (isLast ? onComplete() : setI(i + 1));
  const back = () => {
    if (i > 0) setI(i - 1);
  };

  return (
    <div className="fixed inset-0 z-[200] overflow-hidden bg-black select-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 85% 60% at 50% 8%, ${slide.tone[0]} 0%, ${slide.tone[1]} 58%, #000 100%)`,
            }}
          />
          <motion.div
            aria-hidden
            className="absolute left-1/2 top-[18%] h-[60vmin] w-[60vmin] -translate-x-1/2 rounded-full bg-amber-400/10 blur-[120px]"
            animate={{ scale: [1, 1.14, 1], opacity: [0.55, 0.9, 0.55] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="absolute -bottom-[20vmin] right-[-10vmin] h-[52vmin] w-[52vmin] rounded-full bg-amber-200/[0.06] blur-[110px]"
            animate={{ scale: [1.08, 1, 1.08], opacity: [0.4, 0.75, 0.4] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative z-10 flex h-full flex-col px-6 py-8 md:px-10 md:py-10">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={back}
                disabled={i === 0}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 text-xs uppercase tracking-[0.22em] text-white/60 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-25"
                aria-label="Previous slide"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <div className="flex items-center gap-2" aria-label={`Slide ${i + 1} of ${SLIDES.length}`}>
                {SLIDES.map((_, n) => (
                  <div
                    key={n}
                    className={`h-1 rounded-full transition-all duration-500 ${
                      n === i ? "w-8 bg-amber-400/80" : n < i ? "w-2 bg-amber-400/40" : "w-2 bg-white/15"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="w-full max-w-2xl">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.7 }}
                  className="mb-8 font-display text-xs uppercase tracking-[0.4em] text-amber-400/80 md:text-sm"
                >
                  {slide.eyebrow}
                </motion.p>

                {slide.preLine && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.7 }}
                    className="mb-6 font-display text-base text-white/55 md:text-lg"
                  >
                    {slide.preLine}
                  </motion.p>
                )}

                <motion.h1
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.9 }}
                  className="font-display text-4xl font-bold leading-[1.12] tracking-tight text-white md:text-6xl"
                >
                  {slide.headline.map((line, idx) => (
                    <span key={idx} className="block">
                      {line.highlight ? renderWithHighlight(line.text, line.highlight) : line.text}
                    </span>
                  ))}
                </motion.h1>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.75, duration: 0.8 }}
                  className="mt-8 space-y-3 font-body text-base leading-relaxed text-white/65 md:text-lg"
                >
                  {slide.body.map((p, idx) => (
                    <p key={idx}>{renderWithBold(p.text, p.bold)}</p>
                  ))}
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.1, duration: 0.9 }}
                  className="mt-8 whitespace-pre-line font-display text-base italic leading-relaxed text-amber-300/75 md:text-lg"
                >
                  {slide.italic}
                </motion.p>
              </div>
            </div>

            <div className="flex items-center justify-center pb-[env(safe-area-inset-bottom)]">
              <motion.button
                type="button"
                onClick={next}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber-400 px-9 py-3 font-display text-base tracking-wide text-black shadow-[0_0_40px_hsl(43_96%_56%/0.35)] transition-colors hover:bg-amber-300"
              >
                {isLast ? "Begin" : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function renderWithHighlight(text: string, highlight: string) {
  const idx = text.toLowerCase().indexOf(highlight.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + highlight.length);
  const after = text.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span className="text-amber-400">{match}</span>
      {after}
    </>
  );
}

function renderWithBold(text: string, bolds?: string[]) {
  if (!bolds || bolds.length === 0) return text;
  let parts: (string | { b: string })[] = [text];
  for (const b of bolds) {
    const next: typeof parts = [];
    for (const part of parts) {
      if (typeof part !== "string") {
        next.push(part);
        continue;
      }
      const idx = part.indexOf(b);
      if (idx === -1) {
        next.push(part);
      } else {
        if (idx > 0) next.push(part.slice(0, idx));
        next.push({ b });
        if (idx + b.length < part.length) next.push(part.slice(idx + b.length));
      }
    }
    parts = next;
  }
  return parts.map((p, i) =>
    typeof p === "string" ? <span key={i}>{p}</span> : <strong key={i} className="font-semibold text-white">{p.b}</strong>
  );
}
