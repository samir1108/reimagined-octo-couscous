/**
 * WalkWidget — a GPS walking practice (new engine).
 *
 * The screen dims to the minimum: a live distance/time readout, one cue at
 * the start, and an End button the reader presses when the walk feels done.
 * Geolocation is watched with coarse accuracy, best-effort — if permission
 * is denied, the walk still works as a timed practice and says so honestly.
 * Payload: distance meters (0 when unavailable), seconds, samples.
 */
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Flag, Navigation, Loader2 } from "lucide-react";

interface Props {
  prompt?: string;
  /** Minimum minutes before the End affordance unlocks (still visible earlier). */
  minMinutes?: number;
  onComplete: (payload: Record<string, unknown>) => void;
}

export function WalkWidget({ prompt, minMinutes = 5, onComplete }: Props) {
  const [watching, setWatching] = useState(false);
  const [denied, setDenied] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [meters, setMeters] = useState(0);
  const [samples, setSamples] = useState(0);
  const watchIdRef = useRef<number | null>(null);
  const lastFixRef = useRef<{ lat: number; lon: number; t: number } | null>(null);
  const startedRef = useRef<number | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (startedRef.current !== null) setSeconds(Math.round((Date.now() - startedRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(
    () => () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    },
    [],
  );

  function start() {
    startedRef.current = Date.now();
    setWatching(true);
    if (!("geolocation" in navigator)) {
      setDenied(true);
      return;
    }
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setDenied(false);
        setSamples((n) => n + 1);
        const fix = { lat: pos.coords.latitude, lon: pos.coords.longitude, t: pos.timestamp };
        const last = lastFixRef.current;
        if (last) {
          const dLat = ((fix.lat - last.lat) * Math.PI) / 180;
          const dLon = ((fix.lon - last.lon) * Math.PI) / 180;
          const lat = (last.lat * Math.PI) / 180;
          const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(lat) * Math.cos((fix.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          const seg = 6371000 * c; // haversine meters
          if (seg < 200) setMeters((m) => m + seg); // discard GPS jumps
        }
        lastFixRef.current = fix;
      },
      () => setDenied(true),
      { enableHighAccuracy: false, maximumAge: 5000, timeout: 15000 },
    );
  }

  function end() {
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    onComplete({
      meters: Math.round(meters),
      seconds,
      samples,
      gps: samples > 0,
      durationSec: seconds,
    });
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const minDone = seconds >= minMinutes * 60;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {prompt && seconds === 0 && !watching && (
        <p className="max-w-xs px-2 text-center font-body text-sm leading-relaxed text-muted-foreground">{prompt}</p>
      )}

      <div className="flex flex-col items-center gap-1">
        <span className="font-display text-5xl tabular-nums text-foreground">
          {mm}:{ss}
        </span>
        <span className="font-body text-xs text-muted-foreground">
          {watching && !denied
            ? `${(meters / 1000).toFixed(2)} km walked`
            : watching
              ? "walking — GPS unavailable, time still counts"
              : "a walk, with the phone in the pocket"}
        </span>
      </div>

      {!watching ? (
        <motion.button
          type="button"
          onClick={start}
          whileTap={{ scale: 0.96 }}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-display font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Navigation className="h-4 w-4" /> Begin the walk
        </motion.button>
      ) : (
        <motion.div
          animate={{ opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-4"
        >
          <p className="max-w-xs px-4 text-center font-body text-xs text-muted-foreground">
            {minDone
              ? "The walk can end whenever it feels complete."
              : "Let the legs set the pace — the point is movement, not distance."}
          </p>
          <button
            type="button"
            onClick={end}
            disabled={seconds < 30}
            className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-5 py-2.5 text-xs font-display text-primary transition-colors hover:bg-primary/20 disabled:opacity-40"
          >
            <Flag className="h-4 w-4" /> End the walk
          </button>
          {denied && (
            <p className="inline-flex items-center gap-1.5 text-[0.68rem] text-muted-foreground/70 font-body">
              <Loader2 className="h-3 w-3" /> GPS off — the timer is the honest record.
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
}
