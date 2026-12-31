import { Component, type ReactNode } from "react";

interface PracticeErrorBoundaryProps {
  children: ReactNode;
}

interface PracticeErrorBoundaryState {
  hasError: boolean;
}

export class PracticeErrorBoundary extends Component<
  PracticeErrorBoundaryProps,
  PracticeErrorBoundaryState
> {
  state: PracticeErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): PracticeErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[practice] render error", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border/40 bg-card/35 p-8 text-center">
          <p className="font-display text-base font-semibold text-foreground">
            The practice library could not load.
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            Your evidence is safe. Try again or reload the page.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="rounded-full border border-primary/50 bg-primary/15 px-4 py-2 text-xs text-primary transition-colors hover:bg-primary/25"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
