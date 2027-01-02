/**
 * Kit molecules — the four layout owners for ~200 of the 300 widgets.
 *
 * Each molecule composes the shared StageFrame (eyebrow, title, cue, why,
 * intensity, safety) with one engine body rendered bare. Engines keep their
 * behaviour; the molecule owns the language they are presented in.
 */
import { useCallback, useRef, useState } from "react";
import { MoleculeFrame } from "./MoleculeFrame";
import { SealDock } from "@/components/session-shell/widgets/SealDock";
import type { StepWidgetDefinition } from "@/lib/session-shell/widgets/types";
import { GuidedPracticeWidget, type GuidedPhase } from "@/components/session-shell/widgets/GuidedPracticeWidget";
import { ObservationScreen } from "@/components/session-shell/widgets/ObservationScreen";
import { WritingWidget } from "@/components/session-shell/widgets/WritingWidget";
import { SelectionCards, type SelectionOption } from "@/components/session-shell/widgets/SelectionCards";

interface BaseProps {
  definition: StepWidgetDefinition;
  durationSeconds: number;
  title?: string;
  prompt?: string;
  whyForYou?: string;
  /** Stage mode: the sitting stage owns the frame, so skip the molecule one. */
  bare?: boolean;
}

export function KitGuided({
  definition,
  durationSeconds,
  title,
  prompt,
  whyForYou,
  bare,
  phases,
  autoStart = false,
  onComplete,
}: BaseProps & {
  phases: GuidedPhase[];
  autoStart?: boolean;
  onComplete?: (payload: { completedPhases: number; durationSec: number }) => void;
}) {
  return (
    <div data-molecule="phase-player">
      <MoleculeFrame
        definition={definition}
        durationSeconds={durationSeconds}
        title={title}
        prompt={prompt}
        whyForYou={whyForYou}
        bare={bare}
      >
        <GuidedPracticeWidget bare phases={phases} autoStart={autoStart} onComplete={onComplete} />
      </MoleculeFrame>
    </div>
  );
}

export function KitObservation({
  definition,
  durationSeconds,
  title,
  prompt,
  whyForYou,
  bare,
  focus,
  allowLogging,
  categories,
  showTimer,
  showCounter,
  onComplete,
}: BaseProps & {
  focus: "thoughts" | "emotions" | "sensations" | "sounds" | "breath" | "open";
  allowLogging: boolean;
  categories: string[];
  showTimer: boolean;
  showCounter: boolean;
  onComplete?: (payload: { count: number; durationSec: number; categories?: Record<string, number> }) => void;
}) {
  return (
    <div data-molecule="observation-pad">
      <MoleculeFrame
        definition={definition}
        durationSeconds={durationSeconds}
        title={title}
        prompt={prompt}
        whyForYou={whyForYou}
        bare={bare}
      >
        <ObservationScreen
          bare
          durationSeconds={durationSeconds}
          focus={focus}
          allowLogging={allowLogging}
          categories={categories}
          showTimer={showTimer}
          showCounter={showCounter}
          onComplete={onComplete}
        />
      </MoleculeFrame>
    </div>
  );
}

export function KitWriting({
  definition,
  durationSeconds,
  title,
  prompt,
  whyForYou,
  bare,
  prompts,
  placeholder,
  minChars,
  maxChars,
  onComplete,
}: BaseProps & {
  prompts: string[];
  placeholder: string;
  minChars: number;
  maxChars: number;
  onComplete?: (payload: { responses: string[]; characters: number }) => void;
}) {
  const sealRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  const register = useCallback((fn: (() => void) | null) => {
    sealRef.current = fn;
  }, []);

  return (
    <div data-molecule="input-studio">
      <MoleculeFrame
        definition={definition}
        durationSeconds={durationSeconds}
        title={title}
        prompt={prompt}
        whyForYou={whyForYou}
        bare={bare}
      >
        <WritingWidget
          bare
          externalSeal
          registerSeal={register}
          onReadyChange={setReady}
          prompts={prompts}
          placeholder={placeholder}
          minChars={minChars}
          maxChars={maxChars}
          note={definition.note}
          onComplete={onComplete}
        />
        <SealDock
          ready={ready}
          onSeal={() => sealRef.current?.()}
          aside={`${minChars} min chars`}
        />
      </MoleculeFrame>
    </div>
  );
}

export function KitSelection({
  definition,
  durationSeconds,
  title,
  prompt,
  whyForYou,
  bare,
  options,
  allowMultiple,
  showAsCards,
  onComplete,
}: BaseProps & {
  options: SelectionOption[];
  allowMultiple: boolean;
  showAsCards: boolean;
  onComplete?: (payload: { selection: string | string[] }) => void;
}) {
  const sealRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  const register = useCallback((fn: (() => void) | null) => {
    sealRef.current = fn;
  }, []);

  return (
    <div data-molecule="selector-pad">
      <MoleculeFrame
        definition={definition}
        durationSeconds={durationSeconds}
        title={title}
        prompt={prompt}
        whyForYou={whyForYou}
        bare={bare}
      >
        <SelectionCards
          bare
          externalSeal
          registerSeal={register}
          onReadyChange={setReady}
          options={options}
          allowMultiple={allowMultiple}
          showAsCards={showAsCards}
          onComplete={onComplete}
        />
        <SealDock ready={ready} onSeal={() => sealRef.current?.()} aside="choose at least one" />
      </MoleculeFrame>
    </div>
  );
}