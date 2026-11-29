import { describe, expect, it } from "vitest";
import { getImperativeTitle } from "@/components/session-shell/stepRevolution";
import { humanizeWhy, masterShortName } from "@/components/session-shell/sessionFrame";
import type { SessionStep } from "@/lib/session-shell/types";

function step(title: string, kind: SessionStep["kind"] = "wisdom-read"): SessionStep {
  return {
    kind,
    title,
    prompt: "",
    est_minutes: 4,
    script: [],
  } as SessionStep;
}

describe("getImperativeTitle", () => {
  it("replaces noun-salad composer titles with the kind's imperative", () => {
    expect(getImperativeTitle(step("Read Breath Taste Guidance"))).toBe(
      "Read slowly. Stop at the line that catches you."
    );
  });

  it("keeps titles that are already instructions", () => {
    expect(getImperativeTitle(step("Taste the air before you speak"))).toBe(
      "Taste the air before you speak"
    );
  });
});

describe("humanizeWhy", () => {
  it("turns familiarity marks into words", () => {
    const out = humanizeWhy(
      "Because your thought Observation L0 needs a concrete sensory anchor."
    );
    expect(out).toContain("(first time)");
    expect(out).not.toContain("L0");
  });

  it("turns V-Level into depth", () => {
    expect(humanizeWhy("V-Level 0.0, morning gate")).toBe("depth 0.0, morning gate");
  });
});

describe("masterShortName", () => {
  it("drops honorifics from either end", () => {
    expect(masterShortName("Swami Vivekananda")).toBe("Vivekananda");
    expect(masterShortName("Ramana Maharshi")).toBe("Ramana");
    expect(masterShortName("Sri Aurobindo")).toBe("Aurobindo");
    expect(masterShortName("Anandamayi Ma")).toBe("Anandamayi");
  });

  it("keeps single names intact", () => {
    expect(masterShortName("Kabir")).toBe("Kabir");
    expect(masterShortName("Abhinavagupta")).toBe("Abhinavagupta");
    expect(masterShortName(null)).toBe("Guide");
  });
});
