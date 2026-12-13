/**
 * ga.ts — Google Analytics, landing-only and env-gated.
 *
 * Deliberately minimal: this app handles health-adjacent data, so GA loads
 * only when VITE_GA_MEASUREMENT_ID is explicitly configured, and page views
 * are reported only for the public landing route ("/"). In-app behaviour
 * goes to the first-party analytics_events table instead — see supabaseSink.
 */

const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

let loaded = false;

interface GtagWindow extends Window {
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
}

export function initGa(): boolean {
  if (!MEASUREMENT_ID || loaded || typeof window === "undefined") return false;
  const w = window as GtagWindow;
  w.dataLayer = w.dataLayer ?? [];
  w.gtag = w.gtag ?? ((...args: unknown[]) => {
    (w.dataLayer as unknown[]).push(args);
  });
  w.gtag("js", new Date());
  w.gtag("config", MEASUREMENT_ID, { send_page_view: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
  document.head.appendChild(script);
  loaded = true;
  return true;
}

/** Landing page views only — the one public surface GA is for. */
export function gaPageView(path: string): void {
  if (!loaded || path !== "/") return;
  (window as GtagWindow).gtag?.("event", "page_view", { page_path: path });
}
