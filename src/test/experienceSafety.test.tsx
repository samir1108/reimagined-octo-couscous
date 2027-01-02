import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  sanitizeCinematicAnalyticsProps,
  trackCinematicEvent,
} from "@/lib/session-shell/experience/analytics";
import { clearBufferedEvents, getBufferedEvents } from "@/lib/observability";
import {
  BREATH_SAFETY_LINE,
  CRISIS_DETECTION_AVAILABLE,
  MOVEMENT_SAFETY_LINE,
  safetyLineFor,
} from "@/lib/session-shell/experience/safety";
import { CINEMATIC_FRAMEWORKS } from "@/lib/session-shell/experience/frameworks";
import { defaultWidgetResolver } from "@/lib/session-shell/experience/composer/widgetResolver";
import { StepScreen } from "@/components/session-shell/experience/screens/StepScreen";
import type { ComposedSession } from "@/lib/session-shell/experience/types";

const AVAILABLE = [
  "breath_orb",
  "meditation_timer",
  "body_scan",
  "self_inquiry",
  "free_write",
  "if_then_plan",
  "asana_flow",
];

describe("cinematic analytics", () => {
  beforeEach(() => {
    clearBufferedEvents();
  });

  it("keeps only allow-listed properties", () => {
    const safe = sanitizeCinematicAnalyticsProps({
      frameworkId: "mirror",
      stepKind: "inquiry",
      minutes: 6,
      composerVersion: "rules-1",
      reflection: "private journal text",
      moodNote: "private mood note",
      userText: "typed input",
    });
    expect(safe).toEqual({
      frameworkId: "mirror",
      stepKind: "inquiry",
      minutes: 6,
      composerVersion: "rules-1",
    });
  });

  it("tracks an event without leaking private text", () => {
    trackCinematicEvent("session_composed", {
      frameworkId: "mirror",
      minutes: 6,
      composerVersion: "rules-1",
      reflection: "do not send this",
    });
    const events = getBufferedEvents().filter((event) => event.name === "session_composed");
    expect(events).toHaveLength(1);
    const props = events[0].props ?? {};
    expect(props).toMatchObject({ frameworkId: "mirror", minutes: 6, composerVersion: "rules-1" });
    expect(JSON.stringify(props)).not.toContain("do not send this");
  });
});

describe("cinematic safety", () => {
  it("adds safety lines for breath and movement only", () => {
    expect(safetyLineFor("breath")).toBe(BREATH_SAFETY_LINE);
    expect(safetyLineFor("movement")).toBe(MOVEMENT_SAFETY_LINE);
    expect(safetyLineFor("inquiry")).toBeNull();
  });

  it("does not pretend to have automatic crisis detection", () => {
    expect(CRISIS_DETECTION_AVAILABLE).toBe(false);
  });

  it("uses no breath-hold widgets by default", () => {
    const holds = new Set(["breath_hold", "breath_115", "co2_tolerance", "retention_timer"]);
    for (const framework of CINEMATIC_FRAMEWORKS) {
      for (const step of framework.steps) {
        const widgetId = defaultWidgetResolver(step, AVAILABLE);
        expect(widgetId).toBeTruthy();
        expect(holds.has(widgetId!)).toBe(false);
      }
    }
  });

  it("shows the breath safety line inside the step screen", () => {
    const session: ComposedSession = {
      id: "cs-safety",
      frameworkId: "seed",
      title: "One Still Point",
      totalMinutes: 2,
      reasons: [],
      composerVersion: "rules-1",
      steps: [
        { kind: "breath", beat: "peak", minutes: 2, title: "Only the breath", line: "Follow the breath.", widgetId: "breath_orb" },
      ],
    };
    render(
      <StepScreen
        session={session}
        index={0}
        paused={false}
        onPause={() => {}}
        onResume={() => {}}
        onComplete={() => {}}
        onSkip={() => {}}
      />,
    );
    expect(screen.getByRole("note").textContent).toContain(BREATH_SAFETY_LINE);
  });
});
