import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { CinematicOrb, ORB_VIEW } from "@/components/session-shell/CinematicOrb";

describe("CinematicOrb", () => {
  it("renders a decorative orb that reflects the state and hue", () => {
    const { container } = render(<CinematicOrb state="holding" hue={258} holdProgress={0.6} />);
    const root = container.querySelector("[data-orb-state]");
    expect(root?.getAttribute("data-orb-state")).toBe("holding");
    expect(root?.getAttribute("data-orb-hue")).toBe("258");
    expect(root?.getAttribute("aria-hidden")).toBe("true");
  });

  it("does not render when hidden", () => {
    const { container } = render(<CinematicOrb state="idle" hidden />);
    expect(container.querySelector("[data-orb-state]")).toBeNull();
  });

  it("has a view definition for every orb state", () => {
    for (const state of Object.keys(ORB_VIEW)) {
      expect(ORB_VIEW[state as keyof typeof ORB_VIEW]).toMatchObject({
        top: expect.any(String),
        left: expect.any(String),
        scale: expect.any(Number),
        behavior: expect.any(String),
      });
    }
    expect(ORB_VIEW.holding.scale).toBeGreaterThan(ORB_VIEW.idle.scale);
    expect(ORB_VIEW["step-writing"].scale).toBeLessThan(ORB_VIEW["step-stillness"].scale);
  });
});
