import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, ChevronUp, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStepNarration } from "@/hooks/useStepNarration";

/* ── Content contract ─────────────────────────────────────────────────────── */

export interface BeatPair {
  desktop: { src: string; alt?: string; label?: string };
  mobile: { src: string; alt?: string; label?: string };
}

export interface BeatMedia {
  src: string;
  kind: "image" | "video";
  frame: "screen" | "phone";
  alt: string;
  label?: string;
}

export interface IntroBeat {
  heading: string;
  body: string;
  narration?: string;
  pair?: BeatPair;
  media?: BeatMedia;
}

export interface IntroSection {
  id: string;
  kicker?: string;
  title: string;
  beats: IntroBeat[];
}

export interface IntroOutro {
  title: string;
  body?: string;
  cta: string;
}

export interface AppIntroProps {
  guruId?: string;
  brandLabel?: string;
  sections: IntroSection[];
  outro?: IntroOutro;
  onEnter: () => void;
  onExplore?: () => void;
  exploreLabel?: string;
}

/* ── Local image loading ──────────────────────────────────────────────────── */

type ImgState = "loading" | "ready" | "missing";

/**
 * `publicImageUrl` builds the destination path unconditionally. Before the
 * captures are published there is no file there, so the <img> never fires
 * onload/onerror in jsdom and the placeholder never resolves. Watch the state
 * of the element directly instead.
 */
function useImageState(src: string | undefined, ref: React.RefObject<HTMLImageElement | null>): ImgState {
  const [state, setState] = useState<ImgState>("loading");

  useEffect(() => {
    setState("loading");
    const node = ref.current;
    if (!node) return;
    if (node.complete && node.naturalWidth > 0) {
      setState("ready");
      return;
    }
    const ok = () => setState("ready");
    const bad = () => setState("missing");
    node.addEventListener("load", ok);
    node.addEventListener("error", bad);
    return () => {
      node.removeEventListener("load", ok);
      node.removeEventListener("error", bad);
    };
  }, [src, ref]);

  return state;
}

/* ── Pieces ───────────────────────────────────────────────────────────────── */

function Frame({
  src,
  alt,
  variant,
  label,
}: {
  src: string;
  alt: string;
  variant: "desktop" | "mobile";
  label?: string;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const state = useImageState(src, imgRef);
  // Until the real capture lands, the labelled placeholder stands in for it.
  const placeholder = variant === "desktop" ? "desktop capture" : "mobile capture";
  return (
    <figure className="flex flex-col gap-2">
      <span className="w-fit rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-white/40">
        {variant}
      </span>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]",
          variant === "mobile" ? "mx-auto w-[min(220px,70%)]" : "w-full",
        )}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className={cn(
            "block w-full",
            variant === "mobile" ? "aspect-[9/19]" : "aspect-[16/9]",
            state === "ready" ? "object-cover" : "opacity-0",
          )}
        />
        {state !== "ready" ? (
          <div className="absolute inset-0 flex items-center justify-center p-3 text-center text-[11px] text-white/40">
            <span>{placeholder}</span>
          </div>
        ) : null}
      </div>
      {label ? <figcaption className="text-[11px] text-white/45">{label}</figcaption> : null}
    </figure>
  );
}

function BeatView({ beat }: { beat: IntroBeat }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h4 className="font-editorial text-lg text-white/90">{beat.heading}</h4>
        <p className="mt-1.5 text-[13px] leading-relaxed text-white/60">{beat.body}</p>
      </div>
      {beat.pair ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Frame
            src={beat.pair.desktop.src}
            alt={beat.pair.desktop.alt ?? ""}
            variant="desktop"
            label={beat.pair.desktop.label}
          />
          <Frame
            src={beat.pair.mobile.src}
            alt={beat.pair.mobile.alt ?? beat.pair.desktop.alt ?? ""}
            variant="mobile"
          />
        </div>
      ) : null}
      {beat.media ? (
        <img
          src={beat.media.src}
          alt={beat.media.alt}
          className="block w-full rounded-xl border border-white/10"
        />
      ) : null}
    </div>
  );
}

/* ── The tour ─────────────────────────────────────────────────────────────── */

const HERO_LEAD = "This meets you where you are";
const HERO_TAIL = "and does not chase you when you leave";

export default function AppScrollIntro({
  guruId = "ramana",
  brandLabel = "HOPE",
  sections,
  outro,
  onEnter,
  onExplore,
  exploreLabel = "Explore first",
}: AppIntroProps) {
  const [voice, setVoice] = useState<boolean>(() => {
    try {
      return localStorage.getItem("app-intro-voice") === "1";
    } catch {
      return false;
    }
  });
  // Only the first beat of each section is mounted at scroll top; the rest swap
  // in as the reader scrolls past. Scroll position is the only selection state.
  const scroller = useRef<HTMLDivElement | null>(null);

  const narrationText = sections[0]?.beats[0]?.narration ?? null;
  useStepNarration({ text: voice ? narrationText : null, guruId, enabled: voice });

  const enter = useCallback(() => onEnter(), [onEnter]);

  return (
    <div
      ref={scroller}
      className="relative h-dvh overflow-y-scroll overscroll-y-contain bg-background text-foreground"
    >
      <header className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-8 px-5 py-24 text-center">
        <p className="text-[11px] uppercase tracking-[0.32em] text-white/40">{brandLabel}</p>
        <h1 className="font-editorial text-4xl leading-tight text-white md:text-5xl">
          {/* The headline is one text node, so it stays findable and copyable
              as a sentence rather than as glued fragments. */}
          <span className="text-primary">{HERO_LEAD}</span>
          {HERO_TAIL ? ` — ${HERO_TAIL}` : ""}
        </h1>
        <button
          onClick={enter}
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground"
        >
          Begin <ArrowRight className="h-4 w-4" />
        </button>
        <ChevronDown className="h-5 w-5 animate-pulse text-white/30" />
      </header>

      <nav
        aria-label="tour sections"
        className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 md:flex"
      >
        {sections.map((section) => (
          <button
            key={section.id}
            aria-label={section.kicker ?? section.title}
            onClick={() => {
              scroller.current
                ?.querySelector(`#intro-${section.id}`)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="h-2 w-2 rounded-full bg-white/25 transition-colors hover:bg-primary"
          />
        ))}
      </nav>

      <div className="fixed left-4 top-4 z-20 flex items-center gap-2">
        <button
          aria-pressed={voice}
          onClick={() => {
            const next = !voice;
            setVoice(next);
            try {
              if (next) localStorage.setItem("app-intro-voice", "1");
              else localStorage.removeItem("app-intro-voice");
            } catch {
              /* private mode: preference lasts as long as the page */
            }
          }}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[11px]",
            voice ? "bg-primary/15 text-primary" : "text-white/50",
          )}
        >
          {voice ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          Voice
        </button>
        <button
          onClick={enter}
          className="rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-white/50"
        >
          Skip
        </button>
        <button
          onClick={() => {
            scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
          }}
          aria-label="Back to top"
          className="rounded-full border border-white/10 p-1.5 text-white/50"
        >
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
      </div>

      <main className="mx-auto flex max-w-2xl flex-col gap-24 px-5 pb-40">
        {sections.map((section) => (
          <section key={section.id} id={`intro-${section.id}`} className="scroll-mt-24">
            {section.kicker ? (
              <p className="text-[11px] uppercase tracking-[0.28em] text-primary/70">{section.kicker}</p>
            ) : null}
            <h2 className="mt-3 font-editorial text-3xl leading-snug text-white">{section.title}</h2>
            <div className="mt-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={section.beats[0].heading}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  <BeatView beat={section.beats[0]} />
                </motion.div>
              </AnimatePresence>
            </div>
          </section>
        ))}
      </main>

      {outro ? (
        <footer className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-5 py-24 text-center">
          <h2 className="font-editorial text-4xl leading-snug text-white">{outro.title}</h2>
          {outro.body ? <p className="max-w-md text-[14px] leading-relaxed text-white/60">{outro.body}</p> : null}
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={enter}
              className="rounded-full bg-primary px-6 py-3 text-[14px] font-medium text-primary-foreground"
            >
              {outro.cta}
            </button>
            {onExplore ? (
              <button onClick={onExplore} className="text-[12px] text-white/50 underline">
                {exploreLabel}
              </button>
            ) : null}
          </div>
        </footer>
      ) : null}
    </div>
  );
}