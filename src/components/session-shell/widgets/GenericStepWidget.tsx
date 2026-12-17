/**
 * GenericStepWidget.tsx - Fixed figure case
 */

const figureBlock = block as { figure: string; tint?: string; caption?: string };
const Fig = getFigure(figureBlock.figure);
if (!Fig) return null;

return (
  <figure className="flex flex-col items-center gap-2 rounded-2xl border border-border/20 bg-card/40 px-3 py-2">
    <Fig progress={Math.min(1, (index + 1) / blocks.length)} active={index !== blocks.length - 1} tint={figureBlock.tint ?? "#d4a94e"} />
    {figureBlock.caption && (
      <figcaption className="text-[0.68rem] italic text-muted-foreground/70 font-body">{figureBlock.caption}</figcaption>
    )}
  </figure>
);