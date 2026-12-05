// ============================================================
// LIFE V1 — Explore
// The 15 LIFE exploration experiences. Each one routes to a real
// existing ConsciousOS surface (the 300+ exploration registry,
// the journal sub-pages, the Guide, or a curated Experience) —
// never to an invented session implementation.
// ============================================================

import { motion } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import { Body } from "@/design-system";
import { Link } from "react-router-dom";
import { LIFE_EXPLORE_SURFACES } from "@/lib/life/sessionBridge";
import { LifeSectionLabel, LifeShell } from "@/components/life/LifeShell";

const ease = [0.16, 1, 0.3, 1] as const;

export default function LifeExplore() {
  return (
    <LifeShell title="Explore" eyebrow="Fifteen ways into your own life">
      <Body size="sm" color="muted" className="mb-5 max-w-lg font-body leading-relaxed">
        Each experience works with what you have actually written. Pick one that fits what you are
        carrying right now.
      </Body>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {LIFE_EXPLORE_SURFACES.map((surface, i) => (
          <motion.div
            key={surface.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.min(i * 0.03, 0.25), ease }}
          >
            <Link
              to={surface.path}
              className="group flex h-full items-start gap-3 rounded-2xl border border-border/25 bg-background/35 p-4 transition-colors hover:border-primary/35"
            >
              <Compass className="mt-0.5 h-4 w-4 shrink-0 text-primary/55" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[0.98rem] font-semibold text-foreground group-hover:text-primary">
                  {surface.title}
                </span>
                <span className="mt-1 block font-body text-[0.78rem] leading-relaxed text-muted-foreground">
                  {surface.subtitle}
                </span>
              </span>
              <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>
          </motion.div>
        ))}
      </div>

      <section className="mt-9">
        <LifeSectionLabel>Also in ConsciousOS</LifeSectionLabel>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/app/journal"
            className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            Life Home
          </Link>
          <Link
            to="/app/guide"
            className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            Ask a Guide
          </Link>
          <Link
            to="/app/journal/insights"
            className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            Longitudinal insights
          </Link>
          <Link
            to="/experience/observation"
            className="rounded-full border border-border/25 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
          >
            Observation experience
          </Link>
        </div>
      </section>
    </LifeShell>
  );
}