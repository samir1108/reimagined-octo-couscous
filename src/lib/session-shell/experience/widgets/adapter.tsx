import { Component, useCallback, useRef, type ComponentType, type ReactNode } from "react";
import { Button } from "@/design-system";
import type { StepTemplate, CinematicStepKind } from "../types";
import type { WidgetEvent } from "@/lib/session-shell/widgets-v2/types";
import { getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import { WidgetHost } from "@/components/session-shell/widgets-v2/WidgetHost";

/** Contract every cinematic step widget fulfils. */
export interface CinematicWidgetHostProps {
  step: StepTemplate & { widgetId: string };
  paused: boolean;
  reducedMotion: boolean;
  onProgress?: (fraction: number) => void;
  onComplete: () => void;
  onSkip: () => void;
}

export interface WidgetRegistryEntry {
  widgetId: string;
  kind: CinematicStepKind;
  Adapter: ComponentType<CinematicWidgetHostProps>;
  supportsPause: boolean;
  collectsPrivateText: boolean;
}

/** Catches errors thrown by the adapter/widget layer and offers honest recovery. */
class AdapterErrorBoundary extends Component<
  { resetKey: string; onSkip: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: { resetKey: string }) {
    if (previous.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="space-y-3">
        <p className="rounded-2xl border border-dashed border-border/40 px-3 py-4 text-sm text-muted-foreground">
          This step could not be drawn. The sitting is still yours — try once more or move on.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={this.props.onSkip} className="rounded-full text-muted-foreground">
            Skip this step
          </Button>
          <Button onClick={() => this.setState({ failed: false })} className="rounded-full">
            Try again
          </Button>
        </div>
      </div>
    );
  }
}

/**
 * Thin adapter around Widgets V2.
 * - Translates step props into the widget contract; widgets keep saving their own data.
 * - `onComplete` fires once, no matter how many times the widget emits complete.
 * - Works for every catalog widget without rewriting widget logic.
 */
export function CinematicWidgetAdapter({
  step,
  paused,
  reducedMotion,
  onComplete,
  onSkip,
}: CinematicWidgetHostProps) {
  const def = getWidgetDef(step.widgetId);
  const completedRef = useRef(false);

  const handleEvent = useCallback(
    (event: WidgetEvent) => {
      if (event.type === "complete") {
        if (completedRef.current) return;
        completedRef.current = true;
        onComplete();
        return;
      }
      if (event.type === "skip") onSkip();
    },
    [onComplete, onSkip],
  );

  if (!def) {
    return (
      <div className="space-y-3" data-missing-widget={step.widgetId}>
        <p className="rounded-2xl border border-dashed border-border/40 px-3 py-4 text-sm text-muted-foreground">
          This practice is not available right now. You can skip this step and continue.
        </p>
        <div className="flex justify-end">
          <Button variant="ghost" onClick={onSkip} className="rounded-full text-muted-foreground">
            Skip this step
          </Button>
        </div>
      </div>
    );
  }

  return (
    <AdapterErrorBoundary resetKey={step.widgetId} onSkip={onSkip}>
      <div
        data-paused={paused ? "true" : "false"}
        aria-hidden={paused || undefined}
        className={paused ? "pointer-events-none select-none opacity-45 transition-opacity" : "transition-opacity"}
      >
        <WidgetHost
          def={def}
          onEvent={handleEvent}
          events={[]}
          compact={false}
          embedded={false}
          chrome={false}
        />
      </div>
      {paused ? (
        <p role="status" className="mt-2 text-center text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          Paused{reducedMotion ? "" : " — resume when ready"}
        </p>
      ) : null}
    </AdapterErrorBoundary>
  );
}
