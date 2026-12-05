"use client";
import { motion } from "framer-motion";
import { Button } from "@/design-system";
import HomeOrb from "@/components/orb/HomeOrb";
import type { PreflightIssue, PreflightRepair } from "@/lib/session-shell/preflight";

/**
 * The repair card. A sitting that fails preflight is shown honestly, with the
 * least invasive repair first — never silently replaced, never a dead screen.
 */
export function PreflightCard({
  issues,
  repairs,
  onRepair,
  onHome,
  busy,
}: {
  issues: PreflightIssue[];
  repairs: PreflightRepair[];
  onRepair: (repair: PreflightRepair) => void;
  onHome: () => void;
  busy?: boolean;
}) {
  const errors = issues.filter((issue) => issue.severity === "error");
  const shown = (errors.length > 0 ? errors : issues).slice(0, 4);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-6 bg-background px-6 text-center">
      <div className="h-24 w-24">
        <HomeOrb className="h-full w-full" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md space-y-2"
      >
        <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">The sitting did not hold</p>
        <h2 className="font-display text-xl font-light tracking-tight text-foreground">Something needs adjusting</h2>
        <ul className="space-y-1.5 pt-2 text-left" aria-live="polite">
          {shown.map((issue, index) => (
            <li key={`${issue.code}-${index}`} className="text-sm leading-relaxed text-foreground/85">
              {issue.message}
            </li>
          ))}
        </ul>
        <p className="pt-1 text-xs leading-relaxed text-muted-foreground/75">
          Nothing is lost. Choose a repair and the sitting recomposes.
        </p>
      </motion.div>
      <div className="flex w-full max-w-md flex-col gap-2">
        {repairs.slice(0, 2).map((repair) => (
          <Button key={repair.id} onClick={() => onRepair(repair)} disabled={busy} className="w-full rounded-full">
            {repair.label}
          </Button>
        ))}
        <Button variant="ghost" onClick={onHome} className="w-full rounded-full text-muted-foreground">
          Back Home
        </Button>
      </div>
    </div>
  );
}