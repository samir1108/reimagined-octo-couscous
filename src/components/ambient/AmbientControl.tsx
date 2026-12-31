import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Moon, Shuffle, Sun, Volume2, VolumeX, Waves, X } from "lucide-react";
import { useAppAmbient, themeIdForMode } from "@/contexts/AppAmbientContext";
import { useTheme } from "@/contexts/ThemeContext";

interface SizeProps {
  size?: "sm" | "md";
}

/** One-tap dark/light toggle for the app top bar. */
export function AppearanceToggle({ size = "sm" }: SizeProps) {
  const { mode, setMode } = useTheme();
  const { setThemeId } = useAppAmbient();
  const next = mode === "dark" ? "light" : "dark";
  const dim = size === "md" ? "h-10 w-10" : "h-9 w-9";
  return (
    <button
      type="button"
      onClick={() => {
        setMode(next);
        setThemeId(themeIdForMode(next));
      }}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`flex ${dim} items-center justify-center rounded-lg glass-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60`}
    >
      {mode === "dark" ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
    </button>
  );
}

/**
 * AmbientControl — top-bar button that opens the ambient background panel:
 * on/off, scene change (prev / select / next / random), sound + volume, and
 * quick appearance switch. One icon instead of many.
 */
export default function AmbientControl({ size = "sm" }: SizeProps) {
  const { settings, scenes, setSceneId, nextScene, prevScene, randomScene, toggleEnabled, toggleMuted, setVolume, setThemeId } =
    useAppAmbient();
  const { mode, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const fullRef = useRef<HTMLIFrameElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dim = size === "md" ? "h-10 w-10" : "h-9 w-9";

  const closeFull = () => {
    try {
      const win = fullRef.current?.contentWindow as unknown as { ConsciousAmbient?: { scene?: string } } | null;
      const sc = win?.ConsciousAmbient?.scene;
      if (sc) setSceneId(sc);
    } catch {
      /* ignore cross-origin */
    }
    setFull(false);
  };

  useEffect(() => {
    if (!full) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFull();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => { setOpen(false); setFull(true); }}
        aria-label="Open ambient view"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Ambient background"
        className={`flex ${dim} items-center justify-center rounded-lg glass-1 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
          settings.enabled ? "text-primary" : "text-muted-foreground"
        }`}
      >
        <Waves className="h-4 w-4" aria-hidden />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Ambient background controls"
          className="absolute right-0 top-[calc(100%+8px)] z-[70] w-[min(19rem,calc(100vw-2rem))] rounded-2xl border border-border/50 bg-card/95 p-3 text-left shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-foreground">Ambient background</p>
            <button
              type="button"
              role="switch"
              aria-checked={settings.enabled}
              onClick={toggleEnabled}
              className={`rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] transition ${
                settings.enabled
                  ? "border-primary/60 bg-primary/15 text-primary"
                  : "border-border/50 text-muted-foreground"
              }`}
            >
              {settings.enabled ? "On" : "Off"}
            </button>
          </div>

          {/* Scene */}
          <div className="mt-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Scene</p>
            <div className="mt-1.5 flex items-center gap-1">
              <button
                type="button"
                onClick={prevScene}
                aria-label="Previous ambient scene"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border/50 text-muted-foreground hover:text-foreground"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <select
                value={settings.sceneId}
                onChange={(e) => setSceneId(e.target.value)}
                aria-label="Ambient scene"
                className="h-8 min-w-0 flex-1 rounded-lg border border-border/60 bg-background/70 px-2 text-xs text-foreground outline-none focus:border-primary/50"
              >
                {scenes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={nextScene}
                aria-label="Next ambient scene"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border/50 text-muted-foreground hover:text-foreground"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={randomScene}
                aria-label="Random ambient scene"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border/50 text-muted-foreground hover:text-foreground"
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Sound */}
          <div className="mt-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Sound</p>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMuted}
                aria-label={settings.muted ? "Turn ambient sound on" : "Mute ambient sound"}
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition ${
                  settings.muted
                    ? "border-border/50 text-muted-foreground hover:text-foreground"
                    : "border-primary/60 text-primary"
                }`}
              >
                {settings.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.volume * 100)}
                onChange={(e) => setVolume(Number(e.target.value) / 100)}
                aria-label="Ambient volume"
                className="h-1.5 min-w-0 flex-1 accent-primary"
              />
              <span className="w-8 shrink-0 text-right text-[10px] tabular-nums text-muted-foreground">
                {Math.round(settings.volume * 100)}
              </span>
            </div>
          </div>

          {/* Appearance */}
          <div className="mt-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Appearance</p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {(
                [
                  ["light", "Light", Sun],
                  ["dark", "Dark", Moon],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setMode(value);
                    setThemeId(themeIdForMode(value));
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] transition ${
                    mode === value
                      ? "border-primary/60 bg-primary/15 text-foreground"
                      : "border-border/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/40 pt-3">
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              Tap anywhere once to allow sound. Saved on this device.
            </p>
            <a
              href="/app/settings"
              className="shrink-0 text-[10px] font-medium uppercase tracking-[0.14em] text-primary hover:text-primary/80"
            >
              All options
            </a>
          </div>
        </div>
      )}
      {full &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Ambient view"
            className="fixed inset-0 z-[200] bg-black"
          >
            <iframe
              ref={fullRef}
              title="Ambient fullscreen"
              src={`/ambient-atmospheres.html?v=29&theme=${encodeURIComponent(mode)}#${encodeURIComponent(settings.sceneId)}`}
              className="absolute inset-0 h-full w-full border-0"
              allow="autoplay; fullscreen"
            />
            <button
              type="button"
              onClick={closeFull}
              aria-label="Close ambient view"
              title="Close ambient view"
              className="fixed right-4 top-[calc(0.75rem+env(safe-area-inset-top,0px))] z-[220] grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/50 text-white shadow-lg backdrop-blur-md transition hover:bg-black/70"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}
