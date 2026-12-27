import { useCallback, useEffect, useRef, useState } from "react";
import {
  clearWidgetDraft,
  loadWidgetDraft,
  saveWidgetDraft,
} from "@/lib/session-shell/widgets-v2/drafts";

/**
 * Draft-backed widget state.
 *
 * Hydrates from the last saved draft (if any), writes back after every change,
 * and clears on completion so the next sitting starts clean.
 */
export function useWidgetDraft<T>(widgetId: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = loadWidgetDraft<T>(widgetId);
    return stored === null ? initial : stored;
  });
  const touchedRef = useRef(false);

  const update = useCallback((next: T | ((prev: T) => T)) => {
    touchedRef.current = true;
    setValue(next as T | ((prev: T) => T));
  }, []);

  useEffect(() => {
    if (!touchedRef.current) return;
    saveWidgetDraft(widgetId, value);
  }, [widgetId, value]);

  const clear = useCallback(() => {
    touchedRef.current = false;
    clearWidgetDraft(widgetId);
    setValue(initial);
  }, [widgetId, initial]);

  return [value, update, clear] as const;
}
