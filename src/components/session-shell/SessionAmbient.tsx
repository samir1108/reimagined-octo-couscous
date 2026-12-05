import { useCallback, useEffect, useRef, useState } from "react";
import { Moon, Sun, Volume2, VolumeX, Sparkles } from "lucide-react";
import { AMBIENT_DUCK_EVENT, DUCK_FACTOR } from "@/lib/session-shell/ambientPresets";

/**
 * SessionAmbient — the living atmosphere for the session shell.
 *
 * Uses the procedural 11-world engine (public/ambient-atmospheres.html) as a
 * full-bleed backdrop plus a compact control cluster: sound on/off, dark/light,
 * and the 11 scenes to choose from. No marketing text — just atmosphere + sound.
 *
 * The engine is same-origin, so we drive it directly through
 * `window.ConsciousAmbient` (a click in the shell grants audio activation),
 * with postMessage as the transport.
 */

const ENGINE_SRC = "/ambient-atmospheres.html?autostart=1&ui=0&theme=dark";
const STORAGE_KEY = "session-shell:ambient-engine";

export const SCENES: { id: string; name: string }[] = [
  { id: "aurora", name: "Aurora Veil" },
  { id: "rain", name: "Rain on Glass" },
  { id: "ocean", name: "Tidal Horizon" },
  { id: "forest", name: "Firefly Grove" },
  { id: "cosmos", name: "Deep Cosmos" },
  { id: "embers", name: "Ember Hearth" },
  { id: "nebula", name: "Nebula Drift" },
  { id: "zen", name: "Still Water" },
  { id: "snow", name: "Quiet Snowfall" },
  { id: "mist", name: "Misty Ridges" },
  { id: "mesh", name: "Conscious Mesh" },
];

const AMBIENT_IDS = new Set(SCENES.map((scene) => scene.id));

/** Accept only a real engine scene; a stale or invented id is ignored. */
function isAmbientScene(value: unknown): value is string {
  return typeof value === "string" && AMBIENT_IDS.has(value);
}

interface EngineApi {
  setScene(id: string | number): void;
  setTheme(mode: "auto" | "light" | "dark"): void;
  setVolume(v: number): void;
  mute(): void;
  unmute(): void;
  readonly scene: string;
}

interface Stored {
  scene: string;
  theme: "dark" | "light";
  muted: boolean;
  volume: number;
}

function loadStored(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Stored>;
      return {
        scene: typeof p.scene === "string" ? p.scene : "zen",
        theme: p.theme === "light" ? "light" : "dark",
        muted: typeof p.muted === "boolean" ? p.muted : true,
        volume: typeof p.volume === "number" ? Math.min(1, Math.max(0, p.volume)) : 0.6,
      };
    }
  } catch {
    /* ignore */
  }
  return { scene: "zen", theme: "dark", muted: false, volume: 0.6 };
}

function engineOf(frame: HTMLIFrameElement | null): EngineApi | null {
  try {
    const w = frame?.contentWindow as (Window & { ConsciousAmbient?: EngineApi }) | null;
    return w?.ConsciousAmbient ?? null;
  } catch {
    return null;
  }
}

export default function SessionAmbient({
  className = "",
  sceneOverride,
  volumeOverride,
  mutedOverride,
  disabled = false,
}: {
  className?: string;
  /** Plan-owned preset. Wins over the saved preference when present. */
  sceneOverride?: string | null;
  volumeOverride?: number | null;
  mutedOverride?: boolean | null;
  /** The reader chose no ambience for this sitting. */
  disabled?: boolean;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [state, setState] = useState<Stored>(() => {
    if (typeof window === "undefined") return { scene: "zen", theme: "dark", muted: false, volume: 0.6 };
    const loaded = loadStored();
    return {
      scene: isAmbientScene(sceneOverride) ? sceneOverride : loaded.scene,
      volume: typeof volumeOverride === "number" ? Math.min(1, Math.max(0, volumeOverride)) : loaded.volume,
      muted: typeof mutedOverride === "boolean" ? mutedOverride : loaded.muted,
    };
  });
  const [ready, setReady] = useState(false);
  const [pick, setPick] = useState(false);

  const persist = useCallback((next: Stored) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, []);

  const apply = useCallback(
    (frame: HTMLIFrameElement | null, s: Stored) => {
      const api = engineOf(frame);
      if (api) {
        api.setScene(s.scene);
        api.setTheme(s.theme);
        api.setVolume(s.volume);
        if (s.muted) api.mute();
        else api.unmute();
        return;
      }
      // Fallback: postMessage if direct access is unavailable.
      try {
        const w = frame?.contentWindow;
        w?.postMessage({ type: "conscious-ambient", scene: s.scene }, window.location.origin);
        w?.postMessage({ type: "conscious-ambient", theme: s.theme }, window.location.origin);
        w?.postMessage({ type: "conscious-ambient", volume: s.volume }, window.location.origin);
        w?.postMessage({ type: "conscious-ambient", mute: s.muted }, window.location.origin);
      } catch {
        /* frame not ready */
      }
    },
    [],
  );

  // Engine reports ready → push current state.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.type === "conscious-ambient:ready") {
        setReady(true);
        apply(frameRef.current, state);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [apply, state]);

  // Re-apply on any state change once ready.
  useEffect(() => {
    if (ready) apply(frameRef.current, state);
  }, [ready, state, apply]);

  const update = (patch: Partial<Stored>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      persist(next);
      apply(frameRef.current, next);
      return next;
    });
  };

  const sceneName = SCENES.find((s) => s.id === state.scene)?.name ?? "Still Water";

  // Plan-owned preset (e.g. the gate chosen at composition) applies when it
  // changes, without fighting a reader who adjusted the mixer themselves.
  useEffect(() => {
    if (!sceneOverride && volumeOverride == null && mutedOverride == null) return;
    setState((prev) => {
      const next: Stored = {
        ...prev,
        scene: isAmbientScene(sceneOverride) ? sceneOverride : prev.scene,
        volume:
          typeof volumeOverride === "number" ? Math.min(1, Math.max(0, volumeOverride)) : prev.volume,
        muted: typeof mutedOverride === "boolean" ? mutedOverride : prev.muted,
      };
      persist(next);
      apply(frameRef.current, next);
      return next;
    });
  }, [sceneOverride, volumeOverride, mutedOverride, persist, apply]);

  // Voice ducks the bed; it never stops it.
  useEffect(() => {
    let ducked = false;
    const onDuck = (event: Event) => {
      const next = Boolean((event as CustomEvent).detail);
      if (next === ducked) return;
      ducked = next;
      engineOf(frameRef.current)?.setVolume(next ? state.volume * DUCK_FACTOR : state.volume);
    };
    window.addEventListener(AMBIENT_DUCK_EVENT, onDuck);
    return () => window.removeEventListener(AMBIENT_DUCK_EVENT, onDuck);
  }, [state.volume]);

  if (disabled) return null;

  return (
    <>
      <iframe
        ref={frameRef}
        title="Ambient atmosphere"
        aria-hidden
        tabIndex={-1}
        src={ENGINE_SRC}
        allow="autoplay"
        className={`pointer-events-none absolute inset-0 h-full w-full border-0 ${className}`}
      />

      {/* Controls — pure atmosphere, no marketing copy */}
      <div className="pointer-events-auto fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2">
        {pick && (
          <div className="grid max-h-[46vh] w-[min(20rem,calc(100vw-2rem))] grid-cols-2 gap-1.5 overflow-y-auto rounded-2xl border border-white/10 bg-black/60 p-2.5 backdrop-blur-xl">
            {SCENES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  update({ scene: s.id });
                  setPick(false);
                }}
                className={`truncate rounded-xl px-3 py-2 text-left text-[12px] transition-colors ${
                  state.scene === s.id ? "bg-white/15 text-white" : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/55 p-1 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => update({ muted: !state.muted })}
            aria-label={state.muted ? "Sound on" : "Sound off"}
            title={state.muted ? "Sound on" : "Sound off"}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              state.muted ? "text-white/55 hover:text-white" : "text-white"
            }`}
          >
            {state.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => update({ theme: state.theme === "dark" ? "light" : "dark" })}
            aria-label="Toggle light or dark atmosphere"
            title="Light / dark"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition-colors hover:text-white"
          >
            {state.theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setPick((v) => !v)}
            aria-label={`Scene: ${sceneName}`}
            title={`Scene: ${sceneName}`}
            className={`flex h-9 items-center gap-1.5 rounded-full px-3 transition-colors ${
              pick ? "bg-white/15 text-white" : "text-white/70 hover:text-white"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="max-w-[7rem] truncate text-[11px]">{sceneName}</span>
          </button>
        </div>
      </div>
    </>
  );
}