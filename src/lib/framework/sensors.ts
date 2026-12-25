/**
 * sensors.ts — the sensor lane & privacy posture (P3).
 *
 * Wearable readings (HRV, resting HR, sleep score, SpO2, stress, readiness)
 * are device evidence about today's state — never a diagnosis. Breath rate and
 * voice pace are marked honestly: not yet ingested (raw audio never leaves the
 * device). The privacy list states what is implemented, partial, and not yet.
 */

import {
  normalizeHrv,
  normalizeRhr,
  normalizeSleepScore,
  type HealthSampleLike,
} from "@/lib/intelligence/healthIngest";

export type SensorMetric = HealthSampleLike["metric"];

export type SensorChannelStatus = "supported" | "derived" | "not_yet";

export interface SensorChannel {
  id: string;
  label: string;
  unit: string;
  source: string;
  status: SensorChannelStatus;
  description: string;
}

export const SENSOR_CHANNELS: SensorChannel[] = [
  { id: "hrv_rmssd", label: "HRV (RMSSD)", unit: "ms", source: "HealthKit / Health Connect", status: "supported", description: "Autonomic readiness signal from wearables." },
  { id: "rhr", label: "Resting heart rate", unit: "bpm", source: "HealthKit / Health Connect", status: "supported", description: "Inverted: lower resting HR reads stronger." },
  { id: "sleep_score", label: "Sleep score", unit: "0–100", source: "HealthKit / Health Connect", status: "supported", description: "Sleep quality score from the health bridge." },
  { id: "spo2", label: "Blood oxygen", unit: "%", source: "HealthKit / Health Connect", status: "supported", description: "Recorded by the health bridge; no normaliser applied." },
  { id: "stress", label: "Stress index", unit: "device units", source: "HealthKit / Health Connect", status: "supported", description: "Device-reported stress signal." },
  { id: "readiness", label: "Readiness", unit: "device units", source: "HealthKit / Health Connect", status: "supported", description: "Device-reported readiness signal." },
  { id: "breath_rate", label: "Breath rate", unit: "breaths/min", source: "Not yet ingested", status: "not_yet", description: "Reserved for an opt-in on-device breath channel." },
  { id: "voice_pace", label: "Voice pace", unit: "words/min", source: "On-device estimate", status: "derived", description: "Estimated from typed words and time; no audio is recorded or sent." },
];

export interface SensorSignal {
  metric: SensorMetric;
  label: string;
  value: number;
  unit: string;
  /** 0–1 evidence strength for normalised metrics; null where no normaliser exists. */
  normalized: number | null;
}

const LABEL_BY_METRIC: Record<SensorMetric, string> = {
  hrv_rmssd: "HRV (RMSSD)",
  rhr: "Resting heart rate",
  sleep_score: "Sleep score",
  spo2: "Blood oxygen",
  stress: "Stress index",
  readiness: "Readiness",
};

const UNIT_BY_METRIC: Record<SensorMetric, string> = {
  hrv_rmssd: "ms",
  rhr: "bpm",
  sleep_score: "0–100",
  spo2: "%",
  stress: "device units",
  readiness: "device units",
};

function normalizeMetric(metric: SensorMetric, value: number): number | null {
  switch (metric) {
    case "hrv_rmssd":
      return Math.round(normalizeHrv(value) * 100) / 100;
    case "rhr":
      return Math.round(normalizeRhr(value) * 100) / 100;
    case "sleep_score":
      return Math.round(normalizeSleepScore(value) * 100) / 100;
    default:
      return null;
  }
}

/** Convert health-bridge samples into labelled sensor signals (unknown dropped). */
export function sensorSignalsFromSamples(samples: readonly HealthSampleLike[]): SensorSignal[] {
  const out: SensorSignal[] = [];
  for (const sample of samples) {
    if (!sample || !Number.isFinite(Number(sample.value))) continue;
    if (!(sample.metric in LABEL_BY_METRIC)) continue;
    out.push({
      metric: sample.metric,
      label: LABEL_BY_METRIC[sample.metric],
      value: Number(sample.value),
      unit: UNIT_BY_METRIC[sample.metric],
      normalized: normalizeMetric(sample.metric, Number(sample.value)),
    });
  }
  return out;
}

export interface SensorSummary {
  signals: SensorSignal[];
  count: number;
  note: string;
}

export const SENSOR_NOTE =
  "Wearable readings are device evidence about today's state — never a diagnosis. Raw audio is never recorded by the sensor lane.";

export function sensorSummary(samples: readonly HealthSampleLike[]): SensorSummary {
  const signals = sensorSignalsFromSamples(samples);
  return { signals, count: signals.length, note: SENSOR_NOTE };
}

/** One-line device lane note for the Consciousness Map (null without samples). */
export function sensorNoteFromSamples(samples: readonly HealthSampleLike[]): string | null {
  const { signals } = sensorSummary(samples);
  if (signals.length === 0) return null;
  return `Device lane: ${signals.map((s) => `${s.label} ${s.value}${s.unit === "%" || s.unit === "ms" || s.unit === "bpm" ? s.unit : ""}`).join(" · ")}`;
}

export interface VoicePaceReading {
  words: number;
  seconds: number;
  wordsPerMinute: number;
  bucket: "slow" | "steady" | "brisk" | "fast";
  note: string;
}

/** On-device speech-pace estimate from typed words and elapsed seconds. */
export function estimateVoicePace(words: number, seconds: number): VoicePaceReading | null {
  const w = Number(words);
  const s = Number(seconds);
  if (!Number.isFinite(w) || !Number.isFinite(s) || w <= 0 || s <= 0) return null;
  const wpm = Math.round((w / s) * 60);
  const bucket = wpm <= 90 ? "slow" : wpm <= 130 ? "steady" : wpm <= 170 ? "brisk" : "fast";
  return {
    words: Math.round(w),
    seconds: Math.round(s),
    wordsPerMinute: wpm,
    bucket,
    note: "Derived on-device from text and time; no audio is recorded or sent.",
  };
}

export type DataPracticeStatus = "implemented" | "partial" | "not_yet";

export interface DataPractice {
  id: string;
  label: string;
  detail: string;
  status: DataPracticeStatus;
}

export const DATA_PRACTICES: DataPractice[] = [
  {
    id: "consent_center",
    label: "Granular consent",
    detail: "Signal Consent Center at /app/integrations lets the reader choose each data lane.",
    status: "implemented",
  },
  {
    id: "health_bridge",
    label: "Wearable samples as sensor evidence",
    detail: "HRV, resting HR, sleep and other health-bridge metrics fold into the Twin as discounted sensor evidence.",
    status: "implemented",
  },
  {
    id: "local_composition",
    label: "On-device session composition",
    detail: "The deterministic composer and the 100k universe run on the device; no network is needed to build a sitting.",
    status: "implemented",
  },
  {
    id: "raw_audio_policy",
    label: "Raw audio never stored",
    detail: "Voice uses edge TTS/transcription where enabled; raw audio retention policy is not yet formally documented.",
    status: "partial",
  },
  {
    id: "differential_privacy",
    label: "Differential privacy",
    detail: "Privacy-budgeted noise for collective analysis — not built yet.",
    status: "not_yet",
  },
  {
    id: "federated_learning",
    label: "Federated model improvement",
    detail: "On-device training aggregation — not built yet.",
    status: "not_yet",
  },
  {
    id: "continuous_audio",
    label: "Always-listening environment stream",
    detail: "Not built — deliberately requires explicit opt-in and on-device processing before it can exist.",
    status: "not_yet",
  },
];

export const PRIVACY_POSTURE_NOTE =
  "Honest posture: what is implemented, what is partial, and what is deliberately not built.";
