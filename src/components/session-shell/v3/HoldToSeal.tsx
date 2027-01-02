import { HoldOrb } from "../widgets/HoldOrb";
import { HOLD_MS } from "./stageMachine";

export interface HoldToSealProps {
  label?: string;
  hint?: string;
  holdMs?: number;
  disabled?: boolean;
  onComplete: () => void;
  onCancel?: () => void;
  className?: string;
}

/**
 * HoldToSeal — one hold contract for the whole sitting (1600ms).
 * Thin wrapper over HoldOrb so the V3 stage never invents its own threshold.
 */
export function HoldToSeal({
  label = "Hold to begin",
  hint,
  holdMs = HOLD_MS,
  disabled,
  onComplete,
  onCancel,
  className,
}: HoldToSealProps) {
  return (
    <HoldOrb
      label={label}
      hint={hint}
      holdMs={holdMs}
      disabled={disabled}
      onComplete={onComplete}
      onCancel={onCancel}
      variant="pill"
      className={className}
    />
  );
}
