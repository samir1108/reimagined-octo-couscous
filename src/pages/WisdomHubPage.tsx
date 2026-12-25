import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  AYURVEDA_QUESTIONS,
  DOSHAS,
  KARMIC_REFLECTION_PROMPTS,
  WISDOM_SYSTEMS,
  biorhythm,
  chaldeanNumerology,
  chineseZodiac,
  dailyDraw,
  karmicDebt,
  scoreDoshas,
  westernSunSign,
  type DoshaId,
} from "@/lib/wisdom/systems";

const STATUS_TONE: Record<string, string> = {
  live: "border-primary/50 text-primary",
  new: "border-amber-300/40 text-amber-200/90",
  coming: "border-border/40 text-muted-foreground",
};

function Bar({ label, value }: { label: string; value: number }) {
  const width = Math.min(100, Math.abs(value));
  return (
    <div className="text-xs">
      <div className="flex justify-between text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums">{value > 0 ? `+${value}` : value}</span>
      </div>
      <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-background/60">
        <div className={value >= 0 ? "bg-primary/70" : "bg-amber-300/50"} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export default function WisdomHubPage() {
  const navigate = useNavigate();
  const draw = useMemo(() => dailyDraw(), []);
  const [birth, setBirth] = useState("");
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<Record<string, DoshaId>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem("wisdom:birth-date");
      if (saved) setBirth(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);

  function updateBirth(value: string) {
    setBirth(value);
    try {
      if (value) localStorage.setItem("wisdom:birth-date", value);
    } catch {
      /* ignore */
    }
  }

  const sun = birth ? westernSunSign(birth) : null;
  const zodiac = birth ? chineseZodiac(birth) : null;
  const bio = birth ? biorhythm(birth) : null;
  const debt = birth ? karmicDebt(birth) : null;
  const nameNumber = name.trim().length >= 2 ? chaldeanNumerology(name) : null;

  const answeredCount = Object.keys(answers).length;
  const dosha = answeredCount === AYURVEDA_QUESTIONS.length ? scoreDoshas(Object.values(answers)) : null;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
        <header className="mb-6">
          <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Wisdom &amp; Symbolic Reflection</p>
          <h1 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">Fifteen mirrors, none of them a verdict</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Astrology, numerology, tarot, I Ching, runes, biorhythm and Ayurveda — offered as symbolic reflection
            tools for self-awareness. They are not measurements, predictions, or medical advice.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate("/app/dreams")}
              className="rounded-full border border-border/60 px-3 py-1.5 text-xs text-foreground/80 hover:border-primary/40"
            >
              Dream log →
            </button>
            <button
              type="button"
              onClick={() => navigate("/app/consciousness-map")}
              className="rounded-full border border-border/60 px-3 py-1.5 text-xs text-foreground/80 hover:border-primary/40"
            >
              Consciousness map →
            </button>
          </div>
        </header>

        {/* Today's cards */}
        <section className="mb-6 rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Today's symbolic draw">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Today · {draw.date}</p>
          <h2 className="mt-1 font-serif text-xl">Four mirrors for the day</h2>
          <div className="mt-3 grid gap-2 md:grid-cols-2 lg:grid-cols-4">
            <article className="rounded-xl border border-border/40 bg-background/40 p-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Tarot</p>
              <h3 className="mt-1 text-sm font-medium text-foreground/90">
                {draw.tarot.name}
                {draw.tarot.reversed ? " (reversed)" : ""}
              </h3>
              <p className="mt-1 text-xs text-foreground/80">{draw.tarot.line}</p>
            </article>
            <article className="rounded-xl border border-border/40 bg-background/40 p-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Rune</p>
              <h3 className="mt-1 text-sm font-medium text-foreground/90">{draw.rune.name}</h3>
              <p className="mt-1 text-xs text-foreground/80">{draw.rune.meaning}</p>
            </article>
            <article className="rounded-xl border border-border/40 bg-background/40 p-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">I Ching</p>
              <h3 className="mt-1 text-sm font-medium text-foreground/90">
                {draw.iching.number}. {draw.iching.name}
              </h3>
              <pre className="mt-1 whitespace-pre font-mono text-[11px] leading-tight text-muted-foreground">{draw.iching.lines}</pre>
              <p className="mt-1 text-xs text-foreground/80">{draw.iching.reflection}</p>
            </article>
            <article className="rounded-xl border border-border/40 bg-background/40 p-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Oracle</p>
              <p className="mt-1 text-xs text-foreground/85">{draw.oracle.line}</p>
            </article>
          </div>
          <p className="mt-2 text-[10px] text-muted-foreground">Symbolic reflection only — not predictions.</p>
        </section>

        {/* Birth & name reflections */}
        <section className="mb-6 rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Birth and name reflection">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Birth &amp; name</p>
          <h2 className="mt-1 font-serif text-xl">Western sun · Chinese year · Biorhythm · Life path · Name number</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="text-xs text-muted-foreground">
              Birth date
              <input
                type="date"
                value={birth}
                onChange={(e) => updateBirth(e.target.value)}
                className="ml-2 rounded-xl border border-border/60 bg-background/60 px-3 py-1.5 text-sm text-foreground"
              />
            </label>
            <label className="text-xs text-muted-foreground">
              Name (Chaldean)
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="ml-2 rounded-xl border border-border/60 bg-background/60 px-3 py-1.5 text-sm text-foreground"
              />
            </label>
          </div>
          {(sun || zodiac || bio || debt || nameNumber) && (
            <div className="mt-3 grid gap-2 md:grid-cols-2 lg:grid-cols-3">
              {sun && (
                <article className="rounded-xl border border-border/40 bg-background/40 p-3">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Western — sun sign</p>
                  <h3 className="mt-1 text-sm font-medium text-foreground/90">{sun.sign}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{sun.element} · {sun.modality}</p>
                </article>
              )}
              {zodiac && (
                <article className="rounded-xl border border-border/40 bg-background/40 p-3">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Chinese — zodiac year</p>
                  <h3 className="mt-1 text-sm font-medium text-foreground/90">{zodiac.element} {zodiac.animal}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{zodiac.polarity} year</p>
                </article>
              )}
              {debt && (
                <article className="rounded-xl border border-border/40 bg-background/40 p-3">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Life path</p>
                  <h3 className="mt-1 text-sm font-medium text-foreground/90">
                    {debt.lifePath}
                    {debt.debt ? ` · debt ${debt.debt}` : ""}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">{debt.note}</p>
                </article>
              )}
              {nameNumber && (
                <article className="rounded-xl border border-border/40 bg-background/40 p-3">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Chaldean — name number</p>
                  <h3 className="mt-1 text-sm font-medium text-foreground/90">
                    {nameNumber.single} <span className="text-muted-foreground">(compound {nameNumber.compound})</span>
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">{nameNumber.note}</p>
                </article>
              )}
              {bio && (
                <article className="rounded-xl border border-border/40 bg-background/40 p-3">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Biorhythm · day {bio.daysAlive.toLocaleString()}</p>
                  <div className="mt-2 space-y-2">
                    <Bar label="Physical (23d)" value={bio.physical} />
                    <Bar label="Emotional (28d)" value={bio.emotional} />
                    <Bar label="Intellectual (33d)" value={bio.intellectual} />
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">Most active: {bio.dominant}</p>
                </article>
              )}
            </div>
          )}
        </section>

        {/* Ayurveda quiz */}
        <section className="mb-6 rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Ayurveda dosha reflection">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Ayurveda · dosha reflection</p>
          <h2 className="mt-1 font-serif text-xl">Six questions, three qualities</h2>
          <div className="mt-3 space-y-3">
            {AYURVEDA_QUESTIONS.map((q, qi) => (
              <div key={q.id} className="rounded-xl border border-border/40 bg-background/40 p-3">
                <p className="text-xs text-foreground/90">
                  {qi + 1}. {q.prompt}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt.dosha;
                    return (
                      <button
                        key={`${q.id}-${opt.dosha}`}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.dosha }))}
                        className={`rounded-full border px-3 py-1 text-[11px] transition ${
                          selected
                            ? "border-primary/60 bg-primary/15 text-foreground"
                            : "border-border/50 text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          {dosha ? (
            <div className="mt-3 rounded-xl border border-primary/40 bg-primary/5 p-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-primary">Reflection result</p>
              <h3 className="mt-1 font-serif text-lg">{dosha.label}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {DOSHAS[dosha.dominant].elements} — {DOSHAS[dosha.dominant].qualities}
              </p>
              <p className="mt-2 text-xs text-foreground/85">
                Balancing notes: {dosha.balance.join(" · ")}
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">{dosha.note}</p>
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="mt-2 rounded-full border border-border/60 px-3 py-1 text-[11px] text-foreground/80"
              >
                Retake
              </button>
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">
              Answered {answeredCount} of {AYURVEDA_QUESTIONS.length} — answer all six to see the reflection.
            </p>
          )}
        </section>

        {/* Reflection prompts */}
        <section className="mb-6 rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="Karmic pattern reflection">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Karmic pattern reflection</p>
          <ul className="mt-2 space-y-1 text-sm text-foreground/85">
            {KARMIC_REFLECTION_PROMPTS.map((p) => (
              <li key={p}>· {p}</li>
            ))}
          </ul>
        </section>

        {/* All systems */}
        <section className="rounded-2xl border border-border/50 bg-card/60 p-4" aria-label="All fifteen wisdom systems">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">The fifteen systems</p>
              <h2 className="mt-1 font-serif text-xl">What is live, what is new, what is still coming</h2>
            </div>
          </div>
          <div className="mt-3 grid gap-2 md:grid-cols-2 lg:grid-cols-3">
            {WISDOM_SYSTEMS.map((s, i) => (
              <article key={s.id} className="rounded-xl border border-border/40 bg-background/40 p-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs font-medium text-foreground/90">
                    {i + 1}. {s.name}
                  </h3>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${STATUS_TONE[s.status]}`}>
                    {s.status === "coming" ? "coming" : s.status === "new" ? "new" : "live"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  {s.origin} — {s.purpose}
                </p>
              </article>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Vedic astrology and Pythagorean numerology live in Birth Insights; Human Design and Gene Keys are marked
            coming — not faked.
          </p>
        </section>
      </div>
    </main>
  );
}
