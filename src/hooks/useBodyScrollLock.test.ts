import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  __resetBodyScrollLockForTest,
  useBodyScrollLock,
} from "./useBodyScrollLock";

describe("useBodyScrollLock", () => {
  beforeEach(() => {
    __resetBodyScrollLockForTest();
    document.body.style.overflow = "";
  });

  afterEach(() => {
    __resetBodyScrollLockForTest();
    document.body.style.overflow = "";
  });

  it("locks body overflow while active and restores on unmount", () => {
    const { unmount } = renderHook(() => useBodyScrollLock(true));
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("does nothing when inactive", () => {
    renderHook(() => useBodyScrollLock(false));
    expect(document.body.style.overflow).toBe("");
  });

  it("keeps the lock until the last holder releases it", () => {
    const first = renderHook(() => useBodyScrollLock(true));
    const second = renderHook(() => useBodyScrollLock(true));

    first.unmount();
    expect(document.body.style.overflow).toBe("hidden");

    second.unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("restores the overflow that existed before the first lock", () => {
    document.body.style.overflow = "clip";
    const { unmount } = renderHook(() => useBodyScrollLock(true));
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("clip");
  });

  it("releases on active -> inactive transition", () => {
    const { rerender } = renderHook(({ active }) => useBodyScrollLock(active), {
      initialProps: { active: true },
    });
    expect(document.body.style.overflow).toBe("hidden");

    act(() => {
      rerender({ active: false });
    });
    expect(document.body.style.overflow).toBe("");
  });
});
