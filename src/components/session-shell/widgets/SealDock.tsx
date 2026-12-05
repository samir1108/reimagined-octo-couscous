"use client";
/**
 * SealDock — the one way a practice is committed.
 *
 * Engines report readiness and their completion function; the dock owns the
 * gesture. Hold the orb, the ring closes, the practice seals. Release early
 * and nothing is lost. Auto-ending engines (timer, breath) do not use this:
 * their practice ends itself.
 */
import type { ReactNode } from "react";
import { HoldOrb } from "./HoldOrb";
import { cn } from "@/lib/utils";

export interface SealDockProps {
  /** False until the engine says the practice can be committed. */
  ready: boolean;
  /** The engine's own completion, called only when the hold completes. */
  onSeal?: () => void;
  label?: string;
  hint?: string;
  /** Extra content shown beside the dock (e.g. character count). */
  aside?: ReactNode;
  className?: string;
}

export function SealDock({ ready, onSeal, label = "Seal it", hint, aside, className }: SealDockProps) {
  return (
    <div className={cn("mt-4 flex flex-wrap items-center justify-between gap-3", className)} data-seal-dock="true">
      <div className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/60">{aside}</div>
      <HoldOrb
        label={label}
        hint={hint}
        onComplete={() => onSeal?.()}
        disabled={!ready || !onSeal}
        className="h-11 px-5 font-medium"
      />
    </div>
  );
}