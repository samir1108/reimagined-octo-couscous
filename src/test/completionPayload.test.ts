import { describe, it, expect } from "vitest";
import { normalizeCompletionPayload } from "@/lib/session-shell/completionPayload";
import { getCompletionContract } from "@/lib/session-shell/completionContracts";
import type { SessionStep } from "@/lib/session-shell/types";

function step(kind: SessionStep["kind"], params: Record<string, unknown> = {}): SessionStep {
  return { kind, title: "Test step", est_minutes: 2, params };
}

describe("normalizeCompletionPayload", () => {
  it("keeps flat widget data and derives length from chars", () => {
    const payload = { text: "hello world", chars: 11, questions: [] };
    const out = normalizeCompletionPayload(payload);
    expect(out.length).toBe(11);
    expect(out.data).toBe(payload);
  });

  it("lifts nested data and measures raw text", () => {
    const out = normalizeCompletionPayload({ data: { text: "  abc  " } });
    expect(out.text).toBe("  abc  ");
    expect(out.length).toBe(3);
    expect(out.data).toEqual({ text: "  abc  " });
  });

  it("is safe without a payload", () => {
    expect(normalizeCompletionPayload(undefined)).toEqual({});
  });
});

describe("completion contracts accept real widget payloads", () => {
  it("counts a written journal entry", () => {
    const contract = getCompletionContract("journal");
    const payload = normalizeCompletionPayload({ text: "a real line", chars: 11 });
    expect(contract.validateCompletion(step("journal"), payload)).toBe(true);
  });

  it("does not count an empty journal", () => {
    const contract = getCompletionContract("journal");
    expect(contract.validateCompletion(step("journal"), normalizeCompletionPayload({}))).toBe(false);
  });

  it("counts breathwork when the orb ran", () => {
    const contract = getCompletionContract("breathwork");
    expect(
      contract.validateCompletion(step("breathwork", { durationSeconds: 120 }), {
        breaths: 12,
        durationSec: 120,
      }),
    ).toBe(true);
  });

  it("counts a reading when a line was held", () => {
    const contract = getCompletionContract("wisdom-read");
    expect(contract.validateCompletion(step("wisdom-read"), { highlight: "stay here" })).toBe(true);
    expect(contract.validateCompletion(step("wisdom-read"), { rereadCount: 2 })).toBe(true);
  });

  it("counts a chat step only when the user spoke", () => {
    const contract = getCompletionContract("guide-chat");
    expect(contract.validateCompletion(step("guide-chat"), { heldLine: "I avoid conflict" })).toBe(true);
    expect(contract.validateCompletion(step("guide-chat"), { hadReply: false })).toBe(false);
    expect(contract.validateCompletion(step("guide-chat"), {})).toBe(false);
  });

  it("counts a micro-act that was done or committed", () => {
    const contract = getCompletionContract("micro-act");
    expect(contract.validateCompletion(step("micro-act"), { done: true })).toBe(true);
    expect(contract.validateCompletion(step("micro-act"), { completed: false })).toBe(false);
  });
});
