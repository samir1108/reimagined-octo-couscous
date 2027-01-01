import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Sparkles } from "lucide-react";
import {
  ARCADE_CATEGORIES,
  ARCADE_GAMES,
  MECHANIC_LABEL,
  type ArcadeCategory,
} from "@/games/arcade/catalog";

export default function ArcadeGames() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<ArcadeCategory | "all">("all");

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return ARCADE_GAMES.filter((g) => {
      if (cat !== "all" && g.category !== cat) return false;
      if (!query) return true;
      return (
        g.name.toLowerCase().includes(query) ||
        g.oneLine.toLowerCase().includes(query) ||
        MECHANIC_LABEL[g.mechanic].toLowerCase().includes(query)
      );
    });
  }, [q, cat]);

  return (
    <div className="min-h-screen bg-[#05060a] text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#05060a]/90 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl px-4 pb-5 pt-[calc(0.9rem+env(safe-area-inset-top,0px))] sm:px-6">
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
                {ARCADE_GAMES.length} games. Twelve mechanics.
              </h1>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search games, mechanics…"
                className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 text-sm text-white placeholder-white/30 outline-none transition focus:border-fuchsia-400/40"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ARCADE_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCat(c.id)}
                  className={`rounded-full px-3 py-1.5 text-[11px] transition ${
                    cat === c.id
                      ? "bg-white text-black"
                      : "border border-white/10 bg-white/5 text-white/60 hover:text-white"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {list.length === 0 ? (
          <p className="py-24 text-center text-sm text-white/40">No games match that search.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((g) => {
              const [, accent, bright] = g.palette;
              const best = (() => {
                try {
                  return Number(localStorage.getItem(`arcade-best-${g.id}`) || 0);
                } catch {
                  return 0;
                }
              })();
              return (
                <Link
                  key={g.id}
                  to={`/app/games/${g.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06]"
                >
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-40 blur-2xl transition group-hover:opacity-70"
                    style={{ background: accent }}
                  />
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-xl text-[10px] font-semibold text-black"
                      style={{ background: bright }}
                    >
                      {g.number}
                    </span>
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <span
                          key={i}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: i < g.difficulty ? bright : "rgba(255,255,255,0.12)" }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm font-medium leading-tight">{g.name}</p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/45">{g.oneLine}</p>
                  <div className="mt-3 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-white/35">
                    <Sparkles className="h-3 w-3" style={{ color: bright }} />
                    {MECHANIC_LABEL[g.mechanic]}
                    {best > 0 && <span className="ml-auto normal-case tracking-normal text-white/45">best {best}</span>}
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
