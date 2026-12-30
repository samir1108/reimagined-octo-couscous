interface WritingPromptProps {
  prompt: string;
  value: string;
  onChange: (value: string) => void;
}

export function WritingPrompt({ prompt, value, onChange }: WritingPromptProps) {
  return (
    <div className="rounded-2xl border border-border/40 bg-background/40 p-4">
      <p className="text-xs text-muted-foreground">{prompt}</p>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        placeholder="Your observation..."
        className="mt-3 w-full resize-none rounded-xl border border-border/40 bg-background/60 p-3 text-sm text-foreground outline-none focus:border-primary/50"
      />
    </div>
  );
}
