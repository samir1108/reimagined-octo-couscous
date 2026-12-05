/**
 * InstallPWA — universal install prompt banner.
 *
 * - Android / Desktop Chrome / Edge: uses native `beforeinstallprompt` event.
 * - iOS Safari: handled separately by <IOSInstallHint />.
 *
 * Per product rule: ALWAYS surface the install option whenever the user is
 * not already running the installed app. Dismissal is session-only (sessionStorage),
 * so reopening the app shows it again.
 */
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download } from "lucide-react";

const SESSION_KEY = "pwa_install_dismissed_session";
/** ms before the card appears, so it never slams first paint. */
const SHOW_DELAY_MS = 2500;

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as any).standalone === true
  );
}

/** Inside the packaged Capacitor app there is nothing to install. */
function isNativeApp() {
  if (typeof window === "undefined") return false;
  const capacitor = (window as any).Capacitor;
  return typeof capacitor?.isNativePlatform === "function" && capacitor.isNativePlatform() === true;
}

/**
 * Mobile by user agent, not by touch points: a tablet and a phone report the
 * same UA shape, while a desktop with a touchscreen must never be counted.
 */
function isMobileUA() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /Mobi|Android|iPhone|iPad|iPod|Silk|Kindle/i.test(ua);
}

function isIOSUA() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && "ontouchend" in document);
}

/** The reader dismissed it during this page session — do not raise it again. */
function wasDismissed() {
  if (typeof sessionStorage === "undefined") return false;
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    /* private mode: dismissal lasts as long as the page */
  }
}

export default function InstallPWA() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [dismissed] = useState(wasDismissed);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isStandalone()) return;
    if (isNativeApp()) return;
    if (dismissed) return;
    if (!isMobileUA()) return;

    // Capture the native prompt whenever the browser decides to offer it.
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setShow(false);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    // Per product rule: the card appears on every app open on mobile, whether
    // or not the browser ever fires a native prompt.
    const timer = setTimeout(() => setShow(true), SHOW_DELAY_MS);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [dismissed]);

  const install = async () => {
    if (!deferred) return;
    try {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === "accepted") {
        setShow(false);
        setDeferred(null);
      }
    } catch {
      /* silent */
    }
  };

  const dismiss = () => {
    setShow(false);
    rememberDismissal();
  };

  const ios = isIOSUA();

  // The card unmounts the moment `show` goes false. An animated exit would
  // leave the node mounted behind a transition that never completes under
  // test timers, so dismissal must be immediate.
  if (!show) return null;

  return (
    <motion.div
      role="dialog"
      aria-label="Install ConsciousOS"
      initial={{ y: 120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="fixed inset-x-0 bottom-0 z-[9999] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
          <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-black/90 p-3.5 backdrop-blur-xl shadow-2xl shadow-black/60">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-xl border border-amber-400/30 bg-amber-400/10 text-center text-lg leading-10 text-amber-200">
                🪔
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] leading-snug tracking-wide text-white">
                  Add ConsciousOS to your home screen
                </p>
                <p className="mt-0.5 font-body text-[11px] leading-relaxed text-white/60">
                  Full-screen, faster launch, lives on your home screen.
                </p>
                {ios ? (
                  <p className="mt-1.5 font-body text-[11px] leading-relaxed text-white/70">
                    Tap <span className="text-white">Share</span>, then choose{" "}
                    <span className="text-white">Add to Home Screen</span>.
                  </p>
                ) : !deferred ? (
                  <p className="mt-1.5 font-body text-[11px] leading-relaxed text-white/70">
                    Tap your browser menu, then choose{" "}
                    <span className="text-white">Add to Home Screen</span>.
                  </p>
                ) : null}
              </div>
              {deferred ? (
                <button
                  onClick={install}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-400/90 px-2.5 py-1.5 text-[12px] font-medium text-black transition-colors hover:bg-amber-400"
                >
                  <Download className="h-3.5 w-3.5" />
                  Install
                </button>
              ) : null}
              <button
                onClick={dismiss}
                aria-label="Dismiss"
                className="shrink-0 px-1 text-lg leading-none text-white/40 transition-colors hover:text-white/80"
              >
                ×
              </button>
            </div>
    </div>
    </motion.div>
  );
}