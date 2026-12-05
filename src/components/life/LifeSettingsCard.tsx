// ============================================================
// LIFE V1 — privacy controls.
// Analysis, voice transcription and the Life Map can each be turned
// off. When analysis is off, captures are stored raw and are never
// sent to the AI pipeline.
// ============================================================

import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { Body } from "@/design-system";
import { useLifeConsent, useUpdateLifeConsent } from "@/hooks/useLife";

type ToggleKey = "analysisEnabled" | "voiceTranscription" | "graphEnabled";

const TOGGLES: { key: ToggleKey; label: string; hint: string }[] = [
  {
    key: "analysisEnabled",
    label: "Intelligence analysis",
    hint: "Let LIFE read each capture through twelve lenses. When off, captures are stored raw and never analysed.",
  },
  {
    key: "voiceTranscription",
    label: "Voice transcription",
    hint: "Convert spoken captures to text on your device. When off, only audio length is kept.",
  },
  {
    key: "graphEnabled",
    label: "Life Map graph",
    hint: "Build the knowledge graph of people, events, memories, thoughts and beliefs from your entries.",
  },
];

export default function LifeSettingsCard() {
  const { data: consent, isLoading } = useLifeConsent();
  const update = useUpdateLifeConsent();

  const values: Record<ToggleKey, boolean> = {
    analysisEnabled: consent?.analysisEnabled ?? true,
    voiceTranscription: consent?.voiceTranscription ?? true,
    graphEnabled: consent?.graphEnabled ?? true,
  };

  return (
    <motion.div
      className="glass-card rounded-2xl p-6 space-y-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.22 }}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
          <ShieldCheck className="w-5 h-5 text-emerald-300" />
        </div>
        <div>
          <h3 className="font-display font-semibold text-foreground text-sm">LIFE privacy</h3>
          <p className="text-xs text-muted-foreground font-body">Your life is never shared, sold, or used for training.</p>
        </div>
      </div>

      <div className="space-y-3">
        {TOGGLES.map((toggle) => (
          <div key={toggle.key} className="flex items-start justify-between gap-3 rounded-xl glass-subtle p-3">
            <div className="min-w-0">
              <p className="font-display text-sm text-foreground">{toggle.label}</p>
              <Body size="sm" color="muted" className="font-body mt-0.5 leading-relaxed">
                {toggle.hint}
              </Body>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={values[toggle.key]}
              aria-label={toggle.label}
              disabled={isLoading || update.isPending}
              onClick={() =>
                update.mutate({
                  [toggle.key]: !values[toggle.key],
                } as Parameters<typeof update.mutate>[0])
              }
              className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors disabled:opacity-50 ${
                values[toggle.key]
                  ? "border-emerald-400/45 bg-emerald-400/25"
                  : "border-border/40 bg-muted/40"
              }`}
            >
              <span
                className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-transform ${
                  values[toggle.key] ? "translate-x-6 bg-emerald-300" : "translate-x-1 bg-muted-foreground"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      <Body size="sm" color="muted" className="font-body leading-relaxed">
        Turning analysis off does not delete anything already written. Your entries stay exactly as you wrote them
        and remain fully readable.
      </Body>
    </motion.div>
  );
}