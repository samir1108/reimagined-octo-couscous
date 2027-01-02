import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const GAME_URLS: Record<string, string> = {
  "karma-yoga": "/games/karma-yoga/index.html",
};

export default function GameLibraryPlayer() {
  const { gameId = "" } = useParams();
  const navigate = useNavigate();
  const src = GAME_URLS[gameId];

  if (!src) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center gap-3">
        <p className="text-sm text-muted-foreground">This game is not in the library yet.</p>
        <button
          type="button"
          onClick={() => navigate("/app/library-games")}
          className="text-xs font-display text-primary hover:underline"
        >
          Back to Library
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 bg-[#0a0806]">
      <iframe
        src={src}
        title={gameId}
        className="h-full w-full border-0"
        allow="autoplay; fullscreen"
      />
      <button
        type="button"
        onClick={() => navigate("/app/library-games")}
        aria-label="Back to Library"
        className="absolute left-3 top-3 z-50 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[11px] font-display uppercase tracking-wider text-white/85 backdrop-blur transition-colors hover:border-primary/60 hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Library
      </button>
    </div>
  );
}
