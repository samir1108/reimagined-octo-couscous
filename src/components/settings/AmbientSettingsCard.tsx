import { motion } from "framer-motion";
import { Waves, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useAppAmbient, AMBIENT_THEMES } from "@/contexts/AppAmbientContext";
import { Button } from "@/design-system";

export default function AmbientSettingsCard() {
  const {
    settings, scenes, toggleEnabled, setSceneId, setThemeId, setVolume, toggleMuted, setIntensity, reset,
  } = useAppAmbient();

  const sceneOptions = (scenes.length > 0 ? scenes : []).map((s) => ({ id: s.id, name: s.name || s.id }));
  const sceneValue = sceneOptions.some((s) => s.id === settings.sceneId) ? settings.sceneId : (sceneOptions[0]?.id ?? settings.sceneId);

  return (
    <motion.div
      className="glass-card rounded-2xl p-6 space-y-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
            <Waves className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-foreground text-sm">Ambient background</h3>
            <p className="text-xs text-muted-foreground font-body">Living world behind every screen</p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.enabled}
          onClick={toggleEnabled}
          className={`rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] transition ${
            settings.enabled
              ? "border-primary/60 bg-primary/15 text-primary"
              : "border-border/50 text-muted-foreground"
          }`}
        >
          {settings.enabled ? "On" : "Off"}
        </button>
      </div>

      {settings.enabled && (
        <>
          <div>
            <label className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground" htmlFor="ambient-scene">
              Scene
            </label>
            <select
              id="ambient-scene"
              value={sceneValue}
              onChange={(e) => setSceneId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border/60 bg-background/70 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
            >
              {sceneOptions.length === 0 ? <option value={settings.sceneId}>{settings.sceneId}</option> : null}
              {sceneOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Mood / theme</p>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
              {AMBIENT_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  aria-pressed={settings.themeId === t.id}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] transition ${
                    settings.themeId === t.id
                      ? "border-primary/60 bg-primary/15 text-foreground"
                      : "border-border/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Sound</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMuted}
                aria-label={settings.muted ? "Turn ambient sound on" : "Mute ambient sound"}
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition ${
                  settings.muted ? "border-border/50 text-muted-foreground" : "border-primary/60 text-primary"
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
            <div>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Intensity</span>
                <span className="tabular-nums">{settings.intensity.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={30}
                max={160}
                value={Math.round(settings.intensity * 100)}
                onChange={(e) => setIntensity(Number(e.target.value) / 100)}
                className="mt-1 h-1.5 w-full accent-primary"
                aria-label="Ambient intensity"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border/40 pt-3">
            <Button variant="outline" size="sm" className="rounded-xl" onClick={() => reset()}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Reset
            </Button>
          </div>
        </>
      )}
    </motion.div>
  );
}
