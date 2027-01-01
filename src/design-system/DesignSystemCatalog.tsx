import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { UNIVERSE_TOKENS, applyDensity, applyMotion } from "./universeTheme";

const SEMANTIC: [string, string][] = [
  ["background", "--background"],
  ["foreground", "--foreground"],
  ["card", "--card"],
  ["primary", "--primary"],
  ["secondary", "--secondary"],
  ["accent", "--accent"],
  ["muted", "--muted"],
  ["destructive", "--destructive"],
  ["border", "--border"],
  ["success", "--success"],
  ["warning", "--warning"],
  ["info", "--info"],
  ["gold-300", "--gold-300"],
  ["gold-600", "--gold-600"],
  ["void", "--void"],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemCatalog() {
  const navigate = useNavigate();
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [motion, setMotion] = useState<"full" | "reduced">("full");

  useEffect(() => {
    applyDensity(density);
    return () => applyDensity("comfortable");
  }, [density]);

  useEffect(() => {
    applyMotion(motion);
    return () => applyMotion("full");
  }, [motion]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="ds-focus ds-target grid h-9 w-9 place-items-center rounded-full border border-border/50 text-muted-foreground"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.28em] text-primary/80">ConsciousOS</p>
            <h1 className="text-xl font-light tracking-tight">Design System</h1>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setDensity(density === "compact" ? "comfortable" : "compact")}
              className="ds-focus rounded-full border border-border/50 px-3 py-1.5 text-[11px] text-muted-foreground hover:text-foreground"
            >
              {density}
            </button>
            <button
              type="button"
              onClick={() => setMotion(motion === "reduced" ? "full" : "reduced")}
              className="ds-focus rounded-full border border-border/50 px-3 py-1.5 text-[11px] text-muted-foreground hover:text-foreground"
            >
              motion · {motion}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Section title="Semantic colours">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {SEMANTIC.map(([name, v]) => (
              <div key={name} className="overflow-hidden rounded-xl border border-border/40">
                <div className="h-16" style={{ background: `hsl(var(${v}))` }} />
                <div className="bg-card/60 px-2 py-1.5">
                  <p className="text-[11px] font-medium">{name}</p>
                  <p className="text-[10px] text-muted-foreground">{v}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Universe accents (18) · data-universe theming">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {Object.entries(UNIVERSE_TOKENS).map(([id, hex]) => (
              <div
                key={id}
                data-universe={id}
                className="rounded-xl border border-border/40 p-2"
                style={{ background: `linear-gradient(140deg, color-mix(in srgb, var(--u-accent) 22%, transparent), transparent)` }}
              >
                <div className="h-8 w-full rounded-lg u-bg" />
                <p className="mt-1.5 text-[11px] font-medium capitalize">{id}</p>
                <p className="text-[10px] text-muted-foreground">{hex}</p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Arcade pages set <code>data-universe</code> and every <code>u-accent / u-soft / u-glow</code> utility follows.
          </p>
        </Section>

        <Section title="Typography">
          <div className="space-y-3">
            <p className="text-display-lg">Consciousness is the only wealth.</p>
            <p className="text-display-sm text-muted-foreground">A quieter interface for a clearer mind.</p>
            <p className="text-eyebrow uppercase text-primary">EYEBROW · 12PX TRACKED</p>
            <p className="text-base">Body text reads at 16px with 1.6 line-height for long-form calm reading.</p>
            <p className="font-editorial text-2xl">Editorial / sacred: Fraunces</p>
          </div>
        </Section>

        <Section title="Spacing scale">
          <div className="space-y-2">
            {[
              ["gutter", "--spacing-gutter"],
              ["section-sm", "--spacing-section-sm"],
              ["section", "--spacing-section"],
              ["section-lg", "--spacing-section-lg"],
              ["section-xl", "--spacing-section-xl"],
            ].map(([label, v]) => (
              <div key={label} className="flex items-center gap-3">
                <span className="w-24 text-[11px] text-muted-foreground">{label}</span>
                <div className="h-2 rounded-full bg-primary/50" style={{ width: `min(100%, var(${v}))` }} />
                <span className="text-[10px] text-muted-foreground">{v}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Radius & elevation">
          <div className="mb-4 flex items-end gap-4">
            {[
              ["base", "--radius-base"],
              ["card", "--radius-card"],
              ["featured", "--radius-featured"],
            ].map(([label, v]) => (
              <div key={label} className="text-center">
                <div className="h-16 w-16 border border-border/60 bg-card" style={{ borderRadius: `var(${v})` }} />
                <p className="mt-1 text-[10px] text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {["--elev-1", "--elev-2", "--elev-3", "--elev-4"].map((v, i) => (
              <div
                key={v}
                className="grid h-20 place-items-center rounded-2xl border border-border/40 bg-card text-[11px] text-muted-foreground"
                style={{ boxShadow: `var(${v})` }}
              >
                elev-{i + 1}
              </div>
            ))}
          </div>
        </Section>

        <Section title="Motion choreography">
          <div className="flex flex-wrap gap-4">
            <div className="ds-rise grid h-20 w-28 place-items-center rounded-2xl border border-border/50 bg-card text-[11px]">ds-rise</div>
            <div className="ds-bloom grid h-20 w-28 place-items-center rounded-2xl border border-border/50 bg-card text-[11px]">ds-bloom</div>
            <div className="ds-breath grid h-20 w-28 place-items-center rounded-2xl border border-border/50 bg-card text-[11px]">ds-breath</div>
            <div className="glass grid h-20 w-28 place-items-center rounded-2xl text-[11px]">glass</div>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Toggle <strong>motion</strong> above to test the reduced-motion fallback.
          </p>
        </Section>

        <Section title="Focus, targets & glass">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="ds-focus ds-target rounded-xl border border-primary/50 bg-primary/15 px-4 text-sm text-foreground">
              Focus me
            </button>
            <button type="button" className="ds-focus rounded-xl border border-border/50 px-4 py-2 text-sm text-muted-foreground">
              Secondary action
            </button>
            <span className="glass rounded-full px-3 py-1.5 text-[11px] text-muted-foreground">glass chip</span>
            <span className="rounded-full border border-destructive/40 bg-destructive/15 px-3 py-1.5 text-[11px] text-destructive">destructive</span>
          </div>
        </Section>

        <p className="pb-10 text-center text-[10px] text-muted-foreground">
          Tokens: generated.css + enhancements.css · Utilities: u-*, ds-*, pt-safe/pb-safe · Theme: data-universe / data-density / data-motion
        </p>
      </main>
    </div>
  );
}
