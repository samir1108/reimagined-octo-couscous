import { useCallback, useMemo, useRef } from "react";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";

type Emit = WidgetProps["emit"];
type Payload = Record<string, unknown> | undefined;

/**
 * Shared bespoke-widget runtime.
 *
 * The host already emits `start` on mount, so this hook only wraps the
 * outgoing actions. `complete` is idempotent: a widget can call it from a
 * timer tick and a button without double-sealing the sitting.
 */
export function useWidgetSession(emit: Emit) {
  const sealedRef = useRef(false);

  const complete = useCallback(
    (payload?: Payload) => {
      if (sealedRef.current) return;
      sealedRef.current = true;
      emit("complete", payload);
    },
    [emit],
  );

  const completeAgain = useCallback((payload?: Payload) => emit("complete", payload), [emit]);
  const skip = useCallback((payload?: Payload) => emit("skip", payload), [emit]);
  const pause = useCallback(() => emit("pause", {}), [emit]);
  const exit = useCallback(() => emit("exit", {}), [emit]);
  const resume = useCallback((payload?: Payload) => emit("response", { resumed: true, ...payload }), [emit]);
  const respond = useCallback((payload?: Payload) => emit("response", payload), [emit]);

  return useMemo(
    () => ({ complete, completeAgain, skip, pause, exit, resume, respond }),
    [complete, completeAgain, skip, pause, exit, resume, respond],
  );
}
