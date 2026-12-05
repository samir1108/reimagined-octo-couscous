import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import AmbientAtmospheres, { resolveEngineScene } from "@/components/session-shell/AmbientAtmospheres";
import { getCurrentTimeSlot } from "@/lib/timeSlots";

/**
 * GlobalAmbientLayer — mounts the procedural 11-world atmosphere engine as the
 * living backdrop of the whole app.
 *
 * The engine is a self-contained same-origin frame (no bundle cost). It is
 * muted by default — the session shell owns audio — so this is a visual
 * atmosphere only, unless a caller unmutes it.
 *
 * The scene follows the time of day, so the world shifts with the user.
 *
 * It auto-suppresses on auth / landing / admin surfaces where a clean or
 * brand-critical background matters.
 */

// Route prefixes that stay clean.
const SUPPRESS_PREFIXES = ["/auth", "/hope-preview", "/enterprise", "/admin"];
const SUPPRESS_EXACT = ["/"];

/** Atmosphere by time of day. */
const SLOT_SCENE: Record<string, string> = {
  morning: "aurora",
  midday: "forest",
  evening: "embers",
  night: "nebula",
};

function currentTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export default function GlobalAmbientLayer() {
  const { pathname } = useLocation();
  const [theme, setTheme] = useState<"light" | "dark">(currentTheme);
  const [slot, setSlot] = useState(() => getCurrentTimeSlot());

  // Follow the app's theme so the atmosphere matches.
  useEffect(() => {
    const el = document.documentElement;
    const obs = new MutationObserver(() => setTheme(currentTheme()));
    obs.observe(el, { attributes: true, attributeFilter: ["data-theme", "class"] });
    setTheme(currentTheme());
    return () => obs.disconnect();
  }, []);

  // Re-evaluate the time-of-day scene as the day turns.
  useEffect(() => {
    const id = setInterval(() => setSlot(getCurrentTimeSlot()), 60_000);
    return () => clearInterval(id);
  }, []);

  const scene = useMemo(() => resolveEngineScene(SLOT_SCENE[slot] ?? "zen"), [slot]);

  if (SUPPRESS_EXACT.includes(pathname)) return null;
  if (SUPPRESS_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <AmbientAtmospheres
        sceneId={scene}
        theme={theme}
        volume={0.35}
        muted
        active
        className="opacity-70 mix-blend-screen"
      />
    </div>
  );
}

export { resolveEngineScene };