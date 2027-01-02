import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, Lock, Sparkles } from "lucide-react";
import { WITNESS_WORLDS } from "../constants";
import { WITNESS_WORLD_META } from "../worldMeta";

export default function WitnessEntry() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05060a] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(201,162,39,0.22), transparent 70%), radial-gradient(50% 45% at 88% 78%, rgba(56,114,214,0.16), transparent 70%)",
        }}
      />

      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center gap-3 px-5 pb-4 pt-[calc(0.9rem+env(safe-area-inset-top,0px))] sm:px-8">
        <button
          type="button"
          onClick={() => navigate("/app/games")}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/50"
          aria-label="Back to games"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <span className="text-[10px] uppercase tracking-[0.3em] text-amber-200/80">ConsciousOS Original</span>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-4xl px-5 pb-24 sm:px-8">
        <section className="text-center">
          <p className="text-[10px] uppercase tracking-[0.34em] text-amber-200/70">Game 01 / 11</p>
          <h1 className="mt-3 font-display text-[42px] leading-[1.02] tracking-tight sm:text-[64px]">
            THE WITNESS
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[15px] italic leading-relaxed text-white/70">
            Learn to See Without Becoming Everything You See.
          </p>
          <p className="mx-auto mt-5 max-w-xl text-[13px] leading-relaxed text-white/55">
            Seven worlds. Twelve ways of noticing. A path built around one skill — observing what moves
            in you without chasing it.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate("/app/games/witness/path")}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 px-7 py-3.5 text-sm font-medium text-black shadow-[0_20px_70px_-25px_rgba(251,191,36,0.7)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <Eye className="h-4 w-4" aria-hidden />
              Enter the path
            </button>
            <Link
              to="/app/arcade"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-xs text-white/70 transition hover:bg-white/10"
            >
              Back to the arcade
            </Link>
          </div>
        </section>

        <section aria-labelledby="witness-worlds" className="mt-14">
          <h2 id="witness-worlds" className="text-center text-[10px] uppercase tracking-[0.3em] text-white/45">
            The seven worlds
          </h2>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {WITNESS_WORLDS.map((id, i) => {
              const meta = WITNESS_WORLD_META[id];
              const first = i === 0;
              return (
                <li
                  key={id}
                  className={`rounded-2xl border p-4 ${
                    first ? "border-amber-300/30 bg-amber-300/[0.06]" : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] uppercase tracking-[0.22em] text-white/40">
                      0{i + 1}
                    </span>
                    {first ? (
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-white/25" aria-label="Locked until earlier worlds are complete" />
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-lg tracking-tight">{meta.name}</h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-white/50">{meta.line}</p>
                </li>
              );
            })}
          </ol>
        </section>
      </main>
    </div>
  );
}
