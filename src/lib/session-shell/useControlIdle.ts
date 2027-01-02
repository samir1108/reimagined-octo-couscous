import { useEffect, useRef, useState } from "react";

/**
 * Lowers chrome after 3 seconds without interaction and brings it back on
 * pointer move, touch, key press or focus. A focused control never fades
 * because focusin resets the timer and focus-within overrides opacity in CSS.
 */
export function useControlIdle(enabled: boolean, delayMs = 3000): boolean {
  const [idle, setIdle] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setIdle(false);
      return;
    }
    const clear = () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
        timer.current = null;
      }
    };
    const wake = () => {
      setIdle(false);
      clear();
      timer.current = window.setTimeout(() => setIdle(true), delayMs);
    };

    wake();
    const events: Array<keyof WindowEventMap> = [
      "pointermove",
      "pointerdown",
      "touchstart",
      "keydown",
      "focusin",
    ];
    events.forEach((event) => window.addEventListener(event, wake, { passive: true } as AddEventListenerOptions));
    return () => {
      clear();
      events.forEach((event) => window.removeEventListener(event, wake));
    };
  }, [enabled, delayMs]);

  return idle;
}
