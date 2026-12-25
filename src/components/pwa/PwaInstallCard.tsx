import { useEffect, useState } from "react";
import { Download, Share, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "cos:pwa-install-dismissed-at";
const DISMISS_DAYS = 7;
const SEVEN_DAYS_MS = DISMISS_DAYS * 24 * 60 * 60 * 1000;

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.("(display-mode: standalone)").matches === true ||
    window.matchMedia?.("(display-mode: fullscreen)").matches === true ||
    nav.standalone === true
  );
}

function isIos(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const iOS = /iphone|ipad|ipod/i.test(ua);
  const iPadOs = navigator.platform === "MacIntel" && (navigator as Navigator & { maxTouchPoints?: number }).maxTouchPoints! > 1;
  return iOS || iPadOs;
}

function wasRecentlyDismissed(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const at = Number(raw);
    if (!Number.isFinite(at)) return false;
    return Date.now() - at < SEVEN_DAYS_MS;
  } catch {
    return false;
  }
}

/**
 * PWA install card — shown on Home only when the app is not installed as a
 * standalone app. Uses the browser's install prompt when available (Android /
 * desktop Chrome, Edge); on iOS it shows the Share → Add to Home Screen steps.
 * Dismissing hides it for 7 days.
 */
export default function PwaInstallCard() {
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (isStandalone()) {
      setInstalled(true);
      return;
    }
    setDismissed(wasRecentlyDismissed());

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || dismissed) return null;

  async function install() {
    if (!deferred) {
      setShowHelp(true);
      return;
    }
    setInstalling(true);
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      } else {
        // Browser dismissed the prompt — remember it so we don't nag.
        dismiss();
      }
      setDeferred(null);
    } catch {
      setShowHelp(true);
    } finally {
      setInstalling(false);
    }
  }

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* storage unavailable */
    }
    setDismissed(true);
  }

  const ios = isIos();

  return (
    <section
      className="w-full rounded-2xl border border-primary/30 bg-[linear-gradient(160deg,hsl(var(--primary)/0.10),transparent)] p-4 text-left"
      aria-label="Install ConsciousOS app"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Smartphone className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-display uppercase tracking-[0.22em] text-primary">Install app</p>
          <h2 className="mt-0.5 font-serif text-lg leading-snug">Keep ConsciousOS on your home screen</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Full screen, faster launch, and sessions that stay ready offline.
          </p>

          {showHelp && (
            <div className="mt-2 rounded-xl border border-border/50 bg-background/50 p-3 text-xs leading-relaxed text-foreground/85">
              {ios ? (
                <p>
                  <Share className="mr-1 inline h-3.5 w-3.5 text-primary" />
                  Tap the <strong>Share</strong> button in your browser, then choose{" "}
                  <strong>Add to Home Screen</strong>.
                </p>
              ) : (
                <p>
                  Open your browser menu (⋮) and choose <strong>Install app</strong> or{" "}
                  <strong>Add to Home screen</strong>.
                </p>
              )}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void install()}
              disabled={installing}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/60 bg-primary/20 px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-primary/30 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <Download className="h-3.5 w-3.5" />
              {installing ? "Opening…" : deferred ? "Install app" : "How to install"}
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-full px-3 py-2 text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
