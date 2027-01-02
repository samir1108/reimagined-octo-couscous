import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { worldForStep, worldsForKind } from "@/components/session-shell/v3/stageWorlds";
import { has3DScene } from "@/components/ambient/three/registry";
import { SceneVoice } from "@/components/session-shell/v3/SceneVoice";

describe("stageWorlds", () => {
  it("maps every step kind to a registered 3D world", () => {
    const kinds = [
      "wisdom-read",
      "breathwork",
      "journal",
      "reflection",
      "practice",
      "silent_sit",
      "body_scan",
      "movement",
      "sound_bath",
      "mantra",
      "visualization",
      "contemplation",
      "micro-act",
    ] as const;
    for (const kind of kinds) {
      const world = worldForStep({ kind, seed: "sess-1" });
      expect(has3DScene(world)).toBe(true);
      expect(worldsForKind(kind).length).toBeGreaterThan(0);
    }
  });

  it("is deterministic for the same seed and varies across sessions", () => {
    const a = worldForStep({ kind: "breathwork", seed: "sess-1" });
    const b = worldForStep({ kind: "breathwork", seed: "sess-1" });
    expect(a).toBe(b);
    const seen = new Set(
      Array.from({ length: 24 }, (_, i) => worldForStep({ kind: "breathwork", seed: `sess-${i}` })),
    );
    expect(seen.size).toBeGreaterThan(1);
  });

  it("lets the practice family lead for practice steps", () => {
    const world = worldForStep({ kind: "practice", family: "breath", seed: "sess-1" });
    expect(["borealis", "aurora", "cloudsea"]).toContain(world);
  });

  it("falls back to a valid world for unknown input", () => {
    const world = worldForStep({ kind: "practice", family: "unknown_family", seed: "s" });
    expect(has3DScene(world)).toBe(true);
  });
});

describe("SceneVoice", () => {
  it("shows one beat at a time", () => {
    render(<SceneVoice beats={["First line of the threshold.", "Second line follows."]} />);
    expect(screen.getByText("First line of the threshold.")).toBeTruthy();
    expect(screen.queryByText("Second line follows.")).toBeNull();
  });

  it("renders nothing without beats", () => {
    const { container } = render(<SceneVoice beats={[]} />);
    expect(container.firstChild).toBeNull();
  });
});
