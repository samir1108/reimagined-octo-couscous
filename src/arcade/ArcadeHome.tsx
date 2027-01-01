import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { applyUniverse, clearUniverse } from "@/design-system/universeTheme";
import { ArrowLeft, Search, Sparkles } from "lucide-react";
import { ALL_GAMES, GAMES_BY_UNIVERSE, UNIVERSES, UNIVERSE_BY_ID } from "./catalog";
import { hasArcadeImpl } from "./games/impls";
import { getProgress } from "./kernel/types";

export default function ArcadeHome() {
  const navigate = useNavigate();
  const [uid, setUid] = useState(UNIVERSES[0].id);
  const [q, setQ] = useState("");
  const uni = UNIVERSE_BY_ID[uid];

  useEffect(() => {
    applyUniverse(uid);
    return () => clearUniverse();
  }, [uid]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return GAMES_BY_UNIVERSE[uid] || [];
    return ALL_GAMES.filter(
      (g) =>
        g.name.toLowerCase().includes(query) ||
        g.fantasy.toLowerCase().includes(query) ||
        g.universeName.toLowerCase().includes(query) ||
        g.verb.toLowerCase().includes(query),
    );
  }, [uid, q]);

  const searching = q.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#05060a] text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#05060a]/90 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl px-4 pb-4 pt-[calc(0.9rem+env(safe-area-inset-top,0px))] sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/app/games")}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10"
              aria-label="Back to games"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.28em] text-fuchsia-300/80">Conscious Arcade</p>
              <h1 className="text-2xl font-light tracking-tight sm:text-3xl">
                {ALL_GAMES.length} games · {UNIVERSES.length} universes
              </h1>
            </div>
          </div>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search all 450 games, faculties, verbs…"
              className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 text-sm text-white placeholder-white/30 outline-none transition focus:border-fuchsia-400/40"
            />
          </div>

          {!searching && (
            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
              {UNIVERSES.map((u) => {
                const on = u.id === uid;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUid(u.id)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] transition ${
                      on ? "text-black" : "border border-white/10 bg-white/5 text-white/60 hover:text-white"
                    }`}
                    style={on ? { background: u.color } : undefined}
                  >
                    {u.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {!searching && uni && (
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-light">{uni.name}</h2>
              <p className="text-xs text-white/40">{uni.faculty} · {GAMES_BY_UNIVERSE[uid]?.length || 0} games</p>
            </div>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: uni.color }} />
          </div>
        )}

        {results.length === 0 ? (
          <p className="py-24 text-center text-sm text-white/40">No games match that search.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((g) => {
              const u = UNIVERSE_BY_ID[g.universe];
              const accent = u?.color || "#a78bfa";
              const prog = g.number <= 450 ? getProgress(g.id) : { best: 0, stars: 0 };
              const playable = hasArcadeImpl(g.id);
              return (
                <Link
                  key={g.id}
                  to={`/app/arcade/${g.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06]"
                >
                  <div
                    className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-35 blur-2xl transition group-hover:opacity-65"
                    style={{ background: accent }}
                  />
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-xl text-[10px] font-semibold text-black"
                      style={{ background: accent }}
                    >
                      {g.number}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] ${
                        playable ? "bg-emerald-400/15 text-emerald-300" : "bg-white/5 text-white/35"
                      }`}
                    >
                      {playable ? "playable" : "in build"}
                    </span>
                  </div>
                  <p className="text-sm font-medium leading-tight">{g.name}</p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/45">{g.fantasy}</p>
                  <div className="mt-3 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-white/35">
                    <Sparkles className="h-3 w-3" style={{ color: accent }} />
                    {u?.name}
                    <span className="ml-auto normal-case tracking-normal text-white/45">{g.mode}</span>
                    {prog.best > 0 && (
                      <span className="normal-case tracking-normal text-white/45">· best {prog.best}</span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
