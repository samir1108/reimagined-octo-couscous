/**
 * StartingMirror — the 5-screen cinematic reveal that closes onboarding.
 *
 *   Mirror 1 · Witness   — V-Level, Observation, Self-inquiry
 *   Mirror 2 · Capacity  — H-12 capacities, 3 Engines, Psych band
 *   Mirror 3 · Pattern   — Archetype, 7 core loops, Beliefs, Conditioning
 *   Mirror 4 · Life      — 9 Life Domains, Path affinity, first way
 *   Mirror 5 · Path map  — one summary, honesty, begin first sitting
 *
 * No images: typography, bars, rings and motion carry the reveal. Every
 * reading is labelled as inferred / self-report / observed — never a diagnosis.
 */
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { toast } from "sonner";

import {
  buildStartingMirror,
  mirrorEvidenceLabel,
  type StartingMirrorInput,
  type StartingMirrorProfile,
} from "@/lib/onboarding/startingMirror";
import { V_BANDS_21, V_LEVELS_21, PRE_AWAKENING } from "@/lib/framework/vLevel21";
import { startUniverseSession } from "@/lib/session-shell/api";

interface Props {
  result: Pick<StartingMirrorInput, "answers" | "analysis" | "rhythm">;
  conditioning?: StartingMirrorInput["conditioning"];
  onBack: () => void;
  onFinish: (
    profile: StartingMirrorProfile,
    opts: { openMap?: boolean; firstSessionId?: string | null },
  ) => void | Promise<void>;
}

type Accuracy = "yes" | "somewhat" | "not_really";

const TOTAL_STEPS = 5;

function AccuracyRow({
  value,
  onChange,
}: {
  value: Accuracy | undefined;
  onChange: (value: Accuracy) => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
      <span>Is this accurate?</span>
      {(
        [
          ["yes", "Yes"],
          ["somewhat", "Somewhat"],
          ["not_really", "Not really"],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={`rounded-full border px-2.5 py-1 transition ${
            value === id
              ? "border-primary/60 bg-primary/15 text-foreground"
              : "border-border/50 text-muted-foreground hover:border-primary/40"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function StartingMirror({ result, conditioning, onBack, onFinish }: Props) {
  const [step, setStep] = useState(0);
  const [inquiryText, setInquiryText] = useState("");
  const [calibration, setCalibration] = useState<Record<string, Accuracy>>({});
  const [starting, setStarting] = useState(false);
  const [finishing, setFinishing] = useState(false);

  const profile = useMemo(
    () => buildStartingMirror({ answers: result.answers, analysis: result.analysis, rhythm: result.rhythm, conditioning, selfInquiryText: inquiryText }),
    [result, conditioning, inquiryText],
  );

  function mark(key: string, value: Accuracy) {
    setCalibration((prev) => ({ ...prev, [key]: value }));
  }

  async function beginFirstSitting() {
    if (starting || finishing) return;
    setStarting(true);
    try {
      if (profile.recommended.sessionId) {
        const { sessionId } = await startUniverseSession(profile.recommended.sessionId);
        await onFinish(profile, { firstSessionId: sessionId });
        return;
      }
    } catch (e) {
      toast.error((e as Error)?.message || "Could not open the first sitting. Entering the app instead.");
    } finally {
      setStarting(false);
    }
    setFinishing(true);
    try {
      await onFinish(profile, {});
    } finally {
      setFinishing(false);
    }
  }

  async function openMap() {
    if (finishing) return;
    setFinishing(true);
    try {
      await onFinish(profile, { openMap: true });
    } finally {
      setFinishing(false);
    }
  }

  function next() {
    if (step < TOTAL_STEPS - 1) setStep(step + 1);
  }
  function prev() {
    if (step > 0) setStep(step - 1);
  }

  const titles = [
    { eyebrow: "Mirror 1 · The Witness Mirror", title: "How far can you watch the mind?", sub: "V-Level, observation and self-inquiry — a starting estimate, not a verdict." },
    { eyebrow: "Mirror 2 · The Capacity Mirror", title: "Your breadth, engines and today's band.", sub: "Twelve capacities, three engines, and the state you are in right now." },
    { eyebrow: "Mirror 3 · The Pattern Mirror", title: "The mask, the loops and the beliefs.", sub: "Archetype, core loops, limiting beliefs and the conditioning they carry." },
    { eyebrow: "Mirror 4 · The Life Mirror", title: "Where the practice will land.", sub: "Nine life domains, four paths, and your first 10% observation + way." },
    { eyebrow: "Mirror 5 · The Path Mirror", title: "Your Starting Map.", sub: "One line that holds the starting point — and what we do not know yet." },
  ];

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <div className="mx-auto w-full max-w-2xl px-5 py-8 md:py-12">
        {/* progress */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex flex-1 items-center gap-1.5">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-all ${
                  i < step ? "bg-primary/70" : i === step ? "bg-primary" : "bg-border/30"
                }`}
              />
            ))}
          </div>
          <span className="text-[10px] tracking-widest text-muted-foreground/70 tabular-nums">
            {step + 1}/{TOTAL_STEPS}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <p className="text-[10px] uppercase tracking-[0.3em] text-primary/80">{titles[step].eyebrow}</p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl leading-snug text-foreground">{titles[step].title}</h1>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{titles[step].sub}</p>

            {/* ── Mirror 1 · Witness ─────────────────────────────── */}
            {step === 0 && (
              <div className="mt-6 space-y-3">
                <section className="rounded-3xl border border-primary/30 bg-gradient-to-b from-primary/10 to-transparent p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">V-Level · Band {profile.vLevel.band}</p>
                    <span className="text-[10px] text-muted-foreground/80">{mirrorEvidenceLabel(profile.vLevel.evidence)}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-4xl text-primary tabular-nums">{profile.vLevel.label}</span>
                    <span className="font-display text-lg text-foreground/90">{profile.vLevel.name}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {profile.vLevel.approx} · {profile.vLevel.bandName} — {profile.vLevel.bandTagline}
                  </p>

                  {/* 7-band strip */}
                  <div className="mt-4 space-y-1.5">
                    {V_BANDS_21.map((band) => {
                      const stages = V_LEVELS_21.filter((s) => s.band === band.band);
                      const active = profile.vLevel.band === band.band;
                      return (
                        <div
                          key={band.band}
                          className={`flex items-center gap-2 rounded-lg border px-2 py-1 text-[10px] ${
                            active ? "border-primary/50 bg-primary/10 text-foreground" : "border-border/30 text-muted-foreground"
                          }`}
                        >
                          <span className="w-14 shrink-0 uppercase tracking-[0.12em]">Band {band.band}</span>
                          <span className="min-w-0 flex-1 truncate">{band.name}</span>
                          <span className="hidden sm:block shrink-0 opacity-80">
                            V{stages[0]?.level}–V{stages[stages.length - 1]?.level}
                          </span>
                        </div>
                      );
                    })}
                    {profile.vLevel.band === 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {PRE_AWAKENING.map((s) => (
                          <span key={s.label} className="rounded-full border border-primary/40 px-2 py-0.5 text-[10px] text-primary">
                            {s.label} {s.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Strengths</p>
                      <p className="text-foreground/85">{profile.vLevel.strengths.join(" · ")}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Asking for practice</p>
                      <p className="text-foreground/85">{profile.vLevel.growthEdge}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                    <span className="text-primary/85">Next step: </span>{profile.vLevel.nextStep}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground/80">
                    Starting estimate — 3 sittings ke baad evidence se refine hogi.
                  </p>
                </section>

                <div className="grid gap-3 sm:grid-cols-2">
                  <section className="rounded-3xl border border-border/40 bg-card/40 p-4">
                    <div className="flex items-baseline justify-between">
                      <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Observation</p>
                      <span className="text-[10px] text-muted-foreground/80">{mirrorEvidenceLabel(profile.observation.evidence)}</span>
                    </div>
                    <p className="mt-2 font-display text-2xl text-foreground">
                      {profile.observation.score}/10 · {profile.observation.bandLabel}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{profile.observation.caught}</p>
                    <p className="mt-2 text-[11px] text-foreground/80">
                      Strongest: {profile.observation.strongest}
                      <br />
                      Asking for practice: {profile.observation.askingForPractice}
                    </p>
                  </section>

                  <section className="rounded-3xl border border-border/40 bg-card/40 p-4">
                    <div className="flex items-baseline justify-between">
                      <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Self-Inquiry</p>
                      <span className="text-[10px] text-muted-foreground/80">{mirrorEvidenceLabel(profile.selfInquiry.evidence)}</span>
                    </div>
                    <p className="mt-2 font-display text-xl text-foreground">{profile.selfInquiry.stage}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{profile.selfInquiry.cue}</p>
                    {profile.selfInquiry.metaScore !== null && (
                      <p className="mt-1 text-[11px] text-primary/85">
                        Witness language {profile.selfInquiry.metaScore}/10 · {profile.selfInquiry.stageLabel}
                      </p>
                    )}
                    <textarea
                      value={inquiryText}
                      onChange={(e) => setInquiryText(e.target.value.slice(0, 500))}
                      rows={2}
                      placeholder="One line: who am I, before name, role and story?"
                      className="mt-2 w-full rounded-xl border border-border/50 bg-background/60 px-3 py-2 text-xs text-foreground outline-none focus:border-primary/50"
                    />
                    <p className="mt-1 text-[10px] text-muted-foreground/75">
                      Optional — leave it blank if nothing is clear yet.
                    </p>
                  </section>
                </div>

                <AccuracyRow value={calibration.witness} onChange={(v) => mark("witness", v)} />
              </div>
            )}

            {/* ── Mirror 2 · Capacity ────────────────────────────── */}
            {step === 1 && (
              <div className="mt-6 space-y-3">
                <section className="rounded-3xl border border-border/40 bg-card/40 p-5">
                  <div className="flex items-baseline justify-between">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">H-12 Capacities</p>
                    <span className="text-[10px] text-muted-foreground/80">{mirrorEvidenceLabel(profile.capacities.evidence)}</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Strengths: <span className="text-foreground/85">{profile.capacities.topStrengths.join(" · ")}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Growth edges: <span className="text-foreground/85">{profile.capacities.growthEdges.join(" · ")}</span>
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {profile.capacities.items.map((cap) => (
                      <div key={cap.id} className="text-[11px]">
                        <div className="flex justify-between gap-2 text-muted-foreground">
                          <span className="text-foreground/85">{cap.label}</span>
                          <span className="tabular-nums">{cap.score}/10 · {cap.stageLabel}</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background/60">
                          <div className="h-full bg-primary/70" style={{ width: `${cap.score * 10}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[10px] text-muted-foreground/80">
                    Self-report se starting profile — measured readings sittings ke baad aayengi.
                  </p>
                </section>

                <div className="grid gap-3 sm:grid-cols-2">
                  <section className="rounded-3xl border border-border/40 bg-card/40 p-4">
                    <div className="flex items-baseline justify-between">
                      <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">3 Engines</p>
                      <span className="text-[10px] text-muted-foreground/80">{mirrorEvidenceLabel(profile.engines.evidence)}</span>
                    </div>
                    <div className="mt-3 space-y-2">
                      {(
                        [
                          ["Gut", profile.engines.gut, "instinct & body"],
                          ["Heart", profile.engines.heart, "emotion & connection"],
                          ["Head", profile.engines.head, "analysis & planning"],
                        ] as const
                      ).map(([label, value, note]) => (
                        <div key={label} className="text-[11px]">
                          <div className="flex justify-between text-muted-foreground">
                            <span className="text-foreground/85">{label} <span className="opacity-70">— {note}</span></span>
                            <span className="tabular-nums">{value}%</span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background/60">
                            <div className="h-full bg-primary/70" style={{ width: `${value}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] text-foreground/85">
                      {profile.engines.dominant.charAt(0).toUpperCase() + profile.engines.dominant.slice(1)}-dominant ·{" "}
                      {profile.engines.underTrusted.charAt(0).toUpperCase() + profile.engines.underTrusted.slice(1)} under-trusted
                    </p>
                    <p className="mt-1 text-[11px] text-primary/85">Witness: {profile.engines.witnessCue}</p>
                    <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">{profile.engines.balancingPractice}</p>
                  </section>

                  <section className="rounded-3xl border border-border/40 bg-card/40 p-4">
                    <div className="flex items-baseline justify-between">
                      <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Psych Band · today</p>
                      <span className="text-[10px] text-muted-foreground/80">{mirrorEvidenceLabel(profile.psychBand.evidence)}</span>
                    </div>
                    <p className="mt-2 font-display text-2xl text-foreground">
                      {profile.psychBand.label} · {profile.psychBand.name}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {profile.psychBand.bandName} — {profile.psychBand.bandTagline}
                    </p>
                    <p className="mt-2 text-[11px] text-foreground/85">{profile.psychBand.energyLine}</p>
                    <p className="mt-2 text-[10px] text-muted-foreground/80">
                      V-Level = depth (long-term). Psych Band = aaj ka state — dono alag hain.
                    </p>
                  </section>
                </div>

                <AccuracyRow value={calibration.capacity} onChange={(v) => mark("capacity", v)} />
              </div>
            )}

            {/* ── Mirror 3 · Pattern ─────────────────────────────── */}
            {step === 2 && (
              <div className="mt-6 space-y-3">
                <section className="rounded-3xl border border-border/40 bg-card/40 p-5">
                  <div className="flex items-baseline justify-between">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Archetype</p>
                    <span className="text-[10px] text-muted-foreground/80">{mirrorEvidenceLabel(profile.archetype.evidence)}</span>
                  </div>
                  <p className="mt-2 font-display text-2xl text-foreground">{profile.archetype.primary.name}</p>
                  <p className="mt-1 text-xs italic text-muted-foreground">{profile.archetype.primary.oneLine}</p>
                  <p className="mt-2 text-[11px] text-foreground/85">Gift: {profile.archetype.primary.gift}</p>
                  <p className="mt-1 text-[11px] text-amber-200/85">Shadow: {profile.archetype.primary.shadow}</p>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Shadow twin: <span className="text-foreground/85">{profile.archetype.primary.shadowTwinName}</span> · Path affinity:{" "}
                    {profile.archetype.pathAffinity.slice(0, 2).map((p) => `${p.label} ${p.weight}%`).join(" · ")}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground/80">
                    Yeh symbolic mirror hai, personality test ka result nahi — aap badal sakte hain.
                  </p>
                </section>

                <div className="grid gap-3 sm:grid-cols-2">
                  <section className="rounded-3xl border border-border/40 bg-card/40 p-4">
                    <div className="flex items-baseline justify-between">
                      <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Core Loops</p>
                      <span className="text-[10px] text-muted-foreground/80">{mirrorEvidenceLabel(profile.loops.evidence)}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">Root family: {profile.loops.rootLabel}</p>
                    {profile.loops.core.length === 0 ? (
                      <p className="mt-2 text-xs text-muted-foreground">Nothing loud yet — we will find them in the doing.</p>
                    ) : (
                      <ul className="mt-2 space-y-1.5">
                        {profile.loops.core.map((loop) => (
                          <li key={loop.id} className="text-[11px] text-foreground/85">
                            <span className="font-medium">{loop.label}</span> — {loop.coreFear}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className="rounded-3xl border border-border/40 bg-card/40 p-4">
                    <div className="flex items-baseline justify-between">
                      <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Beliefs</p>
                      <span className="text-[10px] text-muted-foreground/80">{mirrorEvidenceLabel(profile.beliefs.evidence)}</span>
                    </div>
                    {profile.beliefs.limiting.length === 0 ? (
                      <p className="mt-2 text-xs text-muted-foreground">No limiting belief stood out in your answers today.</p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {profile.beliefs.limiting.map((b) => (
                          <li key={b.belief} className="text-[11px]">
                            <p className="text-foreground/85">“{b.belief}”</p>
                            <p className="text-[10px] text-muted-foreground">
                              loop: {b.loop} · origin hint: {b.originHint}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-2 text-[11px] text-primary/85">Strength belief: {profile.beliefs.strength}</p>
                  </section>
                </div>

                {profile.conditioning && (
                  <section className="rounded-3xl border border-border/40 bg-card/40 p-4">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Conditioning · the Light Six</p>
                    <p className="mt-1 text-sm text-foreground/90">{profile.conditioning.label}</p>
                    <p className="mt-1 text-[11px] italic text-muted-foreground">“{profile.conditioning.headline}”</p>
                  </section>
                )}

                <AccuracyRow value={calibration.pattern} onChange={(v) => mark("pattern", v)} />
              </div>
            )}

            {/* ── Mirror 4 · Life ────────────────────────────────── */}
            {step === 3 && (
              <div className="mt-6 space-y-3">
                <section className="rounded-3xl border border-border/40 bg-card/40 p-5">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Life Domains · 9</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Focus today: <span className="text-foreground/90">{profile.lifeDomains.focus}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {profile.lifeDomains.domains.map((d) => (
                      <span
                        key={d.id}
                        className={`rounded-full border px-3 py-1.5 text-xs ${
                          d.active
                            ? "border-primary/60 bg-primary/15 text-foreground"
                            : "border-border/40 text-muted-foreground"
                        }`}
                      >
                        {d.label}
                        {d.score !== null && d.score !== undefined ? ` · ${d.score}/5` : ""}
                      </span>
                    ))}
                  </div>
                  {profile.preferences.values.length > 0 && (
                    <p className="mt-3 text-[11px] text-muted-foreground">
                      Values this season: <span className="text-foreground/85">{profile.preferences.values.join(" · ")}</span>
                    </p>
                  )}
                  {profile.preferences.intention && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      30-day intention: <span className="text-foreground/85">{profile.preferences.intention}</span>
                    </p>
                  )}
                  {profile.preferences.whyNow && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Brought you here: <span className="text-foreground/85">{profile.preferences.whyNow}</span>
                    </p>
                  )}
                  {profile.preferences.energyPeak && profile.preferences.energyPeak !== "not_sure" && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Energy peak: <span className="text-foreground/85">{profile.preferences.energyPeak}</span>
                    </p>
                  )}
                  {profile.dosha && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Dosha reflection: <span className="text-foreground/85">{profile.dosha.label}</span>
                    </p>
                  )}
                </section>

                <div className="grid gap-3 sm:grid-cols-2">
                  <section className="rounded-3xl border border-border/40 bg-card/40 p-4">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">4 Paths</p>
                    <div className="mt-2 space-y-2">
                      {profile.archetype.pathAffinity.map((p) => (
                        <div key={p.path} className="text-[11px]">
                          <div className="flex justify-between text-muted-foreground">
                            <span className="text-foreground/85">{p.label}</span>
                            <span className="tabular-nums">{p.weight}%</span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background/60">
                            <div className="h-full bg-primary/70" style={{ width: `${p.weight}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-[10px] text-muted-foreground/80">
                      Karma · Bhakti · Jnana · Raja — aapki archetype + answers se.
                    </p>
                  </section>

                  <section className="rounded-3xl border border-primary/30 bg-primary/5 p-4">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-primary/80">Your first way</p>
                    <p className="mt-2 font-display text-lg leading-snug text-foreground">{profile.recommended.way.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-foreground/80">{profile.recommended.way.practice}</p>
                    <p className="mt-2 text-[11px] italic text-muted-foreground">
                      Mirror: {profile.recommended.way.mirrorPrompt}
                    </p>
                    <p className="mt-2 text-[10px] text-muted-foreground/80">
                      {profile.recommended.way.family} ·{" "}
                      {profile.recommended.way.stream === "shiva" ? "Shiva's 112" : "Foundation Six"} · 10% observation + one way
                    </p>
                    <p className="mt-2 text-[11px] text-foreground/80">
                      First sitting: {profile.recommended.title}
                    </p>
                    <p className="mt-1 text-[11px] text-foreground/80">
                      Path: {profile.archetype.pathAffinity[0]?.label ?? "Raja Yoga"} · intent: {profile.recommended.intent}
                    </p>
                  </section>
                </div>

                <AccuracyRow value={calibration.life} onChange={(v) => mark("life", v)} />
              </div>
            )}

            {/* ── Mirror 5 · Path map ────────────────────────────── */}
            {step === 4 && (
              <div className="mt-6 space-y-3">
                <section className="rounded-3xl border border-primary/40 bg-gradient-to-b from-primary/10 to-transparent p-5">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Starting Map</p>
                  <p className="mt-2 font-display text-base sm:text-lg leading-relaxed text-foreground">
                    {profile.startingMap}
                  </p>
                </section>

                <section className="rounded-3xl border border-border/40 bg-card/40 p-4">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">What we do not know yet</p>
                  <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted-foreground">
                    {profile.honesty.map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                </section>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void beginFirstSitting()}
                    disabled={starting || finishing}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-display text-sm tracking-wide text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
                  >
                    {starting ? "Opening your first sitting…" : "Begin your first sitting"}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void openMap()}
                    disabled={finishing}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-border/60 px-6 py-3 text-sm text-foreground/80 transition hover:border-primary/40 disabled:opacity-50"
                  >
                    See my full Consciousness Map
                  </button>
                  <button
                    type="button"
                    onClick={onBack}
                    className="rounded-full px-6 py-2.5 text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                  >
                    Change my answers
                  </button>
                </div>

                <p className="text-center text-[11px] leading-relaxed text-muted-foreground/80">
                  This starting mirror will refine after 3, 7 and 30 sittings — you can revisit it anytime from Settings.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* footer nav (first four screens) */}
        {step < TOTAL_STEPS - 1 && (
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={prev}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/50 px-4 py-2 text-xs text-foreground/80 disabled:opacity-30"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-display tracking-wide text-primary-foreground hover:bg-primary/90 transition"
            >
              {step === 3 ? "See my Starting Map" : "Continue"}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {calibration[["witness", "capacity", "pattern", "life"][step]] && step < 4 && (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-primary/80">
            <Sparkles className="h-3 w-3" /> Noted — this helps your mirror refine.
            <Check className="h-3 w-3" />
          </p>
        )}
      </div>
    </div>
  );
}
