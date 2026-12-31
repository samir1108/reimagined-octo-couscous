import { motion } from "framer-motion";
import {
  Brain, HeartPulse, Activity, Compass, Shield, Sparkles, ArrowUpRight, Eye,
  MessageSquareQuote, Sprout,
} from "lucide-react";
import type { MirrorModel } from "@/lib/mirror";

const EASE = [0.16, 1, 0.3, 1] as const;

function Muted({ children }: { children: React.ReactNode }) {
  return <p className="text-[12.5px] text-muted-foreground leading-relaxed">{children}</p>;
}

function Bar({ value, tone = "primary" }: { value: number | null; tone?: "primary" | "amber" | "emerald" | "rose" }) {
  const color =
    tone === "emerald"
      ? "bg-emerald-400/75"
      : tone === "amber"
        ? "bg-amber-400/75"
        : tone === "rose"
          ? "bg-rose-400/75"
          : "bg-primary/70";
  return (
    <div className="h-1.5 rounded-full bg-muted/35 overflow-hidden">
      <motion.div
        className={`h-full rounded-full ${color}`}
        initial={{ width: 0 }}
        animate={{ width: `${value ?? 0}%` }}
        transition={{ duration: 0.7, ease: EASE }}
      />
    </div>
  );
}

function Chip({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "primary" | "warn" }) {
  return (
    <span
      className={`rounded-full border px-2.5 py-1 text-[10.5px] ${
        tone === "primary"
          ? "border-primary/30 bg-primary/8 text-foreground/85"
          : tone === "warn"
            ? "border-amber-400/25 text-amber-300/85"
            : "border-border/35 text-muted-foreground"
      }`}
    >
      {children}
    </span>
  );
}

export default function PsycheLayers({
  model,
  onOpenTab,
}: {
  model: MirrorModel;
  onOpenTab: (tab: string) => void;
}) {
  const { mind, purpose, shadow, somatic, chakras } = model;

  return (
    <div className="space-y-3">
      {/* ── MIND & THOUGHT ─────────────────────────────────────── */}
      <section className="glass-card rounded-3xl border border-border/40 p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow text-muted-foreground/80">Mind & thought</p>
            <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
              How your mind is working
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab("psyche")}
            className="inline-flex items-center gap-1 text-[11px] font-display text-primary/85 hover:text-primary shrink-0"
          >
            Psyche <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* mind state + three brains */}
          <div className="space-y-3">
            <div className="rounded-2xl border border-border/30 bg-background/25 p-4">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-primary/75" />
                <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70">
                  Mind state (Chitta Vritti)
                </p>
              </div>
              {mind.chittaVritti ? (
                <>
                  <p className="mt-2 font-display text-[17px] text-foreground">{mind.chittaVritti.name}</p>
                  <Muted>{mind.chittaVritti.description}</Muted>
                </>
              ) : (
                <div className="mt-2"><Muted>Not recorded yet.</Muted></div>
              )}
            </div>

            <div className="rounded-2xl border border-border/30 bg-background/25 p-4">
              <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70 mb-3">
                Head · Heart · Gut
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { key: "head", label: "Head", value: mind.threeBrains.head, icon: Brain },
                  { key: "heart", label: "Heart", value: mind.threeBrains.heart, icon: HeartPulse },
                  { key: "gut", label: "Gut", value: mind.threeBrains.gut, icon: Activity },
                ] as const).map((b) => {
                  const Icon = b.icon;
                  return (
                    <div key={b.key} className="text-center">
                      <Icon className="w-4 h-4 mx-auto text-primary/70" />
                      <p className="mt-1.5 font-display text-[18px] font-bold text-foreground tabular-nums leading-none">
                        {b.value === null ? "—" : b.value}
                      </p>
                      <p className="text-[9.5px] uppercase tracking-wider text-muted-foreground/70 mt-0.5">{b.label}</p>
                      <div className="mt-2"><Bar value={b.value} /></div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-[10px] text-muted-foreground/55 leading-relaxed">
                A symbolic map of your measured Thought · Emotion · Body dimensions — not a clinical brain scan.
              </p>
            </div>
          </div>

          {/* cognitive + inner voices */}
          <div className="space-y-3">
            <div className="rounded-2xl border border-border/30 bg-background/25 p-4">
              <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70 mb-2">
                Cognitive patterns
              </p>
              {mind.cognitiveStyle || mind.flexibility !== null || mind.rumination !== null || mind.thinkingTraps.length > 0 ? (
                <>
                  {mind.cognitiveStyle && (
                    <p className="text-[12.5px] text-foreground/85">
                      Thinking style: <span className="capitalize">{mind.cognitiveStyle}</span>
                    </p>
                  )}
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>Flexibility</span>
                        <span className="tabular-nums">{mind.flexibility === null ? "—" : `${mind.flexibility}%`}</span>
                      </div>
                      <Bar value={mind.flexibility} tone="emerald" />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>Rumination</span>
                        <span className="tabular-nums">{mind.rumination === null ? "—" : `${mind.rumination}%`}</span>
                      </div>
                      <Bar value={mind.rumination} tone="amber" />
                    </div>
                  </div>
                  {mind.thinkingTraps.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {mind.thinkingTraps.map((t) => (
                        <Chip key={t} tone="warn">{t}</Chip>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Muted>No cognitive patterns recorded yet.</Muted>
              )}
            </div>

            <div className="rounded-2xl border border-border/30 bg-background/25 p-4">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquareQuote className="w-3.5 h-3.5 text-primary/70" />
                <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70">
                  Inner voices
                </p>
              </div>
              {mind.innerVoices.length > 0 && mind.innerVoices.some((v) => v.strength !== null) ? (
                <ul className="space-y-2">
                  {mind.innerVoices.map((v) => (
                    <li key={v.key} className="flex items-start gap-2.5">
                      <span className="text-[11.5px] font-display text-foreground/85 w-24 shrink-0 pt-0.5">
                        {v.label}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">{v.detail}</p>
                        {v.strength !== null && (
                          <div className="mt-1 flex items-center gap-2">
                            <div className="flex-1"><Bar value={Math.round((v.strength / 10) * 100)} /></div>
                            <span className="text-[10px] tabular-nums text-muted-foreground/60">
                              {v.strength.toFixed(1)}/10
                            </span>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <Muted>Your inner voices will surface as you journal and sit.</Muted>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* ── VALUES & PURPOSE ─────────────────────────────────── */}
        <section className="glass-card rounded-3xl border border-border/40 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-muted-foreground/80">Values & purpose</p>
              <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
                What you're living for
              </h3>
            </div>
            <Compass className="w-4 h-4 text-primary/70" />
          </div>

          {purpose.certainty === "unknown" ? (
            <div className="mt-3"><Muted>Values and purpose will appear as your psyche profile fills in.</Muted></div>
          ) : (
            <>
              {purpose.detectedValues.length > 0 && (
                <div className="mt-3">
                  <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/60 mb-1.5">
                    Values you actually live by
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {purpose.detectedValues.map((v) => (
                      <Chip key={v} tone="primary">{v}</Chip>
                    ))}
                  </div>
                </div>
              )}
              {purpose.statedValues.length > 0 && (
                <div className="mt-2.5">
                  <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/60 mb-1.5">
                    Values you say matter
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {purpose.statedValues.map((v) => (
                      <Chip key={v}>{v}</Chip>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-3.5 grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                    <span>Value alignment</span>
                    <span className="tabular-nums">{purpose.alignment === null ? "—" : `${purpose.alignment}%`}</span>
                  </div>
                  <Bar value={purpose.alignment} tone="emerald" />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                    <span>Purpose clarity</span>
                    <span className="tabular-nums">{purpose.clarity === null ? "—" : `${purpose.clarity}%`}</span>
                  </div>
                  <Bar value={purpose.clarity} />
                </div>
              </div>

              {purpose.valueConflicts.length > 0 && (
                <div className="mt-3">
                  <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/60 mb-1.5">
                    Value conflicts
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {purpose.valueConflicts.map((c) => (
                      <Chip key={c} tone="warn">{c}</Chip>
                    ))}
                  </div>
                </div>
              )}

              {purpose.lifeDirection && (
                <p className="mt-3 text-[12px] text-foreground/80 italic border-l-2 border-primary/30 pl-3">
                  "{purpose.lifeDirection}"
                </p>
              )}

              {(() => {
                const groups = [
                  { label: "Love", items: purpose.ikigai.love },
                  { label: "Good at", items: purpose.ikigai.goodAt },
                  { label: "World needs", items: purpose.ikigai.worldNeeds },
                  { label: "Paid for", items: purpose.ikigai.paidFor },
                ].filter((g) => g.items.length > 0);
                if (groups.length === 0) return null;
                return (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {groups.map((g) => (
                      <div key={g.label} className="rounded-xl border border-border/25 bg-background/20 p-2.5">
                        <p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground/60 mb-1">
                          {g.label}
                        </p>
                        <p className="text-[11px] text-foreground/80 leading-snug">{g.items.join(" · ")}</p>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </>
          )}
        </section>

        {/* ── SHADOW & DEFENCES ────────────────────────────────── */}
        <section className="glass-card rounded-3xl border border-border/40 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-muted-foreground/80">Shadow & defences</p>
              <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
                What protects the tender part
              </h3>
            </div>
            <Shield className="w-4 h-4 text-primary/70" />
          </div>

          {shadow.certainty === "unknown" ? (
            <div className="mt-3"><Muted>No defences or shadow patterns recorded yet.</Muted></div>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {shadow.primaryDefense && (
                  <span className="rounded-full border border-primary/30 bg-primary/8 px-2.5 py-1 text-[11px] text-foreground/85">
                    Primary defence: <span className="font-display">{shadow.primaryDefense}</span>
                  </span>
                )}
                {shadow.activeDefenses.map((d) => (
                  <Chip key={d}>{d}</Chip>
                ))}
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                    <span>Defence awareness</span>
                    <span className="tabular-nums">
                      {shadow.defenseAwareness === null ? "—" : `${shadow.defenseAwareness}%`}
                    </span>
                  </div>
                  <Bar value={shadow.defenseAwareness} />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                    <span>Shadow integration</span>
                    <span className="tabular-nums">
                      {shadow.integration === null ? "—" : `${shadow.integration}%`}
                    </span>
                  </div>
                  <Bar value={shadow.integration} tone="emerald" />
                </div>
              </div>

              {shadow.disownedParts.length > 0 && (
                <div className="mt-3">
                  <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/60 mb-1.5">
                    Disowned parts
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {shadow.disownedParts.map((p) => (
                      <Chip key={p} tone="warn">{p}</Chip>
                    ))}
                  </div>
                </div>
              )}

              {shadow.projectionPatterns.length > 0 && (
                <div className="mt-2.5">
                  <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/60 mb-1.5">
                    Projection patterns
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {shadow.projectionPatterns.map((p) => (
                      <Chip key={p}>{p}</Chip>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* ── SOMATIC ──────────────────────────────────────────── */}
        <section className="glass-card rounded-3xl border border-border/40 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-muted-foreground/80">Body map</p>
              <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
                Where it lives in the body
              </h3>
            </div>
            <Sprout className="w-4 h-4 text-primary/70" />
          </div>

          {somatic.certainty === "unknown" ? (
            <div className="mt-3"><Muted>No somatic data yet. Body check-ins will fill this in.</Muted></div>
          ) : (
            <>
              <div className="mt-3">
                <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                  <span>Body awareness</span>
                  <span className="tabular-nums">
                    {somatic.bodyAwareness === null ? "—" : `${somatic.bodyAwareness}%`}
                  </span>
                </div>
                <Bar value={somatic.bodyAwareness} tone="emerald" />
              </div>

              {somatic.tensionAreas.length > 0 && (
                <div className="mt-3">
                  <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/60 mb-1.5">
                    Tension held in
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {somatic.tensionAreas.map((t) => (
                      <Chip key={t} tone="warn">{t}</Chip>
                    ))}
                  </div>
                </div>
              )}

              {somatic.chronicPatterns.length > 0 && (
                <div className="mt-2.5">
                  <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/60 mb-1.5">
                    Chronic patterns
                  </p>
                  <ul className="space-y-1">
                    {somatic.chronicPatterns.map((p) => (
                      <li key={p} className="text-[11.5px] text-muted-foreground flex items-start gap-1.5">
                        <span className="mt-1.5 w-1 h-1 rounded-full bg-primary/60 shrink-0" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={() => onOpenTab("somatic")}
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-display text-primary/85 hover:text-primary"
              >
                Open body & life map <ArrowUpRight className="w-3 h-3" />
              </button>
            </>
          )}
        </section>

        {/* ── CHAKRAS ──────────────────────────────────────────── */}
        <section className="glass-card rounded-3xl border border-border/40 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-muted-foreground/80">Energy centres</p>
              <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
                Seven reflective dimensions
              </h3>
            </div>
            <Eye className="w-4 h-4 text-primary/70" />
          </div>

          <ul className="mt-4 space-y-2">
            {chakras.map((c) => (
              <li key={c.key} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-[11.5px] font-display text-foreground/85">{c.label}</span>
                <div className="flex-1"><Bar value={c.score === null ? null : Math.round(c.score * 10)} /></div>
                <span className="w-14 text-right text-[10px] tabular-nums text-muted-foreground/65 shrink-0">
                  {c.score === null ? "—" : `${c.score.toFixed(1)}/10`}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[10px] text-muted-foreground/55 leading-relaxed">
            A reflective framework for inner development — not a scientifically measured energy level.
          </p>
        </section>
      </div>

      {/* helper line pointing to the deeper layer */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => onOpenTab("insights")}
          className="inline-flex items-center gap-1.5 text-[11px] font-display text-primary/85 hover:text-primary"
        >
          <Sparkles className="w-3.5 h-3.5" /> See how it all synthesises
        </button>
      </div>
    </div>
  );
}
