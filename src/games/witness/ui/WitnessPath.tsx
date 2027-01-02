import { useReducer, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import { WITNESS_WORLD_META } from "../worldMeta";
import { LEVELS_PER_WORLD } from "../constants";
import { initialWitnessState, loadProgress, witnessReducer } from "../state";
import { useWitnessReducedMotion } from "../engine";
import { WitnessCanvas } from "../worlds";
import type { WitnessWorldId } from "../types";
import { WorldMap } from "./WorldMap";

export default function WitnessPath() {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(witnessReducer, undefined, () =>
    witnessReducer(initialWitnessState(), { type: "START" }),
  );
  const [progress] = useState(() => loadProgress());
  const reducedMotion = useWitnessReducedMotion();

  const screen = state.screen;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05060a] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 45% at 50% 0%, rgba(201,162,39,0.16), transparent 70%), radial-gradient(45% 40% at 15% 85%, rgba(56,114,214,0.12), transparent 70%)",
        }}
      />

      <header className="relative z-10 mx-auto flex w-full max-w-3xl items-center gap-3 px-5 pb-4 pt-[calc(0.9rem+env(safe-area-inset-top,0px))] sm:px-8">
        <button
          type="button"
          onClick={() => {
            if (screen.name === "worldSelect") navigate("/app/games/witness");
            else if (screen.name === "worldIntro" || screen.name === "levelSelect") {
              dispatch({ type: "EXIT_TO_WORLDS" });
            } else dispatch({ type: "EXIT_TO_LEVELS" });
          }}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/50"
          aria-label="Back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <span className="text-[10px] uppercase tracking-[0.3em] text-amber-200/80">The Path</span>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-3xl px-5 pb-24 sm:px-8">
        {screen.name === "intro" || screen.name === "worldSelect" ? (
          <>
            <h1 className="font-display text-3xl tracking-tight sm:text-4xl">The Path of the Witness</h1>
            <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-white/55">
              Seven worlds open one after another. Each threshold asks you to notice one more thing.
            </p>
            <div className="mt-7">
              <WorldMap
                progress={progress}
                onOpen={(world) => dispatch({ type: "OPEN_WORLD", world })}
              />
            </div>
          </>
        ) : null}

        {screen.name === "worldIntro" ? (
          <>
            <div className="pointer-events-none fixed inset-0 z-0 opacity-70">
              <WitnessCanvas world={screen.world} reducedMotion={reducedMotion} />
            </div>
            <WorldIntro
              world={screen.world}
              onEnter={() => dispatch({ type: "ENTER_WORLD", world: screen.world })}
              onBack={() => dispatch({ type: "EXIT_TO_WORLDS" })}
            />
          </>
        ) : null}

        {screen.name === "levelSelect" ? (
          <LevelList world={screen.world} />
        ) : null}

        {screen.name === "play" || screen.name === "complete" || screen.name === "reflect" ? (
          <p className="mt-10 text-center text-[13px] text-white/50">
            The threshold experience arrives with the gameplay engine.
          </p>
        ) : null}
      </main>
    </div>
  );
}

function WorldIntro({
  world,
  onEnter,
  onBack,
}: {
  world: WitnessWorldId;
  onEnter: () => void;
  onBack: () => void;
}) {
  const meta = WITNESS_WORLD_META[world];
  return (
    <section aria-labelledby="world-intro-title" className="pt-6 text-center">
      <p className="text-[10px] uppercase tracking-[0.3em] text-amber-200/70">World</p>
      <h1 id="world-intro-title" className="mt-2 font-display text-3xl tracking-tight sm:text-4xl">
        {meta.name}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-[14px] italic leading-relaxed text-white/65">{meta.line}</p>
      <p className="mt-6 text-[11px] uppercase tracking-[0.22em] text-white/40">
        {LEVELS_PER_WORLD} thresholds
      </p>
      <div className="mt-8 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-white/15 px-5 py-2.5 text-xs text-white/70 transition hover:bg-white/10"
        >
          Back to the path
        </button>
        <button
          type="button"
          onClick={onEnter}
          className="rounded-full bg-gradient-to-r from-amber-300 to-amber-500 px-6 py-2.5 text-sm font-medium text-black transition hover:brightness-110"
        >
          Enter the world
        </button>
      </div>
    </section>
  );
}

function LevelList({ world }: { world: WitnessWorldId }) {
  const prefix: Record<WitnessWorldId, string> = {
    arrival: "w1",
    garden: "w2",
    sea: "w3",
    maze: "w4",
    mirror: "w5",
    valley: "w6",
    sanctuary: "w7",
  };
  return (
    <section aria-labelledby="levels-title" className="pt-4">
      <h1 id="levels-title" className="font-display text-2xl tracking-tight">
        {WITNESS_WORLD_META[world].name}
      </h1>
      <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
        {Array.from({ length: LEVELS_PER_WORLD }, (_, i) => i + 1).map((n) => (
          <div
            key={n}
            className="grid aspect-square place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-white/60"
          >
            <span className="text-[11px] uppercase tracking-[0.16em] text-white/35">{prefix[world]}</span>
            <span className="font-display text-lg">{String(n).padStart(2, "0")}</span>
            <Lock className="h-3 w-3 text-white/20" aria-hidden />
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-[12px] text-white/45">
        Levels unlock as the worlds are built.
      </p>
    </section>
  );
}
