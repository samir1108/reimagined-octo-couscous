/**
 * Kit molecules — the four layout owners for ~200 of the 300 widgets.
 *
 * Each molecule composes the kit frame (eyebrow, title, cue, why, progress,
 * safety) with one engine body rendered bare. Engines keep their behaviour;
 * the molecule owns the language they are presented in.
 */
import type { ReactNode } from "react";
import { StageFrame } from "./atoms";
import type { StepWidgetDefinition } from "@/lib/session-shell/widgets/types";

export interface KitShellProps {
  definition: StepWidgetDefinition;
  durationSeconds: number;
  title?: string;
  prompt?: string;
  whyForYou?: string;
  progress?: number;
  children: ReactNode;
  footer?: ReactNode;
  /** Stage mode: the sitting stage already owns title, cue and why. */
  bare?: boolean;
}

export function MoleculeFrame({
  definition,
  durationSeconds,
  title,
  prompt,
  whyForYou,
  progress,
  children,
  footer,
  bare,
}: KitShellProps) {
  if (bare) return <>{children}</>;
  const minutes = Math.max(1, Math.round(durationSeconds / 60));
  const eyebrow = `${definition.family.replace(/_/g, " ")} · ${minutes} min`;
  const cue = prompt || (definition.script?.[0] ?? "") || undefined;

  return (
    <StageFrame
      eyebrow={eyebrow}
      title={title || definition.label}
      cue={cue}
      why={whyForYou || definition.description}
      intensity={definition.intensity}
      progress={progress}
      safety={definition.note}
      footer={footer}
    >
      {children}
    </StageFrame>
  );
}