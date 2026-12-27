import { describe, expect, it, beforeEach } from "vitest";
import {
  clearAllWidgetDrafts,
  clearWidgetDraft,
  draftKey,
  hasWidgetDraft,
  loadWidgetDraft,
  saveWidgetDraft,
} from "@/lib/session-shell/widgets-v2/drafts";

describe("widgets v2 drafts", () => {
  beforeEach(() => {
    clearAllWidgetDrafts();
  });

  it("round-trips a value", () => {
    saveWidgetDraft("free_write", { text: "a line", count: 2 });
    expect(loadWidgetDraft<{ text: string; count: number }>("free_write")).toEqual({ text: "a line", count: 2 });
    expect(hasWidgetDraft("free_write")).toBe(true);
  });

  it("returns null when nothing was saved", () => {
    expect(loadWidgetDraft("mood_wheel")).toBeNull();
    expect(hasWidgetDraft("mood_wheel")).toBe(false);
  });

  it("clears a single draft", () => {
    saveWidgetDraft("one_line", "keep this");
    clearWidgetDraft("one_line");
    expect(loadWidgetDraft("one_line")).toBeNull();
  });

  it("survives a corrupted payload", () => {
    localStorage.setItem(draftKey("free_write"), "{not json");
    expect(loadWidgetDraft("free_write")).toBeNull();
  });

  it("supports primitive values including null", () => {
    saveWidgetDraft("scale", 7);
    expect(loadWidgetDraft<number>("scale")).toBe(7);
    saveWidgetDraft("scale", null);
    expect(loadWidgetDraft<number | null>("scale")).toBeNull();
  });

  it("clears only widget drafts, not unrelated storage", () => {
    localStorage.setItem("unrelated:key", "keep");
    saveWidgetDraft("breath_orb", 3);
    clearAllWidgetDrafts();
    expect(localStorage.getItem("unrelated:key")).toBe("keep");
    expect(loadWidgetDraft("breath_orb")).toBeNull();
  });
});
