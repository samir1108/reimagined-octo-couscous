import { beforeEach, describe, expect, it } from "vitest";
import { clearDraft, draftForPractice, readDraft, sanitizeDraft, writeDraft } from "./draft";

const SAMPLE = {
  practiceId: "observation:L0:1",
  stage: 2,
  remainingSec: 90,
  elapsedSec: 30,
  practiceNote: "noticed the room",
  observeNote: "",
  selfReport: 6,
  confidence: 7,
  integration: "Morning routine",
  distractions: 2,
  regions: ["Feet"],
  movementSteps: [],
  senses: ["See"],
};

describe("practice drafts", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns null when there is no draft", () => {
    expect(readDraft()).toBeNull();
    expect(draftForPractice("observation:L0:1")).toBeNull();
  });

  it("writes and reads a draft round-trip", () => {
    writeDraft(SAMPLE);
    const draft = readDraft();
    expect(draft).toMatchObject(SAMPLE);
    expect(draft?.updatedAt).toBeTruthy();
    expect(draftForPractice("observation:L0:1")?.stage).toBe(2);
    expect(draftForPractice("observation:L1:1")).toBeNull();
  });

  it("clears the draft", () => {
    writeDraft(SAMPLE);
    clearDraft();
    expect(readDraft()).toBeNull();
  });

  it("sanitises malformed drafts", () => {
    expect(sanitizeDraft(null)).toBeNull();
    expect(sanitizeDraft({})).toBeNull();
    const sanitized = sanitizeDraft({
      practiceId: "observation:L0:1",
      stage: 99,
      remainingSec: -10,
      selfReport: 44,
      confidence: "nope",
      regions: ["Feet", 3, null],
      distractions: "4",
    });
    expect(sanitized?.stage).toBe(5);
    expect(sanitized?.remainingSec).toBe(0);
    expect(sanitized?.selfReport).toBe(10);
    expect(sanitized?.confidence).toBe(6);
    expect(sanitized?.regions).toEqual(["Feet"]);
    expect(sanitized?.distractions).toBe(4);
  });

  it("returns null on corrupt storage", () => {
    window.localStorage.setItem("consciousos:practice-universe:draft:v1", "{bad");
    expect(readDraft()).toBeNull();
  });
});
