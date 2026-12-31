import { useEffect } from "react";

/**
 * Shared, reference-counted body scroll lock.
 *
 * Overlays (modal, drawer, sheet, immersive session) each used to save and
 * restore `body.style.overflow` on their own. When two overlays stack — or a
 * modal unmounts while another is still open — the last cleanup wrote `""`
 * and unlocked the page too early, leaving the core app scrollable mid-modal
 * or frozen afterwards. One module-level counter makes locking commutative:
 * the lock is applied on the first acquire and released only when the last
 * holder is gone, restoring whatever overflow was set before the stack.
 */

let lockCount = 0;
let previousOverflow: string | null = null;

function acquireBodyScrollLock() {
  if (typeof document === "undefined") return;
  if (lockCount === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  lockCount += 1;
}

function releaseBodyScrollLock() {
  if (typeof document === "undefined") return;
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.body.style.overflow = previousOverflow ?? "";
    previousOverflow = null;
  }
}

export function useBodyScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    acquireBodyScrollLock();
    return releaseBodyScrollLock;
  }, [active]);
}

/** Test-only escape hatch: reset the module-level lock state between cases. */
export function __resetBodyScrollLockForTest(): void {
  lockCount = 0;
  previousOverflow = null;
}
