import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { buildComposeContext } from "@/lib/session-shell/experience/composer/context";
import { CINEMATIC_FRAMEWORKS } from "@/lib/session-shell/experience/frameworks";
import { persistExperience, safeCompose } from "@/lib/session-shell/experience/resilience";
import { readExperienceOutbox } from "@/lib/session-shell/experience/data/outbox";
import { SummaryScreen } from "@/components/session-shell/experience/screens/SummaryScreen";
import type { ComposedSession } from "@/lib/session-shell/experience/types";
import type { SaveExperienceInput as RepositoryInput } from "@/lib/session-shell/experience/data/experienceRepository";

const WIDGETS = ["breath_orb", "meditation_timer", "body_scan", "self_inquiry", "free_write", "if_then_plan", "asana_flow"];

const SESSION: ComposedSession = {
  id: "cs-edge",
  frameworkId: "mirror",
  title: "Look, Then Look Again",
  totalMinutes: 6,
  reasons: [],
  composerVersion: "rules-1",
  steps: [
    { kind: "breath", beat: "arrive", minutes: 2, title: "Arrive", line: "Settle.", widgetId: "breath_orb" },
  ],
};

describe("edge cases — composition", () => {
  it("composes offline with no history and no mood", () => {
    const context = buildComposeContext({
      minutesAvailable: 7,
      availableWidgetIds: WIDGETS,
    });
    const session = safeCompose(context);
    expect(session).toBeTruthy();
    expect(session!.steps.length).toBeGreaterThan(0);
  });

  it("returns null instead of throwing when no framework fits", () => {
    const tooLong = CINEMATIC_FRAMEWORKS.filter((f) => f.id !== "seed");
    const context = buildComposeContext({
      minutesAvailable: 1,
      availableWidgetIds: WIDGETS,
    });
    expect(safeCompose(context, tooLong)).toBeNull();
  });

  it("never throws when given an empty framework list", () => {
    const context = buildComposeContext({ minutesAvailable: 7, availableWidgetIds: WIDGETS });
    expect(safeCompose(context, [])).toBeNull();
  });
});

describe("edge cases — saving offline", () => {
  beforeEach(() => {
    try {
      window.localStorage.clear();
    } catch {
      /* ignore */
    }
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const input = (): RepositoryInput => ({
    id: "22222222-2222-4222-8222-222222222222",
    userId: "user-1",
    session: {
      frameworkId: SESSION.frameworkId,
      title: SESSION.title,
      steps: SESSION.steps,
      reasons: SESSION.reasons,
      composerVersion: SESSION.composerVersion,
    },
    results: [{ index: 0, outcome: "completed", activeSeconds: 60 }],
    status: "completed",
  });

  it("queues when the write fails instead of blocking", async () => {
    const result = await persistExperience(input(), async () => ({ ok: false, id: input().id! }));
    expect(result.ok).toBe(false);
    expect(result.queued).toBe(true);
    expect(readExperienceOutbox()).toHaveLength(1);
  });

  it("queues when the writer throws (auth expired mid-session)", async () => {
    const result = await persistExperience(input(), async () => {
      throw new Error("jwt expired");
    });
    expect(result.queued).toBe(true);
    expect(readExperienceOutbox()).toHaveLength(1);
  });

  it("does not queue when the write succeeds", async () => {
    const result = await persistExperience(input(), async () => ({ ok: true, id: input().id! }));
    expect(result.ok).toBe(true);
    expect(result.queued).toBe(false);
    expect(readExperienceOutbox()).toHaveLength(0);
  });
});

describe("edge cases — long and Hindi reflection text", () => {
  it("renders a very long unbroken line without truncation and marks it dir=auto", () => {
    const longText = "x".repeat(2000);
    const { container } = render(
      <SummaryScreen
        session={SESSION}
        results={[{ index: 0, outcome: "completed", activeSeconds: 60 }]}
        activeSeconds={60}
        reflections={[{ index: 0, text: longText }]}
        saved
        onReturn={vi.fn()}
      />,
    );
    const node = screen.getByText(longText);
    expect(node.getAttribute("dir")).toBe("auto");
    expect(node.className).toContain("break-words");
    expect(container.textContent).toContain(longText);
  });

  it("renders Hindi reflection text as-is with dir=auto", () => {
    const hindi = "आज मैंने देखा कि मन शांत है।";
    render(
      <SummaryScreen
        session={SESSION}
        results={[{ index: 0, outcome: "completed", activeSeconds: 60 }]}
        activeSeconds={60}
        reflections={[{ index: 0, text: hindi }]}
        saved
        onReturn={vi.fn()}
      />,
    );
    expect(screen.getByText(hindi).getAttribute("dir")).toBe("auto");
  });
});
