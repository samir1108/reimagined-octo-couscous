import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { cinematicSound } from "@/lib/session-shell/experience/audio/soundEngine";

/**
 * Always-visible sound toggle for the cinematic flow.
 * Makes changes only from the click gesture (after a finger lifts on touch),
 * and remembers the mute choice.
 */
export function SoundToggle({ className }: { className?: string }) {
  const [muted, setMuted] = useState(() => cinematicSound.muted);

  const toggle = () => {
    const next = !muted;
    setMuted(next);
    cinematicSound.setMuted(next);
    if (!next) cinematicSound.unlock();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={muted ? "Turn sound on" : "Mute sound"}
      aria-pressed={muted}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full border border-border/40 bg-background/60 text-foreground/80 backdrop-blur transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        className,
      )}
    >
      {muted ? <VolumeX className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />}
    </button>
  );
}
