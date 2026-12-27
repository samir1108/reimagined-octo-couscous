import { useEffect, useState } from "react";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "widgetv2:onboarding:seen";

export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}

export function markOnboardingSeen(): void {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // ignore
  }
}

const STEPS = [
  {
    title: "Browse the catalog",
    body: "206 atomic widgets across 17 families. Search or filter by family; every widget declares its slots, intensity, and aftercare.",
  },
  {
    title: "Preview and practice",
    body: "Select a widget to render it live. Complete it and watch the event stream and ledger update. Drafts autosave if you step away.",
  },
  {
    title: "Run a sitting",
    body: "Start a 5-step sitting to chain arrival → breath → write → seal → summary. Aftercare suggestions appear after each step.",
  },
];

export function WidgetOnboarding() {
  const [open, setOpen] = useState(!hasSeenOnboarding());
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        markOnboardingSeen();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/70 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Widget studio tour">
      <div className="w-full max-w-md rounded-3xl border border-border/40 bg-card/95 p-6 shadow-2xl">
        <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
          Step {step + 1} of {STEPS.length}
        </p>
        <h2 className="mt-2 font-display text-xl text-foreground">{current.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{current.body}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              markOnboardingSeen();
              setOpen(false);
            }}
            className="text-[11px] text-muted-foreground underline-offset-2 hover:underline"
          >
            Skip tour
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setStep((value) => value - 1)} className="rounded-full">
                Back
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => {
                if (last) {
                  markOnboardingSeen();
                  setOpen(false);
                } else {
                  setStep((value) => value + 1);
                }
              }}
              className="rounded-full"
            >
              {last ? "Finish" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
