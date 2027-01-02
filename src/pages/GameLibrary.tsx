import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Clock, Layers, Play } from "lucide-react";
import { GAME_LIBRARY } from "@/lib/gameLibrary/catalog";

export default function GameLibrary() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl pb-12 lg:max-w-5xl">
      <div className="pt-4 mb-6">
        <p className="text-[10px] font-display uppercase tracking-[0.35em] text-primary/70 mb-2">
          Interactive
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">Library</h1>
        <p className="text-sm text-muted-foreground font-body max-w-xl mt-1">
          Story-games of the inner life. Step into a role, make a choice, watch what the choice makes of you.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {GAME_LIBRARY.map((game, i) => {
          const live = game.status === "live";
          return (
            <motion.button
              key={game.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 6) * 0.04, duration: 0.35 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              disabled={!live}
              onClick={() => live && navigate(`/app/library-games/${game.id}`)}
              className="group w-full text-left disabled:cursor-not-allowed"
              aria-label={`${game.title} — ${game.tagline}`}
            >
              <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-b from-card via-card to-background shadow-sm transition-all duration-300 group-hover:border-primary/50 group-hover:shadow-primary/10 group-hover:shadow-lg">
                <div
                  className="relative flex h-40 items-center justify-center overflow-hidden"
                  style={{
                    background: `radial-gradient(ellipse at 50% 35%, ${game.accent}33 0%, rgba(10,8,6,0.92) 70%)`,
                  }}
                >
                  <div
                    className="font-display text-[86px] leading-none transition-transform duration-700 group-hover:scale-110"
                    style={{ color: game.accent, opacity: 0.55, textShadow: `0 0 40px ${game.accent}66` }}
                  >
                    {game.glyph}
                  </div>
                  <div
                    className="absolute bottom-0 left-4 text-lg tracking-[0.25em]"
                    style={{ color: game.accent, opacity: 0.7 }}
                  >
                    {game.sanskrit}
                  </div>
                  <div className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[9px] uppercase tracking-wider text-white/80 backdrop-blur">
                    {live ? `${game.chapters} chapters` : "Coming soon"}
                  </div>
                  <div className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-primary/90 opacity-0 shadow-lg transition-opacity duration-300 group-hover:opacity-100">
                    <Play className="ml-0.5 h-4 w-4 fill-current text-primary-foreground" />
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                      {game.title}
                    </h2>
                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/40 transition-colors group-hover:text-primary" />
                  </div>
                  <p className="mt-0.5 text-[11px] font-display uppercase tracking-[0.18em] text-primary/70">
                    {game.tagline}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{game.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted/50 px-2 py-0.5 text-[10px] text-muted-foreground">
                      <Layers className="h-3 w-3" /> {game.chapters} chapters
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted/50 px-2 py-0.5 text-[10px] text-muted-foreground">
                      <Clock className="h-3 w-3" /> ~{game.minutes} min
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted/50 px-2 py-0.5 text-[10px] text-muted-foreground">
                      Choice · Verse · Reflection
                    </span>
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
