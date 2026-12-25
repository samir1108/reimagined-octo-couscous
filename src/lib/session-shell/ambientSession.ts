/**
 * Session-local ambient override.
 *
 * A session can turn the ambient background off for the duration of the
 * sitting without touching the global setting. The override lives in this
 * tiny observable store; the background reads it alongside the global
 * settings. On session exit the override resets to `null` (follow global).
 */

import { useEffect, useState } from "react";

type Listener = () => void;

let override: boolean | null = null;
const listeners = new Set<Listener>();

function notify() {
  for (const listener of listeners) listener();
}

export const ambientSession = {
  /** `null` = follow the global setting; `true` = force on; `false` = force off. */
  get: (): boolean | null => override,
  set(value: boolean | null) {
    override = value;
    notify();
  },
  /** Effective state once the global setting is applied. */
  effective(globalEnabled: boolean): boolean {
    return override === null ? globalEnabled : override;
  },
  toggle(globalEnabled: boolean) {
    const current = this.effective(globalEnabled);
    this.set(!current);
  },
  reset() {
    if (override === null) return;
    override = null;
    notify();
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

/** Reactive read of the session-local override. */
export function useAmbientSessionOverride(): boolean | null {
  const [override, setOverride] = useState(ambientSession.get());
  useEffect(() => ambientSession.subscribe(() => setOverride(ambientSession.get())), []);
  return override;
}
