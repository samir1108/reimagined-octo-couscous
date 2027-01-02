import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type TargetAndTransition } from "framer-motion";
import { cn } from "@/lib/utils";

export type TransitionName =
  | "morph"
  | "portal"
  | "dive"
  | "dissolve"
  | "liquid"
  | "ignite"
  | "materialize"
  | "spiral"
  | "fade";

/** Every preset animates only transform, opacity and filter. */
const PRESETS: Record<
  TransitionName,
  { initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition; seconds: number }
> = {
  morph: {
    initial: { opacity: 0, scale: 0.98, filter: "blur(8px)" },
    animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, scale: 0.98, filter: "blur(8px)" },
    seconds: 0.7,
  },
  portal: {
    initial: { opacity: 0, scale: 1.06, filter: "blur(10px)" },
    animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, scale: 1.04, filter: "blur(8px)" },
    seconds: 0.9,
  },
  dive: {
    initial: { opacity: 0, scale: 0.94 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.08 },
    seconds: 0.9,
  },
  dissolve: {
    initial: { opacity: 0, y: 8, filter: "blur(12px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -6, filter: "blur(10px)" },
    seconds: 0.8,
  },
  liquid: {
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -22 },
    seconds: 0.8,
  },
  ignite: {
    initial: { opacity: 0, scale: 1.02, filter: "blur(6px)" },
    animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, filter: "blur(4px)" },
    seconds: 0.6,
  },
  materialize: {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    seconds: 0.7,
  },
  spiral: {
    initial: { opacity: 0, rotate: -6, scale: 0.98 },
    animate: { opacity: 1, rotate: 0, scale: 1 },
    exit: { opacity: 0, rotate: 6, scale: 0.98 },
    seconds: 0.9,
  },
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    seconds: 0.6,
  },
};

const EASE = [0.16, 1, 0.3, 1] as const;

export interface CinematicTransitionProps {
  /** Changes whenever the screen changes. */
  sceneKey: string | number;
  transition?: TransitionName;
  /** Announced to screen readers on change; never read every second. */
  announce?: string;
  children: ReactNode;
  className?: string;
}

/**
 * One orchestrated movement between screens. The outgoing scene leaves before
 * the incoming one arrives (mode="wait"), so there are no hard cuts.
 * Reduced motion replaces every preset with a 150ms fade.
 * On change the first `[data-cinematic-heading]` inside the scene receives
 * focus and the change is announced politely.
 */
export function CinematicTransition({
  sceneKey,
  transition = "morph",
  announce,
  children,
  className,
}: CinematicTransitionProps) {
  const reduce = useReducedMotion();
  const preset = PRESETS[transition] ?? PRESETS.morph;
  const containerRef = useRef<HTMLDivElement>(null);
  const firstRunRef = useRef(true);

  useEffect(() => {
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return;
    }
    const heading = containerRef.current?.querySelector<HTMLElement>("[data-cinematic-heading]");
    heading?.focus?.();
  }, [sceneKey]);

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={sceneKey}
          ref={containerRef}
          data-transition={transition}
          initial={reduce ? { opacity: 0 } : preset.initial}
          animate={reduce ? { opacity: 1 } : preset.animate}
          exit={reduce ? { opacity: 0 } : preset.exit}
          transition={{ duration: reduce ? 0.15 : preset.seconds, ease: EASE }}
          className={cn("will-change-[opacity,transform]", className)}
        >
          {children}
        </motion.div>
      </AnimatePresence>
      {announce ? (
        <p aria-live="polite" aria-atomic="true" className="sr-only">
          {announce}
        </p>
      ) : null}
    </>
  );
}

/** Step kind → transition preset used by the session shell. */
export function transitionForKind(kind?: string): TransitionName {
  switch (kind) {
    case "breathwork":
    case "breathing":
      return "liquid";
    case "silent_sit":
    case "noticing":
      return "fade";
    case "journal":
    case "free_write":
    case "reflection":
      return "materialize";
    case "witness":
    case "contemplation":
      return "dissolve";
    case "body_scan":
    case "practice":
      return "dive";
    case "wisdom-read":
    case "scripture":
      return "portal";
    case "micro-act":
    case "mantra":
      return "ignite";
    default:
      return "morph";
  }
}
