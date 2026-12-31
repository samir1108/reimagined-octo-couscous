/**
 * GlobalAmbientBackground — the living world behind every app screen.
 *
 * Renders the engine from public/ambient-atmospheres.html inside a fixed,
 * pointer-events-none iframe. All state lives in AppAmbientContext so the
 * top bar, the session shell and the settings page drive one engine through
 * one source of truth.
 *
 * Theme follows the app: the engine's own "auto" only sees the iframe's
 * prefers-color-scheme, so we resolve `themeId: "auto"` against the real
 * ThemeContext mode before it reaches the engine. That is what makes the
 * Light/Dark switches in Settings and the top bar change the background.
 *
 * Effective visibility = global setting AND the session-local override
 * (a session can turn the ambient off for the duration of the sitting).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useAppAmbient, ENGINE_SRC } from "@/contexts/AppAmbientContext";
import { useTheme } from "@/contexts/ThemeContext";
import { ambientSession } from "@/lib/session-shell/ambientSession";
import { AMBIENT_DUCK_EVENT } from "@/lib/session-shell/ambientPresets";

const DUCK_FACTOR = 0.35;
const PUSH_RETRY_MS = 220;

export interface AmbientEngineApi {
  setScene: (id: string) => void;
  setTheme: (id: string) => void;
  setVolume: (v: number) => void;
  setFX?: (k: string, v: number) => void;
  setMix?: (k: string, v: number) => void;
  setQuality?: (q: string) => void;
  setIntensity?: (v: number) => void;
  pause?: () => void;
  play?: () => void;
  mute?: () => void;
  unmute?: () => void;
  scenes: { id: string; name: string }[];
  themes?: { id: string; name: string }[] | string[];
}

function engineApi(win: Window | null): AmbientEngineApi | null {
  if (!win) return null;
  try {
    // Reading any property on a cross-origin Window throws SecurityError, so
    // establish same-origin first and stay silent when it is not.
    if (win.location.origin !== window.location.origin) return null;
    const w = win as unknown as { ConsciousAmbient?: AmbientEngineApi; Ambient?: AmbientEngineApi };
    return w.ConsciousAmbient ?? w.Ambient ?? null;
  } catch {
    // Cross-origin frame (e.g. served from a CDN): the postMessage path
    // handles that case instead.
    return null;
  }
}

/**
 * The engine only understands auto/light/dark. `auto` inside the iframe would
 * follow the OS, not the app, so resolve it here against the app's real mode.
 */
function resolveEngineTheme(themeId: string, mode: "light" | "dark"): "light" | "dark" {
  if (themeId === "light" || themeId === "dark") return themeId;
  return mode;
}

/**
 * Ambient intensity reads as "how present is the world". It never turns the
 * background off; it only thins the scrim that keeps app text legible.
 */
function scrimOpacity(intensity: number): number {
  const clamped = Math.max(0.3, Math.min(1.6, Number.isFinite(intensity) ? intensity : 1));
  return Math.max(0.18, Math.min(0.8, 0.62 - (clamped - 1) * 0.34));
}

export default function GlobalAmbientBackground() {
  const { settings, reportScenes, reportThemes, fullscreen, openFullscreen, closeFullscreen, setSceneId } = useAppAmbient();
  const { mode } = useTheme();
  const engineTheme = resolveEngineTheme(settings.themeId, mode);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fullRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ducking, setDucking] = useState(false);
  const [, setSessionOverride] = useState(ambientSession.get());

  useEffect(() => ambientSession.subscribe(() => setSessionOverride(ambientSession.get())), []);

  useEffect(() => {
    const handler = (e: Event) => setDucking(Boolean((e as CustomEvent).detail));
    window.addEventListener(AMBIENT_DUCK_EVENT, handler);
    return () => window.removeEventListener(AMBIENT_DUCK_EVENT, handler);
  }, []);

  const effectiveEnabled = ambientSession.effective(settings.enabled);

  // Frozen for the life of the mount. Changing `src` reloads the engine and
  // restarts its audio, so every later scene/theme change goes through the
  // API instead (see pushSettings).
  const [initialSrc] = useState(
    () =>
      `${ENGINE_SRC}&theme=${encodeURIComponent(resolveEngineTheme(settings.themeId, mode))}#${encodeURIComponent(settings.sceneId)}`,
  );

  useEffect(() => {
    const root = document.documentElement;
    if (effectiveEnabled) root.dataset.appAmbient = "on";
    else delete root.dataset.appAmbient;
    return () => {
      delete root.dataset.appAmbient;
    };
  }, [effectiveEnabled]);

  const pushSettings = useCallback(() => {
    const win = iframeRef.current?.contentWindow ?? null;
    if (!win) return false;
    const duck = ducking ? DUCK_FACTOR : 1;
    const payload = {
      scene: settings.sceneId,
      theme: resolveEngineTheme(settings.themeId, mode),
      volume: settings.muted ? 0 : settings.volume * duck,
      mute: settings.muted,
    };

    const api = engineApi(win);
    if (api) {
      try {
        api.setScene(payload.scene);
        api.setTheme(payload.theme);
        api.setVolume(payload.volume);
        if (payload.mute) api.mute?.();
        else api.unmute?.();
        return true;
      } catch {
        /* fall through to postMessage */
      }
    }

    // Cross-origin engine (CDN-hosted) or a frame that is still booting:
    // the engine's message listener owns scene/theme/volume/mute.
    try {
      win.postMessage({ type: "conscious-ambient", ...payload }, "*");
      return true;
    } catch {
      return false;
    }
  }, [ducking, mode, settings]);

  // Cross-origin engines can only speak postMessage; this is also the fastest
  // readiness signal for the same-origin case.
  useEffect(() => {
    if (!effectiveEnabled) return;
    const onMessage = (event: MessageEvent) => {
      if (event.source !== (iframeRef.current?.contentWindow ?? null)) return;
      const data = event.data as { type?: string; scenes?: { id: string; name: string }[] } | null;
      if (!data || data.type !== "conscious-ambient:ready") return;
      if (Array.isArray(data.scenes)) reportScenes(data.scenes);
      setFailed(false);
      setReady(true);
      pushSettings();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [effectiveEnabled, reportScenes, pushSettings]);

  // Engine readiness — the iframe may still be loading when we first look.
  useEffect(() => {
    if (!effectiveEnabled) {
      setReady(false);
      return;
    }
    let cancelled = false;
    let timer = 0;
    const probe = () => {
      if (cancelled) return;
      const api = engineApi(iframeRef.current?.contentWindow ?? null);
      if (api) {
        reportScenes(Array.isArray(api.scenes) ? api.scenes : []);
        reportThemes(Array.isArray(api.themes) ? api.themes : []);
        setFailed(false);
        setReady(true);
        return;
      }
      timer = window.setTimeout(probe, PUSH_RETRY_MS);
    };
    probe();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [effectiveEnabled, reportScenes, reportThemes]);

  // A frame that never reports in is usually blocked by deployment headers
  // (X-Frame-Options / frame-ancestors) or still travelling over the network.
  // Give it one more chance via the load event, then stop showing a broken
  // frame and fall back to the static backdrop below.
  useEffect(() => {
    if (ready || !effectiveEnabled) return;
    const timer = window.setTimeout(() => setFailed(true), 6000);
    return () => window.clearTimeout(timer);
  }, [ready, effectiveEnabled]);

  const retryIfLoaded = useCallback(() => {
    if (engineApi(iframeRef.current?.contentWindow ?? null)) {
      setFailed(false);
      setReady(true);
    }
  }, []);

  // Browsers hold the engine's AudioContext suspended until the page has a
  // user gesture. The iframe is pointer-events-none, so the gesture has to
  // happen here: nudge the engine once on the first click/keypress.
  useEffect(() => {
    if (!effectiveEnabled || settings.muted) return;
    const nudge = () => {
      engineApi(iframeRef.current?.contentWindow ?? null)?.unmute?.();
      window.removeEventListener("pointerdown", nudge);
      window.removeEventListener("keydown", nudge);
    };
    window.addEventListener("pointerdown", nudge);
    window.addEventListener("keydown", nudge);
    return () => {
      window.removeEventListener("pointerdown", nudge);
      window.removeEventListener("keydown", nudge);
    };
  }, [effectiveEnabled, settings.muted]);

  const closeAmbientFull = useCallback(() => {
    try {
      const w = fullRef.current?.contentWindow as unknown as { ConsciousAmbient?: { scene?: string } } | null;
      const sc = w?.ConsciousAmbient?.scene;
      if (sc) setSceneId(sc);
    } catch {
      /* ignore */
    }
    closeFullscreen();
  }, [closeFullscreen, setSceneId]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAmbientFull();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, closeAmbientFull]);

  // Double-clicking (mouse) or double-tapping (touch) anywhere non-interactive on
  // the app opens the ambient-only view.
  useEffect(() => {
    if (fullscreen) return;
    const interactiveSel =
      "button, a, input, select, textarea, label, [role='button'], [role='switch'], [contenteditable='true']";
    const isInteractive = (target: EventTarget | null) => {
      const el = target as Element | null;
      if (!el || typeof el.closest !== "function") return false;
      return el.closest(interactiveSel) !== null;
    };
    const onDbl = (event: MouseEvent) => {
      if (isInteractive(event.target)) return;
      openFullscreen();
    };
    let last = { t: 0, x: 0, y: 0 };
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      const now = performance.now();
      if (now - last.t < 330 && Math.hypot(event.clientX - last.x, event.clientY - last.y) < 28) {
        last = { t: 0, x: 0, y: 0 };
        if (!isInteractive(event.target)) openFullscreen();
      } else {
        last = { t: now, x: event.clientX, y: event.clientY };
      }
    };
    window.addEventListener("dblclick", onDbl, true);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("dblclick", onDbl, true);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [fullscreen, openFullscreen]);

  // Push settings into the engine, retrying until it accepts them. The engine
  // can still be mid-boot right after `ready` flips, and a dropped push would
  // otherwise leave the background on the wrong world or the wrong theme.
  useEffect(() => {
    if (!effectiveEnabled) return;
    let cancelled = false;
    let attempts = 0;
    const tick = () => {
      if (cancelled) return;
      if (pushSettings() || attempts++ > 20) return;
      window.setTimeout(tick, PUSH_RETRY_MS);
    };
    tick();
    return () => {
      cancelled = true;
    };
  }, [effectiveEnabled, ready, pushSettings]);

  const fullscreenView = fullscreen
    ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ambient view"
          className="fixed inset-0 z-[200] bg-black"
        >
          <iframe
            ref={fullRef}
            title="Ambient fullscreen"
            src={`/ambient-atmospheres.html?v=29&theme=${encodeURIComponent(engineTheme)}#${encodeURIComponent(settings.sceneId)}`}
            className="absolute inset-0 h-full w-full border-0"
            allow="autoplay; fullscreen"
          />
          <button
            type="button"
            onClick={closeAmbientFull}
            aria-label="Close ambient view"
            title="Close ambient view"
            className="fixed right-4 top-[calc(0.75rem+env(safe-area-inset-top,0px))] z-[220] grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/50 text-white shadow-lg backdrop-blur-md transition hover:bg-black/70"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>,
        document.body,
      )
    : null;

  if (!effectiveEnabled) return fullscreenView;

  return (
    <>
    <div
      aria-hidden="true"
      data-app-ambient-bg="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ isolation: "isolate" }}
    >
      {/* Shown only if the engine never reports in, so a blocked frame is
          invisible instead of painting a browser error page behind the app. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: failed || !ready ? 1 : 0,
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 50% -10%, hsl(var(--primary) / 0.16), transparent 62%)," +
            "radial-gradient(ellipse 70% 50% at 110% 100%, hsl(var(--secondary) / 0.12), transparent 60%)," +
            "radial-gradient(ellipse 60% 50% at -10% 80%, hsl(var(--brand-gold, var(--primary)) / 0.08), transparent 60%)",
        }}
      />
      <iframe
        ref={iframeRef}
        src={initialSrc}
        title="Ambient background"
        tabIndex={-1}
        aria-hidden="true"
        onLoad={retryIfLoaded}
        className="absolute inset-0 h-full w-full border-0 transition-opacity duration-[1200ms]"
        style={{ opacity: ready && !failed ? 1 : 0 }}
        allow="autoplay; fullscreen"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-background/10 dark:bg-black/20"
        style={{ opacity: scrimOpacity(settings.intensity) }}
      />
    </div>
    {fullscreenView}
    </>
  );
}
