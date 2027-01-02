import { beforeEach, describe, expect, it } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  CINEMATIC_SESSION_FLOW,
  isFeatureEnabled,
  setFeatureFlagOverride,
  useFeatureFlag,
} from "@/lib/session-shell/featureFlags";

describe("feature flags", () => {
  beforeEach(() => {
    try {
      window.localStorage.clear();
    } catch {
      /* ignore */
    }
    setFeatureFlagOverride(CINEMATIC_SESSION_FLOW, null);
  });

  it("defaults to off when nothing sets it", () => {
    expect(isFeatureEnabled(CINEMATIC_SESSION_FLOW)).toBe(false);
  });

  it("honours the local override and remembers it", () => {
    setFeatureFlagOverride(CINEMATIC_SESSION_FLOW, true);
    const { result } = renderHook(() => useFeatureFlag(CINEMATIC_SESSION_FLOW));
    expect(result.current).toBe(true);

    act(() => setFeatureFlagOverride(CINEMATIC_SESSION_FLOW, false));
    expect(result.current).toBe(false);

    act(() => setFeatureFlagOverride(CINEMATIC_SESSION_FLOW, null));
    expect(result.current).toBe(false);
  });

  it("never exposes unrelated flags as enabled", () => {
    expect(isFeatureEnabled("someOtherFlag")).toBe(false);
  });
});
