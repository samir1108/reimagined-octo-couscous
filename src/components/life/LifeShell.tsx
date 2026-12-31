// ============================================================
// LIFE V1 — shared shell: cinematic light, gold accents, generous
// whitespace. One header, one section nav, one ambient backdrop.
// ============================================================

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export const LIFE_SECTIONS = [
  { id: "home", label: "Home", path: "/app/journal" },
  { id: "ask", label: "Ask", path: "/app/journal/ask" },
  { id: "letter", label: "Letter", path: "/app/journal/letter" },
  { id: "capture", label: "Capture", path: "/app/journal/capture" },
  { id: "calendar", label: "Calendar", path: "/app/journal/calendar" },
  { id: "diary", label: "My Diary", path: "/app/journal/entries" },
  { id: "discoveries", label: "Discoveries", path: "/app/journal/discoveries" },
  { id: "map", label: "Life Map", path: "/app/journal/graph" },
  { id: "explore", label: "Explore", path: "/app/journal/explore-life" },
  { id: "timeline", label: "Timeline", path: "/app/journal/timeline" },
];

const ease = [0.16, 1, 0.3, 1] as const;

export function LifeAmbience() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute left-1/2 top-[-18%] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,hsl(var(--primary)/0.08),transparent_62%)]" />
      <div className="absolute bottom-[-12%] right-[-10%] h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle_at_center,hsl(38_60%_55%/0.06),transparent_65%)]" />
    </div>
  );
}

export function LifeShell({
  children,
  title = "Life",
  eyebrow,
  showNav = true,
}: {
  children: ReactNode;
  title?: string;
  eyebrow?: string;
  showNav?: boolean;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const activeId =
    LIFE_SECTIONS.find((section) => section.path === location.pathname)?.id ??
    (location.pathname.startsWith("/app/journal/entry")
      ? "diary"
      : location.pathname.startsWith("/app/journal/explore") || location.pathname.startsWith("/app/journal/observation")
        ? "explore"
        : undefined);

  return (
    <div className="relative mx-auto w-full max-w-3xl px-1 pb-24 pt-3 sm:px-0">
      <LifeAmbience />

      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.62rem] uppercase tracking-[0.32em] text-muted-foreground/70">
            {eyebrow ?? "Consciousness OS"}
          </p>
          <h1 className="mt-1 font-display text-[1.7rem] font-semibold leading-tight tracking-tight text-foreground sm:text-[2rem]">
            {title}
          </h1>
        </div>
        {location.pathname !== "/app/journal/capture" && (
          <Link
            to="/app/journal/capture"
            className="shrink-0 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-2 text-[0.72rem] font-medium text-primary transition-colors hover:bg-primary/20"
          >
            + Capture
          </Link>
        )}
      </header>

      {showNav && (
        <nav aria-label="Life sections" className="mb-6 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {LIFE_SECTIONS.map((section) => (
            <Link
              key={section.id}
              to={section.path}
              aria-current={activeId === section.id ? "page" : undefined}
              className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-[0.7rem] transition-colors ${
                activeId === section.id
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border/25 text-muted-foreground/80 hover:border-primary/30 hover:text-foreground"
              }`}
            >
              {section.label}
            </Link>
          ))}
        </nav>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
        onDoubleClick={() => {
          if (window.history.length > 1) navigate(-1);
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function LifeSectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2.5 text-[0.62rem] uppercase tracking-[0.26em] text-muted-foreground/75">{children}</p>
  );
}

/** Confidence shown as a quiet word, never a percentage score. */
export function confidenceWord(confidence: number): string {
  if (confidence >= 0.75) return "clear signal";
  if (confidence >= 0.5) return "appears present";
  if (confidence >= 0.3) return "emerging";
  return "weak signal";
}