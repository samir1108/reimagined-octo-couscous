/**
 * AppAmbientContext — app-wide ambient background state.
 *
 * The ambient engine (public/ambient-atmospheres.html) renders the
 * Conscious-OS ambient worlds behind every app screen. State lives here and
 * is persisted to localStorage so the same world shows on every screen.
 */

import { createContext, useContext, useEffect, useMemo, useState, useCallback, type ReactNode } from "react";

export const APP_AMBIENT_STORAGE_KEY = "app-ambient-v2";
/** `v` busts stale HTTP caches when the 51-world engine changes. */
export const ENGINE_SRC = "/ambient-atmospheres.html?ui=0&embed=1&autostart=1&v=29";

export type AmbientTheme = "auto" | "light" | "dark";

export interface AppAmbientSettings {
  enabled: boolean;
  sceneId: string;
  themeId: AmbientTheme;
  volume: number;
  muted: boolean;
  /** How present the world is (0.3–1.6). Thins the legibility scrim. */
  intensity: number;
}

export const AMBIENT_SCENES = [
  "aurora", "rain", "ocean", "forest", "cosmos", "embers", "nebula", "zen", "snow", "mist",
  "mesh", "storm", "dunes", "abyss", "sakura", "lanterns", "falls", "lava", "synth", "meadow",
  "pool", "alien", "wormhole", "pulsar", "blackhole", "glowtide", "koi", "bamboo", "city", "cave",
  "train", "balloons", "vinyl", "meteors", "garden", "coral", "chimes", "sunflowers", "fireworks", "globe",
  "cloudsea", "mushrooms", "kites", "lighthouse", "canyon", "auroralake", "onsen", "harbor", "windmills",
  "puddle", "teahouse",
  "prism", "comet", "tidepool", "emberfield", "starfall",
  "crystal", "dusk", "voidpulse", "rainbow", "moonlake",
  "gardenlight", "neoncity", "deepreef", "sandstorm", "borealis",
  "frost", "emberfall", "stardust", "twilight", "emberlake",
  "vaikunth", "vrindavan", "kailash", "shivacosmic", "brahmacreation",
  "vishnu", "ramayodhya", "hanuman", "saraswati", "lakshmi", "ganesha", "devi", "muladhara", "svadhisthana", "manipura",
  "anahata", "vishuddha", "ajna", "sahasrara", "kundalini", "sriyantra", "mandala", "tantratemple", "fiveelements", "blackhole", "whitehole", "nebuladream", "milkywayocean", "saturn", "supernova", "planetary", "cosmicvoid", "wormhole", "ancientuniverse", "celestialobs", "infiniteuniverse",
  "fractalforest", "liquiduniverse", "rainbowdimension", "kaleidoscope", "crystaldreams",
  "neonjungle", "fractaltemple", "floatingislands", "dreamarchitecture", "colorocean",
  "infiniteflower", "dimensionshift", "nalanda", "takshashila", "gurukulforest",
] as const;

export const AMBIENT_THEMES: { id: AmbientTheme; name: string }[] = [
  { id: "auto", name: "Auto" },
  { id: "dark", name: "Dark" },
  { id: "light", name: "Light" },
];

export function themeIdForMode(mode: "light" | "dark"): AmbientTheme {
  return mode;
}

function sceneForNow(): string {
  const hour = new Date().getHours();
  const slot = Math.floor(hour / 6); // 0 night, 1 morning, 2 afternoon, 3 evening
  const picks = [
    ["vaikunthrealm", "cosmicvoid", "nebuladream", "arcticaurora", "wormholetunnel"],
    ["monsoonwindow", "himalayansunrise", "vipassanaforest", "lotuslake", "japanesezengarden"],
    ["lotuslake", "cherryblossomvalley", "skylanternfestival", "waterfallsanctuary", "monsoonfields"],
    ["chaiunarainybalcony", "terracesummernight", "cyberpunkcity", "moonlitocean", "gratitudegarden"],
  ];
  const options = picks[slot] ?? picks[0];
  return options[Math.floor((Date.now() / 1000 / 60 / 3) % options.length)];
}

function loadSettings(): AppAmbientSettings {
  try {
    const raw = localStorage.getItem(APP_AMBIENT_STORAGE_KEY);
    if (!raw) return defaultSettings();
    const parsed = JSON.parse(raw) as Partial<AppAmbientSettings>;
    return { ...defaultSettings(), ...parsed };
  } catch {
    return defaultSettings();
  }
}

function defaultSettings(): AppAmbientSettings {
  return {
    enabled: true,
    sceneId: sceneForNow(),
    themeId: "auto",
    volume: 0.62,
    muted: false,
    intensity: 1,
  };
}

interface AppAmbientContextValue {
  settings: AppAmbientSettings;
  setSettings: (next: Partial<AppAmbientSettings>) => void;
  update: (patch: Partial<AppAmbientSettings>) => void;
  toggleEnabled: () => void;
  setSceneId: (id: string) => void;
  nextScene: () => void;
  prevScene: () => void;
  randomScene: () => void;
  setThemeId: (id: AmbientTheme) => void;
  setVolume: (v: number) => void;
  toggleMuted: () => void;
  setMuted: (m: boolean) => void;
  setIntensity: (v: number) => void;
  reset: () => void;
  scenes: { id: string; name: string }[];
  themes: { id: string; name: string }[];
  reportScenes: (scenes: { id: string; name: string }[]) => void;
  reportThemes: (themes: { id: string; name: string }[]) => void;
  fullscreen: boolean;
  openFullscreen: () => void;
  closeFullscreen: () => void;
}

const AppAmbientContext = createContext<AppAmbientContextValue | null>(null);

export function AppAmbientProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState<AppAmbientSettings>(() => loadSettings());
  const [scenes, setScenes] = useState<{ id: string; name: string }[]>([]);
  const [themes, setThemes] = useState<{ id: string; name: string }[]>([]);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(APP_AMBIENT_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* storage full */
    }
  }, [settings]);

  const update = useCallback((patch: Partial<AppAmbientSettings>) => {
    setSettingsState((prev) => ({ ...prev, ...patch }));
  }, []);

  const setSettings = useCallback((next: Partial<AppAmbientSettings>) => update(next), [update]);
  const toggleEnabled = useCallback(() => setSettingsState((p) => ({ ...p, enabled: !p.enabled })), []);
  const setSceneId = useCallback((id: string) => setSettingsState((p) => ({ ...p, sceneId: id })), []);
  // The engine reports its real scene list once it boots; prefer that so the
  // arrows and the shuffle never walk off the end of a stale local list.
  const sceneIds = useMemo(
    () => (scenes.length > 0 ? scenes.map((s) => s.id) : [...AMBIENT_SCENES]),
    [scenes],
  );
  const nextScene = useCallback(() => {
    setSettingsState((p) => {
      const i = sceneIds.indexOf(p.sceneId);
      const next = sceneIds[(i + 1) % sceneIds.length] ?? sceneIds[0];
      return { ...p, sceneId: next };
    });
  }, [sceneIds]);
  const prevScene = useCallback(() => {
    setSettingsState((p) => {
      const i = sceneIds.indexOf(p.sceneId);
      const next = sceneIds[(i - 1 + sceneIds.length) % sceneIds.length] ?? sceneIds[0];
      return { ...p, sceneId: next };
    });
  }, [sceneIds]);
  const randomScene = useCallback(() => {
    setSettingsState((p) => {
      let next = p.sceneId;
      while (next === p.sceneId) next = sceneIds[Math.floor(Math.random() * sceneIds.length)];
      return { ...p, sceneId: next };
    });
  }, [sceneIds]);
  const setThemeId = useCallback((id: AmbientTheme) => setSettingsState((p) => ({ ...p, themeId: id })), []);
  const setVolume = useCallback((v: number) => setSettingsState((p) => ({ ...p, volume: Math.max(0, Math.min(1, v)) })), []);
  const toggleMuted = useCallback(() => setSettingsState((p) => ({ ...p, muted: !p.muted })), []);
  const setMuted = useCallback((m: boolean) => setSettingsState((p) => ({ ...p, muted: m })), []);
  const setIntensity = useCallback(
    (v: number) => setSettingsState((p) => ({ ...p, intensity: Math.max(0.3, Math.min(1.6, v)) })),
    [],
  );
  const reset = useCallback(() => setSettingsState({ ...defaultSettings(), enabled: true }), []);
  const reportScenes = useCallback((next: { id: string; name: string }[]) => setScenes(next), []);
  const reportThemes = useCallback((next: { id: string; name: string }[]) => setThemes(next), []);
  const openFullscreen = useCallback(() => setFullscreen(true), []);
  const closeFullscreen = useCallback(() => setFullscreen(false), []);

  const value = useMemo<AppAmbientContextValue>(
    () => ({
      settings, setSettings, update, toggleEnabled, setSceneId, nextScene, prevScene, randomScene,
      setThemeId, setVolume, toggleMuted, setMuted, setIntensity, reset, scenes, themes, reportScenes, reportThemes,
      fullscreen, openFullscreen, closeFullscreen,
    }),
    [
      settings, setSettings, update, toggleEnabled, setSceneId, nextScene, prevScene, randomScene,
      setThemeId, setVolume, toggleMuted, setMuted, setIntensity, reset, scenes, themes, reportScenes, reportThemes,
      fullscreen, openFullscreen, closeFullscreen,
    ],
  );

  return <AppAmbientContext.Provider value={value}>{children}</AppAmbientContext.Provider>;
}

export function useAppAmbient() {
  const ctx = useContext(AppAmbientContext);
  if (!ctx) throw new Error("useAppAmbient must be used inside AppAmbientProvider");
  return ctx;
}
