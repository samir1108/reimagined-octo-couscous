import { useCallback, useEffect, useReducer, useRef } from "react";
import {
  createInitialExperienceState,
  experienceReducer,
  type ExperienceEvent,
  type ExperienceState,
} from "./stateMachine";

export interface ExperienceMachine {
  state: ExperienceState;
  send: (event: ExperienceEvent) => void;
  reset: () => void;
}

/**
 * Reducer-backed experience machine. Valid transitions are ignored when the
 * event does not belong to the current phase. Unmounting resets the machine so
 * leaving the route never leaves a half-finished flow alive.
 */
export function useExperienceMachine(totalSteps = 0): ExperienceMachine {
  const [state, dispatch] = useReducer(
    experienceReducer,
    totalSteps,
    createInitialExperienceState,
  );

  const send = useCallback((event: ExperienceEvent) => dispatch(event), []);
  const reset = useCallback(() => dispatch({ type: "RESET" }), []);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      dispatch({ type: "RESET" });
    };
  }, []);

  return { state, send, reset };
}
