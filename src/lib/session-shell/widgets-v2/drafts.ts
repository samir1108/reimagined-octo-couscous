/**
 * Widget draft persistence.
 *
 * A sitting can be interrupted by a knock at the door, a dead battery, a call.
 * The work already done should still be there when the person returns.
 * Drafts are per-widget, small, and never touch the network — a private
 * practice should not need a server to be remembered.
 */

const PREFIX = "widgetv2:draft:";

function storage(): Storage | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch {
    // Private browsing, storage disabled — drafts simply don't persist.
  }
  return null;
}

export function draftKey(widgetId: string): string {
  return `${PREFIX}${widgetId}`;
}

export function loadWidgetDraft<T>(widgetId: string): T | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(draftKey(widgetId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { v?: number; data?: T };
    if (!parsed || typeof parsed !== "object" || !("data" in parsed)) return null;
    return (parsed.data ?? null) as T | null;
  } catch {
    return null;
  }
}

export function saveWidgetDraft<T>(widgetId: string, value: T): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(draftKey(widgetId), JSON.stringify({ v: 1, data: value, at: Date.now() }));
  } catch {
    // Quota exceeded or serialization problem — the sitting still works.
  }
}

export function clearWidgetDraft(widgetId: string): void {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem(draftKey(widgetId));
  } catch {
    // Nothing to clean.
  }
}

export function hasWidgetDraft(widgetId: string): boolean {
  return loadWidgetDraft<unknown>(widgetId) !== null;
}

export function clearAllWidgetDrafts(): void {
  const store = storage();
  if (!store) return;
  try {
    const keys: string[] = [];
    for (let index = 0; index < store.length; index += 1) {
      const key = store.key(index);
      if (key && key.startsWith(PREFIX)) keys.push(key);
    }
    keys.forEach((key) => store.removeItem(key));
  } catch {
    // Nothing to clean.
  }
}
