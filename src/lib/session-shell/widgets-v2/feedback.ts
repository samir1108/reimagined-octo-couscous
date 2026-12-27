/**
 * Small sensory feedback helpers — haptic taps and a soft completion chime.
 *
 * Everything here is best-effort and silent on failure: a practice must never
 * break because a device has no vibration motor or no audio context.
 */

export interface Tone {
  freq: number;
  ms: number;
  gain?: number;
  delayMs?: number;
}

const COMPLETE_NOTES: Tone[] = [
  { freq: 528, ms: 180, gain: 0.04 },
  { freq: 660, ms: 260, gain: 0.035, delayMs: 70 },
];

let audioCtx: AudioContext | null = null;

function getAudio(): AudioContext | null {
  try {
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) audioCtx = new Ctor();
    return audioCtx;
  } catch {
    return null;
  }
}

/** Play a sequence of gentle sine tones. Never throws. */
export function playTones(notes: Tone[]): void {
  const ctx = getAudio();
  if (!ctx) return;
  try {
    if (ctx.state === "suspended") void ctx.resume();
    const base = ctx.currentTime;
    for (const note of notes) {
      const start = base + (note.delayMs ?? 0) / 1000;
      const end = start + note.ms / 1000;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = note.freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(note.gain ?? 0.04, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(end + 0.05);
    }
  } catch {
    // Audio blocked — silence is fine.
  }
}

/** Draw a simple share card to a canvas and trigger a download. */
export function exportShareCard(text: string, family = "integration"): void {
  try {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#0f172a");
    gradient.addColorStop(1, "#1e293b");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Accent glow
    const glow = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, 400);
    glow.addColorStop(0, "rgba(99,102,241,0.25)");
    glow.addColorStop(1, "rgba(99,102,241,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Family label
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "24px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(family.toUpperCase(), canvas.width / 2, 120);

    // Text
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 42px Georgia, serif";
    ctx.textAlign = "center";
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let current = "";
    const maxWidth = canvas.width - 160;
    for (const word of words) {
      const test = current ? current + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const lineHeight = 56;
    const startY = canvas.height / 2 - (lines.length * lineHeight) / 2;
    lines.forEach((line, i) => {
      ctx.fillText(line, canvas.width / 2, startY + i * lineHeight);
    });

    // Footer
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("sat-yug", canvas.width / 2, canvas.height - 80);

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = "share-card.png";
    link.click();
  } catch {
    // Silent — export is a convenience.
  }
}

/** Vibrate on devices that support it. Never throws. */
export function haptic(pattern: number | number[]): void {
  try {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
    navigator.vibrate(pattern);
  } catch {
    // No vibration motor — silence is fine.
  }
}

/** Soft tap when a choice is made. */
export function feedbackSelect(): void {
  haptic(8);
}

/** Seal cue: a small double tap and a two-note chime. */
export function feedbackComplete(): void {
  haptic([12, 40, 18]);
  playTones(COMPLETE_NOTES);
}
