import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  CINEMATIC_CUES,
  CinematicSoundEngine,
  readCinematicMuted,
  writeCinematicMuted,
  type CinematicCue,
} from "@/lib/session-shell/experience/audio/soundEngine";
import { SoundToggle } from "@/components/session-shell/experience/screens/SoundToggle";
import { AMBIENT_SCENE_BY_FRAMEWORK, sceneForFramework } from "@/lib/session-shell/experience/audio/ambientMap";
import { CINEMATIC_FRAMEWORKS } from "@/lib/session-shell/experience/frameworks";

const CUES: CinematicCue[] = [
  "home-drone",
  "hold-rise",
  "ready-bell",
  "chapter-note",
  "breath-swell",
  "stillness-air",
  "step-chime",
  "summary-chord",
];

describe("cinematic sound engine", () => {
  beforeEach(() => {
    try {
      window.localStorage.clear();
    } catch {
      /* ignore */
    }
  });

  it("defines a quiet, fadable cue for every moment", () => {
    for (const cue of CUES) {
      const spec = CINEMATIC_CUES[cue];
      expect(spec).toBeTruthy();
      expect(spec.frequencies.length).toBeGreaterThan(0);
      expect(spec.duration).toBeGreaterThan(0);
      expect(spec.gain).toBeGreaterThan(0);
      expect(spec.gain).toBeLessThan(0.2);
    }
  });

  it("persists the mute choice", () => {
    expect(readCinematicMuted()).toBe(false);
    writeCinematicMuted(true);
    expect(readCinematicMuted()).toBe(true);

    const engine = new CinematicSoundEngine();
    expect(engine.muted).toBe(true);
    engine.setMuted(false);
    expect(readCinematicMuted()).toBe(false);
    expect(engine.muted).toBe(false);
  });

  it("never throws when audio is unavailable", () => {
    const engine = new CinematicSoundEngine();
    expect(() => engine.unlock()).not.toThrow();
    expect(() => engine.playCue("ready-bell")).not.toThrow();
    expect(() => engine.playCue("home-drone")).not.toThrow();
    expect(() => engine.dispose()).not.toThrow();
  });

  it("toggles mute from the visible sound control", () => {
    writeCinematicMuted(false);
    render(<SoundToggle />);
    const button = screen.getByRole("button", { name: /Mute sound/i });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: /Turn sound on/i }).getAttribute("aria-pressed")).toBe("true");
  });

  it("maps one ambient scene to every framework with a safe fallback", () => {
    for (const framework of CINEMATIC_FRAMEWORKS) {
      expect(AMBIENT_SCENE_BY_FRAMEWORK[framework.id]).toBeTruthy();
      expect(sceneForFramework(framework.id)).toBeTruthy();
    }
    expect(sceneForFramework("unknown-framework")).toBe("aurora");
  });
});
