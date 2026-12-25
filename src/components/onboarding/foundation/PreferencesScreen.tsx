import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ARCHETYPES } from "@/data/onboarding/archetypes";

export interface PreferencesValue {
  whyNow: string[];
  mode: string;
  minutes: number | null;
  tone: string;
  energyPeak: string;
  shadowPick: string;
}

interface Props {
  value: PreferencesValue;
  onChange: (value: PreferencesValue) => void;
  onNext: () => void;
  onBack: () => void;
}

const WHY_NOW = ["Stress", "Clarity", "Sleep", "Purpose", "Relationships", "Health", "Direction", "Curiosity"];
const MODES = [
  { id: "guided", label: "Guided" },
  { id: "interactive", label: "Interactive" },
  { id: "journal", label: "Journal" },
  { id: "contemplative", label: "Contemplative" },
  { id: "not_sure", label: "Not sure" },
];
const TONES = [
  { id: "gentle", label: "Gentle" },
  { id: "direct", label: "Direct" },
  { id: "philosophical", label: "Philosophical" },
  { id: "practical", label: "Practical" },
];
const PEAKS = [
  { id: "morning", label: "Morning" },
  { id: "midday", label: "Midday" },
  { id: "evening", label: "Evening" },
  { id: "night", label: "Night" },
  { id: "not_sure", label: "Not sure" },
];

export default function PreferencesScreen({ value, onChange, onNext, onBack }: Props) {
  const ready =
    value.mode !== "" && value.minutes !== null && value.tone !== "" && value.energyPeak !== "" && value.shadowPick !== "";

  const toggleWhy = (item: string) => {
    const active = value.whyNow.includes(item);
    if (active) onChange({ ...value, whyNow: value.whyNow.filter((x) => x !== item) });
    else if (value.whyNow.length < 2) onChange({ ...value, whyNow: [...value.whyNow, item] });
  };

  function Chip({
    active,
    label,
    onClick,
  }: {
    active: boolean;
    label: string;
    onClick: () => void;
  }) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`rounded-full border px-3 py-1.5 text-xs transition ${
          active
            ? "border-primary/60 bg-primary/20 text-foreground"
            : "border-border/40 text-muted-foreground hover:border-primary/40"
        }`}
      >
        {label}
      </button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="min-h-[100dvh] bg-background px-5 py-8 text-foreground"
    >
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-5 flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Back"
            className="grid h-9 w-9 place-items-center rounded-full border border-border/30 text-muted-foreground hover:border-border/60 hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[10px] uppercase tracking-[0.28em] text-primary/80">Preferences</span>
        </div>

        <h1 className="font-display text-2xl leading-snug sm:text-3xl">How should the app work with you?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          These guide your first sittings, reminders and tone — you can change them anytime in Settings.
        </p>

        <div className="mt-5 space-y-4">
          <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
            <p className="text-xs text-foreground/90">What brought you here? <span className="text-muted-foreground">(up to 2, optional)</span></p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {WHY_NOW.map((item) => (
                <Chip key={item} active={value.whyNow.includes(item)} label={item} onClick={() => toggleWhy(item)} />
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
            <p className="text-xs text-foreground/90">Preferred sitting style</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {MODES.map((m) => (
                <Chip key={m.id} active={value.mode === m.id} label={m.label} onClick={() => onChange({ ...value, mode: m.id })} />
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
            <p className="text-xs text-foreground/90">Daily minutes you can give</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[5, 10, 20].map((m) => (
                <Chip
                  key={m}
                  active={value.minutes === m}
                  label={`${m} min`}
                  onClick={() => onChange({ ...value, minutes: m })}
                />
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
            <p className="text-xs text-foreground/90">Voice of the app</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TONES.map((t) => (
                <Chip key={t.id} active={value.tone === t.id} label={t.label} onClick={() => onChange({ ...value, tone: t.id })} />
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
            <p className="text-xs text-foreground/90">When is your energy naturally highest?</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PEAKS.map((p) => (
                <Chip
                  key={p.id}
                  active={value.energyPeak === p.id}
                  label={p.label}
                  onClick={() => onChange({ ...value, energyPeak: p.id })}
                />
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
            <p className="text-xs text-foreground/90">
              Which archetype do you find difficult or distasteful?{" "}
              <span className="text-muted-foreground">(this shows your shadow twin)</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ARCHETYPES.map((a) => (
                <Chip
                  key={a.slug}
                  active={value.shadowPick === a.slug}
                  label={a.name}
                  onClick={() => onChange({ ...value, shadowPick: a.slug })}
                />
              ))}
              <Chip
                active={value.shadowPick === "none"}
                label="None / not sure"
                onClick={() => onChange({ ...value, shadowPick: "none" })}
              />
            </div>
          </section>
        </div>

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onNext}
            disabled={!ready}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-display text-sm tracking-wide text-primary-foreground transition hover:bg-primary/90 disabled:opacity-30"
          >
            Continue
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
