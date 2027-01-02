import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CinematicTransition, transitionForKind } from "@/components/session-shell/CinematicTransition";

describe("CinematicTransition", () => {
  it("renders children with the requested transition marker and announcement", () => {
    const { container } = render(
      <CinematicTransition sceneKey="step-1" transition="liquid" announce="Step 2 of 4: Gathering">
        <h2 data-cinematic-heading tabIndex={-1}>
          Gathering
        </h2>
        <p>Body</p>
      </CinematicTransition>,
    );
    expect(screen.getByText("Gathering")).toBeTruthy();
    expect(screen.getByText("Body")).toBeTruthy();
    expect(container.querySelector('[data-transition="liquid"]')).toBeTruthy();
    expect(screen.getByText("Step 2 of 4: Gathering")).toBeTruthy();
  });

  it("maps step kinds to choreography presets", () => {
    expect(transitionForKind("breathwork")).toBe("liquid");
    expect(transitionForKind("journal")).toBe("materialize");
    expect(transitionForKind("witness")).toBe("dissolve");
    expect(transitionForKind("wisdom-read")).toBe("portal");
    expect(transitionForKind("unknown-kind")).toBe("morph");
  });
});
