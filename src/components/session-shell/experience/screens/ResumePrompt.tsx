import { Button } from "@/design-system";

export interface ResumePromptProps {
  title?: string;
  onResume: () => void;
  onStartFresh: () => void;
}

/** Shown when a returning user is within the 30-minute resume window. */
export function ResumePrompt({ title, onResume, onStartFresh }: ResumePromptProps) {
  return (
    <section
      aria-labelledby="resume-title"
      className="mx-auto w-full max-w-md px-4 py-10 text-center"
    >
      <h2
        id="resume-title"
        data-cinematic-heading
        tabIndex={-1}
        className="font-display text-2xl tracking-tight text-foreground outline-none"
      >
        Pick up where you left off?
      </h2>
      {title ? (
        <p className="mt-2 font-serif text-lg text-foreground/85">{title}</p>
      ) : null}
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        The sitting is still open on this device.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button onClick={onResume} className="rounded-full px-6">
          Resume
        </Button>
        <Button variant="ghost" onClick={onStartFresh} className="rounded-full px-6 text-muted-foreground">
          Start fresh
        </Button>
      </div>
    </section>
  );
}
