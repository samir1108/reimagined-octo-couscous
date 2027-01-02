/**
 * Runtime feature flags.
 *
 * Source of truth is the `feature_flags` table (same table the admin tools
 * write to). The hook caches the table once per session and also honours
 * `?<flag>=1` / `?<flag>=0` URL overrides and a localStorage override so the
 * cinematic flow can be tested locally without touching production data.
 *
 * Flag-off must always behave exactly as the app did before the flag existed.
 */
import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";

export const CINEMATIC_SESSION_FLOW = "cinematicSessionFlow";

type FlagValue = boolean | undefined;

const cache = new Map<string, boolean>();
const listeners = new Set<() => void>();
let loaded = false;
let loading: Promise<void> | null = null;

function notify() {
  listeners.forEach((listener) => listener());
}

function readOverride(key: string): FlagValue {
  try {
    if (typeof window === "undefined") return undefined;
    const params = new URLSearchParams(window.location.search);
    const raw = params.get(key);
    if (raw === "1" || raw === "true") return true;
    if (raw === "0" || raw === "false") return false;
    const stored = window.localStorage.getItem(`flag:${key}`);
    if (stored === "1") return true;
    if (stored === "0") return false;
  } catch {
    /* storage may be blocked */
  }
  return undefined;
}

function readFlag(key: string): boolean {
  const override = readOverride(key);
  if (override !== undefined) return override;
  return cache.get(key) ?? false;
}

async function loadAllFlags(): Promise<void> {
  if (loading) return loading;
  loading = (async () => {
    try {
      const { data, error } = await supabase.from("feature_flags").select("key, enabled");
      if (error || !Array.isArray(data)) return;
      for (const row of data as Array<{ key?: string; enabled?: boolean }>) {
        if (typeof row.key === "string") cache.set(row.key, Boolean(row.enabled));
      }
      loaded = true;
      notify();
    } catch {
      /* offline or table unavailable — treat as flag off */
    } finally {
      loaded = true;
      loading = null;
      notify();
    }
  })();
  return loading;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Force a refresh (admin toggles use this after writing). */
export function invalidateFeatureFlags() {
  loaded = false;
  cache.clear();
  notify();
}

/** Synchronous read for non-component code paths. */
export function isFeatureEnabled(key: string): boolean {
  if (!loaded) void loadAllFlags();
  return readFlag(key);
}

export function useFeatureFlag(key: string): boolean {
  const value = useSyncExternalStore(
    subscribe,
    () => readFlag(key),
    () => false,
  );

  useEffect(() => {
    if (!loaded) void loadAllFlags();
  }, []);

  return value;
}

/** Convenience: the flag this whole cinematic flow lives behind. */
export function useCinematicSessionFlow(): boolean {
  return useFeatureFlag(CINEMATIC_SESSION_FLOW);
}

/** True once the first flag fetch (or failure) has completed. */
export function useFeatureFlagsReady(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => loaded,
    () => false,
  );
}

/** Dev helper: set/clear the local override for a flag. */
export function setFeatureFlagOverride(key: string, enabled: boolean | null) {
  try {
    if (typeof window === "undefined") return;
    if (enabled === null) window.localStorage.removeItem(`flag:${key}`);
    else window.localStorage.setItem(`flag:${key}`, enabled ? "1" : "0");
  } catch {
    /* ignore */
  }
  notify();
}

export function _resetFeatureFlagsForTests() {
  cache.clear();
  loaded = false;
  loading = null;
  notify();
}
