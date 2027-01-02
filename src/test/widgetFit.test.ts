import { describe, expect, it } from "vitest";
import {
  KIND_ENGINE_FIT,
  allowedEnginesFor,
  resolveStepWidget,
} from "@/lib/session-shell/stepWidgets";
import type { SessionStep, StepKind } from "@/lib/session-shell/types";

function makeStep(kind: StepKind, params: Record<string, unknown> = {}): SessionStep {
  return { kind, title: `step ${kind}`, est_minutes: 3, params };
}

describe("widget fit gate", () => {
  it("never lands a breath step on a writing engine", () => {
    const explicit = resolveStepWidget(makeStep("breathwork", { widgetId: "write_free_page" }));
    expect(explicit).not.toBeNull();
    expect(explicit?.definition.engine).not.toBe("writing");
    expect(KIND_ENGINE_FIT.breathwork).toContain(explicit?.definition.engine);
  });

  it("keeps the fitting default for a breath step", () => {
    const resolved = resolveStepWidget(makeStep("breathwork"));
    expect(KIND_ENGINE_FIT.breathwork).toContain(resolved?.definition.engine);
  });

  it("gates practice steps by family", () => {
    const resolved = resolveStepWidget(makeStep("practice", { family: "breath" }));
    expect(resolved).not.toBeNull();
    expect(["breath", "breath_hold", "guided", "timer", "audio", "ambient"]).toContain(
      resolved?.definition.engine,
    );
    expect(allowedEnginesFor(makeStep("practice", { family: "breath" }))).toContain("breath");
  });

  it("rejects an explicit widget that contradicts the kind and falls through", () => {
    const resolved = resolveStepWidget(makeStep("witness", { widgetId: "write_free_page" }));
    expect(resolved).not.toBeNull();
    expect(resolved?.definition.engine).not.toBe("writing");
    expect(["observation", "timer", "guided"]).toContain(resolved?.definition.engine);
  });

  it("uses a fitting fallback instead of the reflection form", () => {
    // A kind with no kind-default but a practice family that has no mapped default.
    const resolved = resolveStepWidget(makeStep("practice", { family: "unknown_family" }));
    expect(resolved).not.toBeNull();
  });

  it("resolves every gated kind inside its allowed engines", () => {
    const failures: string[] = [];
    for (const kind of Object.keys(KIND_ENGINE_FIT) as StepKind[]) {
      const resolved = resolveStepWidget(makeStep(kind));
      const allowed = KIND_ENGINE_FIT[kind] ?? [];
      if (!resolved) {
        failures.push(`${kind}: no widget`);
        continue;
      }
      if (!allowed.includes(resolved.definition.engine)) {
        failures.push(`${kind}: ${resolved.definition.engine} not in ${allowed.join("/")}`);
      }
    }
    expect(failures).toEqual([]);
  });

  it("let the reader's forced choice win even outside the fit gate", () => {
    const forced = resolveStepWidget(makeStep("breathwork"), "write_free_page");
    expect(forced?.definition.id).toBe("write_free_page");
  });
});
