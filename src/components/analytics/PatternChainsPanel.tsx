import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { chainsForLoops, type PatternNodeKind } from "@/lib/intelligence/patternGraph";

const spring = { type: "spring", stiffness: 300, damping: 30 } as const;

const NODE_LABEL: Record<PatternNodeKind, string> = {
  trigger: "Trigger",
  story: "The story",
  manifestation: "Shows as",
  noticing: "You notice",
  intervention: "The way out",
};

/**
 * How your strongest patterns run — the HISE pattern graph, rendered.
 *
 * Takes the catalog loop ids the reader carries (already on this layer) and
 * traces each one's chain from trigger to way out. Renders nothing when
 * there is nothing detected: an empty panel would be decoration, and the
 * closing hypothesis is labelled as one, every time.
 */
export function PatternChainsPanel({ loopIds }: { loopIds: string[] }) {
  const { chains } = chainsForLoops(loopIds);
  if (chains.length === 0) return null;

  const shown = chains.slice(0, 3);

  return (
    <motion.section
      className="space-y-3"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay: 0.06 }}
      aria-label="How your strongest patterns run"
    >
      <div>
        <h3 className="font-display font-semibold text-foreground text-sm">How your strongest patterns run</h3>
        <p className="text-[11px] text-muted-foreground font-body mt-0.5">
          Each loop traced from its trigger to its way out. The closing line is a hypothesis to explore — not a verdict.
        </p>
      </div>

      {shown.map((chain) => (
        <div key={chain.loopId} className="glass-card rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-display font-semibold text-foreground">{chain.name}</p>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize shrink-0">
              {chain.severity} · {chain.dimension}
            </span>
          </div>

          <ol className="space-y-1.5">
            {chain.nodes.map((node, i) => (
              <li key={node.kind}>
                <div className="flex items-baseline gap-2.5">
                  <span className="w-24 shrink-0 text-[10px] uppercase tracking-wide text-muted-foreground font-body">
                    {NODE_LABEL[node.kind]}
                  </span>
                  <span className="text-xs text-foreground/90 font-body">
                    {node.label || "—"}
                    {node.alsoCount ? (
                      <span className="text-muted-foreground"> +{node.alsoCount} more</span>
                    ) : null}
                  </span>
                </div>
                {i < chain.nodes.length - 1 && (
                  <ArrowDown className="w-3 h-3 text-muted-foreground/60 ml-24 mt-0.5" aria-hidden />
                )}
              </li>
            ))}
          </ol>

          <p className="text-[11px] text-muted-foreground font-body italic border-t border-border/40 pt-2">
            {chain.hypothesis}
          </p>
        </div>
      ))}

      {chains.length > shown.length && (
        <p className="text-[11px] text-muted-foreground font-body">
          +{chains.length - shown.length} more pattern{chains.length - shown.length === 1 ? "" : "s"} in your list below.
        </p>
      )}
    </motion.section>
  );
}
