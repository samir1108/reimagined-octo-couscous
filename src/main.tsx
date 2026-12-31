import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import { ThemeProvider } from "@/contexts/ThemeContext";
import "./index.css";
import { installGlobalCreditGuard } from "@/lib/installGlobalCreditGuard";
import { installTelemetrySink } from "@/lib/session-shell/widgets/telemetryClient";
import { initObservability, type ObservabilitySink } from "@/lib/observability";
import { installSupabaseAnalyticsSink, supabaseAnalyticsSink } from "@/lib/analytics/supabaseSink";
import { initGa } from "@/lib/analytics/ga";
import { installCanvasGradientGuard } from "@/lib/installCanvasGradientGuard";

installCanvasGradientGuard();

// Install once, before any edge function call can be made.
installGlobalCreditGuard();
installTelemetrySink();

// First-party analytics sink (Supabase analytics_events) + optional Sentry
// fan-out when a DSN is configured. Both are best-effort by contract.
const extraSinks: ObservabilitySink[] = [];
initObservability({
  release: import.meta.env.VITE_APP_VERSION as string | undefined,
  sink: {
    capture(event) {
      supabaseAnalyticsSink.capture(event);
      for (const sink of extraSinks) {
        try {
          sink.capture(event);
        } catch {
          /* a broken sink must never break the app */
        }
      }
    },
  },
});
installSupabaseAnalyticsSink();
initGa();

const sentryDsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
if (sentryDsn) {
  void import("@sentry/react")
    .then((Sentry) => {
      Sentry.init({
        dsn: sentryDsn,
        environment: import.meta.env.MODE,
        release: import.meta.env.VITE_APP_VERSION as string | undefined,
        tracesSampleRate: 0,
      });
      extraSinks.push({
        capture(event) {
          if (event.type === "error") {
            Sentry.captureException(new Error(event.message ?? event.name), { extra: event.props ?? {} });
          } else if (event.type === "event") {
            Sentry.addBreadcrumb({ category: "product", message: event.name, level: "info", data: event.props ?? {} });
          } else if (event.level === "error" || event.level === "warn") {
            Sentry.captureMessage(event.message ?? event.name, event.level === "warn" ? "warning" : "error");
          }
        },
      });
    })
    .catch(() => {
      /* analytics must never break boot */
    });
}

// A production service worker caches assets cache-first. If one was ever
// registered on this origin, it can keep serving an old bundle in development
// — the editor shows the new code while the screen shows the old one. Purge
// every worker and cache before the first paint in dev so that cannot happen.
if (import.meta.env.DEV && typeof navigator !== "undefined" && "serviceWorker" in navigator) {
  void navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
    .then(() => ("caches" in window ? caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key)))) : null))
    .catch(() => undefined);
}

// Dev-only freshness probe. If the console shows anything other than the live
// catalog size, the browser is still running a stale bundle.
if (import.meta.env.DEV) {
  console.info("[satyug] build", __BUILD_ID__);
  void import("@/lib/session-shell/planVersion").then((m) =>
    console.info("[satyug] widget catalog", m.WIDGET_CATALOG_VERSION),
  );
}

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </HelmetProvider>
);

// Hand off from the static boot splash (index.html) to the real app once the
// first React paint has landed. Two frames: one for the commit, one for paint.
const dismissBootSplash = () => {
  const boot = (window as Window & { __dismissBootSplash?: () => void }).__dismissBootSplash;
  if (boot) {
    boot();
    return;
  }
  document.getElementById("boot-splash")?.remove();
};

requestAnimationFrame(() => requestAnimationFrame(dismissBootSplash));

// Kick off Deepgram TTS prewarm for all 8 sensorial practices.
// Idempotent + cached in IndexedDB, so this runs at most once per device.
//
// Loaded dynamically AND deferred to idle: the prewarm module reaches the
// full sensorial manifest set (~200 kB of data plus still imagery), and
// pulling that into the first-paint path costs real bytes for work the
// user may never trigger.
const schedulePrewarm = () => {
  void import("@/lib/ttsPrewarm").then((m) => m.startBackgroundPrewarm());
};

if (typeof window !== "undefined" && "requestIdleCallback" in window) {
  (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(
    schedulePrewarm,
    { timeout: 8000 }
  );
} else {
  setTimeout(schedulePrewarm, 4000);
}

// Offline app shell. Production only so Vite HMR is never shadowed locally.
if (import.meta.env.PROD) {
  void import("@/hooks/useServiceWorker")
    .then(({ registerServiceWorker }) => registerServiceWorker())
    .catch(() => undefined);
}

