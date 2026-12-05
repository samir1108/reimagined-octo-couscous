import { useCallback, useEffect, useRef } from "react";

/**
 * AmbientAtmospheres — the procedural 11-world ambient engine as a session
 * backdrop. The engine is a self-contained same-origin document driven over
 * postMessage, so it costs the app nothing in bundle size and can be swapped
 * or removed without touching the session shell.
 *
 * Mounted with `autostart=1&ui=0` so its own intro/controls never appear
 * inside a session; the session shell owns the chrome.
 */

const ENGINE_MESSAGE = "conscious-ambient";
const ENGINE_SRC = "/ambient-atmospheres.html?autostart=1&ui=0&theme=dark";

/** Session-shell scene ids → engine atmosphere ids. */
const SCENE_ALIASES: Record<string, string> = {
  stillwater: "zen",
  rainroom: "rain",
  "open-sky": "aurora",
  canopy: "forest",
  ember: "embers",
  monsoon: "ocean",
  "blue-hour": "nebula",
  "singing-bowl": "cosmos",
  "mountain-air": "mist",
  "first-light": "snow",
  "night-garden": "forest",
  "soft-focus": "mesh",
};

export const ENGINE_SCENES = [
  "aurora", "rain", "ocean", "forest", "cosmos", "embers",
  "nebula", "zen", "snow", "mist", "mesh",
] as const;

export type EngineScene = (typeof ENGINE_SCENES)[number];

export function resolveEngineScene(sceneId: string | null | undefined): EngineScene {
  if (!sceneId) return "zen";
  const alias = SCENE_ALIASES[sceneId];
  if (alias) return alias as EngineScene;
  if ((ENGINE_SCENES as readonly string[]).includes(sceneId)) return sceneId as EngineScene;
  return "zen";
}

interface Props {
  /** Current session shell scene id. */
  sceneId?: string | null;
  /** 0..1 ambient bed level. */
  volume?: number;
  muted?: boolean;
  /** Kept mounted (audio alive) but hidden when inactive. */
  active?: boolean;
  /** Visual theme, so the atmosphere matches the app. */
  theme?: "auto" | "light" | "dark";
  className?: string;
}

function post(frame: HTMLIFrameElement | null, payload: Record<string, unknown>) {
  try {
    frame?.contentWindow?.postMessage({ type: ENGINE_MESSAGE, ...payload }, window.location.origin);
  } catch {
    /* frame may not be mounted yet */
  }
}

export default function AmbientAtmospheres({
  sceneId,
  volume = 0.4,
  muted = true,
  active = true,
  theme = "dark",
  className = "",
}: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const readyRef = useRef(false);
  const engineScene = resolveEngineScene(sceneId);

  const pushState = useCallback(() => {
    const frame = frameRef.current;
    if (!frame || !readyRef.current) return;
    post(frame, { scene: engineScene });
    post(frame, { volume });
    post(frame, { theme });
    post(frame, muted ? { mute: true } : { mute: false });
  }, [engineScene, volume, muted, theme]);

  // Mark the frame ready once it reports in, then push the current state.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "conscious-ambient:ready") {
        readyRef.current = true;
        pushState();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [pushState]);

  // Every scene/volume/mute change is pushed once ready.
  useEffect(() => {
    pushState();
  }, [pushState]);

  return (
    <iframe
      ref={frameRef}
      title="Ambient atmospheres"
      aria-hidden
      tabIndex={-1}
      src={ENGINE_SRC}
      loading="lazy"
      style={{
        border: 0,
        width: "100%",
        height: "100%",
        display: active ? "block" : "none",
      }}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}