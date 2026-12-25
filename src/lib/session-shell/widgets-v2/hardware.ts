/**
 * Hardware capability adapter.
 *
 * Widgets declare `requires` in the catalog. This module answers three
 * questions honestly: is the capability available, can the user grant it, and
 * what does the widget do when the answer is no. Nothing here throws — the
 * fallback path is a normal, readable UI state, not an error.
 */

export type HardwareNeed = "camera" | "mic" | "gps" | "wearable" | "network";

export interface CapabilityState {
  need: HardwareNeed;
  available: boolean;
  /** Short, kind-first line the widget shows when the capability is missing. */
  fallback: string;
}

const FALLBACK_LINES: Record<HardwareNeed, string> = {
  mic: "Microphone is not available here. Write it instead — the practice holds without it.",
  camera: "Camera is not available here. Describe it in words.",
  gps: "Location is not available here. The practice works by walking slowly, indoors if you need to.",
  wearable: "The strap is not connected here. Read the body by hand.",
  network: "The network is not available here. Keep the sitting for yourself.",
};

export function networkAvailable(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine !== false;
}

export function micAvailable(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

export function cameraAvailable(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

export function gpsAvailable(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.geolocation);
}

export function wearableAvailable(): boolean {
  // A wearable is never reliably present in the browser; the honest answer is
  // "not connected" unless a future bridge exposes the session.
  return false;
}

export function capabilityState(need: HardwareNeed): CapabilityState {
  switch (need) {
    case "mic":
      return { need, available: micAvailable(), fallback: FALLBACK_LINES.mic };
    case "camera":
      return { need, available: cameraAvailable(), fallback: FALLBACK_LINES.camera };
    case "gps":
      return { need, available: gpsAvailable(), fallback: FALLBACK_LINES.gps };
    case "wearable":
      return { need, available: wearableAvailable(), fallback: FALLBACK_LINES.wearable };
    case "network":
      return { need, available: networkAvailable(), fallback: FALLBACK_LINES.network };
  }
}

export function capabilitiesFor(needs?: HardwareNeed[]): CapabilityState[] {
  if (!needs) return [];
  return needs.map((need) => capabilityState(need));
}

export interface GpsPosition {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  stamp: number;
}

/** Resolve the current position or null. Never rejects. */
export function readPosition(timeoutMs = 5000): Promise<GpsPosition | null> {
  return new Promise((resolve) => {
    if (!gpsAvailable()) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          stamp: position.timestamp,
        }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 60000 },
    );
  });
}

/** Rough resting-pulse estimate from mic amplitude. Never throws. */
export async function estimatePulseFromMic(seconds = 8): Promise<number | null> {
  if (!micAvailable()) return null;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const AudioContextCtor =
      typeof window !== "undefined" ? window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext : undefined;
    if (!AudioContextCtor) {
      stream.getTracks().forEach((track) => track.stop());
      return null;
    }
    const ctx = new AudioContextCtor();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let peak = 0;
    const startedAt = Date.now();
    while (Date.now() - startedAt < seconds * 1000) {
      analyser.getByteTimeDomainData(data);
      let max = 0;
      for (const value of data) max = Math.max(max, Math.abs(value - 128));
      if (max > peak) peak = max;
      await new Promise((resolve) => window.setTimeout(resolve, 100));
    }
    stream.getTracks().forEach((track) => track.stop());
    void ctx.close();
    return peak > 0 ? peak : null;
  } catch {
    return null;
  }
}
