import type { AmbientEngineScene } from "@/components/session-shell/ambient/ambientEngineContract";
import type { CinematicFramework } from "../types";

/**
 * One ambient scene per cinematic framework. The scene is loaded lazily by the
 * ambient layer; only one scene renders at a time and a failed scene falls
 * back to the plain background.
 */
export const AMBIENT_SCENE_BY_FRAMEWORK: Record<string, AmbientEngineScene> = {
  seed: "zen",
  threshold: "aurora",
  mirror: "mist",
  river: "ocean",
  descent: "cosmos",
  night: "nebula",
  fire: "embers",
  mountain: "forest",
  void: "snow",
  mandala: "mesh",
};

export const FALLBACK_AMBIENT_SCENE: AmbientEngineScene = "aurora";

export function sceneForFramework(frameworkId: string): AmbientEngineScene {
  return AMBIENT_SCENE_BY_FRAMEWORK[frameworkId] ?? FALLBACK_AMBIENT_SCENE;
}

export function sceneForFrameworkDef(framework: Pick<CinematicFramework, "id">): AmbientEngineScene {
  return sceneForFramework(framework.id);
}
