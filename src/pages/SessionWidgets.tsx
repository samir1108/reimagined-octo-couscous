import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/design-system";
import { WidgetStudio } from "@/components/session-shell/widgets-v2/WidgetStudio";
import { WIDGETS } from "@/lib/session-shell/widgets-v2/catalog";
import { FAMILY_META } from "@/lib/session-shell/widgets-v2/types";

export default function SessionWidgets() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-6xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/app")}
              className="-ml-2 mb-2 rounded-full text-muted-foreground"
            >
              <ArrowLeft className="mr-1 h-3.5 w-3.5" /> Home
            </Button>
            <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Session Shell · v2</p>
            <h1 className="mt-1 font-serif text-3xl tracking-tight sm:text-4xl">Widget Studio</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {WIDGETS.length} atomic widgets across {Object.keys(FAMILY_META).length} families. Parameters replace copies: one breath orb, not
              thirty day-part variants. Each widget declares its slots, intensity, needs, and aftercare.
            </p>
          </div>
        </div>

        <WidgetStudio />
      </div>
    </div>
  );
}
