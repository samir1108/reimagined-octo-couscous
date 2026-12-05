// ============================================================
// LIFE V1 — Life Map
// The persistent knowledge graph rendered on canvas. Nodes are
// people, events, memories, thoughts, beliefs, decisions, places,
// patterns, discoveries. AI-proposed edges carry provenance and
// confidence; the user can confirm or reject each edge.
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Sparkles, Target, Users, ZoomIn, ZoomOut } from "lucide-react";
import { Body } from "@/design-system";
import {
  useLifeGraphEdges,
  useLifeGraphNodes,
} from "@/hooks/useLife";
import { setEdgeState } from "@/lib/life/graphService";
import { LIFE_NODE_TYPES, type LifeNodeType } from "@/lib/life/types";
import { LifeSectionLabel, LifeShell, confidenceWord } from "@/components/life/LifeShell";

interface GNode {
  id: string;
  type: LifeNodeType;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  mentions: number;
  confidence: number;
  entryId: string | null;
}

interface GEdge {
  id: string;
  source: string;
  target: string;
  relation: string;
  relationKind: string;
  explanation: string | null;
  confidence: number;
  provenance: string;
  userState: string;
}

export default function LifeMap() {
  const { data: nodes = [] } = useLifeGraphNodes();
  const { data: edges = [] } = useLifeGraphEdges();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sim, setSim] = useState<{ nodes: GNode[]; edges: GEdge[] }>({ nodes: [], edges: [] });
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [selected, setSelected] = useState<GNode | null>(null);
  const [selectedEdges, setSelectedEdges] = useState<GEdge[]>([]);
  const [aiOnly, setAiOnly] = useState(true);

  // Build the simulation graph from real rows.
  useEffect(() => {
    if (nodes.length === 0) {
      setSim({ nodes: [], edges: [] });
      return;
    }
    const visibleEdges = aiOnly ? edges.filter((e) => e.provenance === "ai") : edges;

    const gNodes: GNode[] = nodes.slice(0, 140).map((node, i) => {
      const angle = (i / Math.max(nodes.length, 1)) * Math.PI * 2;
      const radius = 140 + (i % 5) * 42;
      return {
        id: node.id,
        type: node.node_type,
        label: node.label,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
        r: 5 + Math.min(node.mention_count, 10),
        mentions: node.mention_count,
        confidence: node.confidence,
        entryId: node.entry_id,
      };
    });

    const ids = new Set(gNodes.map((n) => n.id));
    const gEdges: GEdge[] = visibleEdges
      .filter((edge) => ids.has(edge.from_node) && ids.has(edge.to_node))
      .map((edge) => ({
        id: edge.id,
        source: edge.from_node,
        target: edge.to_node,
        relation: edge.relation,
        relationKind: edge.relation_kind,
        explanation: edge.explanation,
        confidence: edge.confidence,
        provenance: edge.provenance,
        userState: edge.user_state,
      }));

    setSim({ nodes: gNodes, edges: gEdges });
  }, [nodes, edges, aiOnly]);

  // Force-directed layout + render loop.
  useEffect(() => {
    let raf = 0;
    const step = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const width = canvas.offsetWidth || 800;
      const height = canvas.offsetHeight || 560;
      const cx = width / 2;
      const cy = height / 2;
      const list = sim.nodes;

      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i];
          const b = list[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 5200 / (dist * dist);
          a.vx += (dx / dist) * force;
          a.vy += (dy / dist) * force;
          b.vx -= (dx / dist) * force;
          b.vy -= (dy / dist) * force;
        }
      }

      const byId = new Map(list.map((n) => [n.id, n]));
      for (const edge of sim.edges) {
        const s = byId.get(edge.source);
        const t = byId.get(edge.target);
        if (!s || !t) continue;
        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 120) * 0.022 * edge.confidence;
        s.vx += (dx / dist) * force;
        s.vy += (dy / dist) * force;
        t.vx -= (dx / dist) * force;
        t.vy -= (dy / dist) * force;
      }

      for (const node of list) {
        node.vx += (cx - node.x) * 0.004;
        node.vy += (cy - node.y) * 0.004;
        node.vx *= 0.84;
        node.vy *= 0.84;
        node.x += node.vx;
        node.y += node.vy;
      }

      const ctx = canvas.getContext("2d");
      if (ctx) {
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== canvas.offsetWidth * dpr) {
          canvas.width = canvas.offsetWidth * dpr;
          canvas.height = canvas.offsetHeight * dpr;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.save();
        ctx.translate(width / 2 + transform.x, height / 2 + transform.y);
        ctx.scale(transform.scale, transform.scale);

        const map = new Map(list.map((n) => [n.id, n]));
        for (const edge of sim.edges) {
          const s = map.get(edge.source);
          const t = map.get(edge.target);
          if (!s || !t) continue;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(t.x, t.y);
          ctx.strokeStyle =
            edge.userState === "confirmed"
              ? "rgba(52,211,153,0.45)"
              : edge.userState === "dismissed"
                ? "rgba(120,120,120,0.15)"
                : `rgba(200,190,170,${0.16 + edge.confidence * 0.22})`;
          ctx.lineWidth = edge.relationKind === "causal" ? 1.4 : 0.8;
          if (edge.relationKind === "temporal") ctx.setLineDash([3, 3]);
          else ctx.setLineDash([]);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        for (const node of list) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
          ctx.fillStyle = LIFE_NODE_TYPES[node.type]?.color ?? "#fbbf24";
          ctx.globalAlpha = node.confidence;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "rgba(255,255,255,0.22)";
          ctx.lineWidth = 0.8;
          ctx.stroke();

          if (transform.scale > 0.55) {
            ctx.fillStyle = "rgba(240,238,232,0.82)";
            ctx.font = "10px system-ui";
            ctx.textAlign = "center";
            ctx.fillText(node.label.slice(0, 26), node.x, node.y - node.r - 5);
          }
        }

        if (selected) {
          ctx.beginPath();
          ctx.arc(selected.x, selected.y, selected.r + 5, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(251,191,36,0.9)";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [sim, transform, selected]);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left - (rect.width / 2 + transform.x)) / transform.scale;
      const y = (event.clientY - rect.top - (rect.height / 2 + transform.y)) / transform.scale;
      let best: GNode | null = null;
      let bestDist = Infinity;
      for (const node of sim.nodes) {
        const dist = Math.hypot(node.x - x, node.y - y);
        if (dist < node.r + 8 && dist < bestDist) {
          best = node;
          bestDist = dist;
        }
      }
      setSelected(best);
      setSelectedEdges(best ? sim.edges.filter((e) => e.source === best.id || e.target === best.id) : []);
    },
    [sim, transform],
  );

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const legend = useMemo(() => {
    const counts = new Map<string, number>();
    for (const node of nodes) counts.set(node.node_type, (counts.get(node.node_type) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [nodes]);

  return (
    <LifeShell title="Life Map" eyebrow="Your connected inner world">
      {nodes.length === 0 ? (
        <div className="py-14 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-muted-foreground/30" />
          <p className="mt-3 font-sacred text-[0.95rem] italic leading-relaxed text-muted-foreground/80">
            Your map grows from what you write.
          </p>
          <Body size="sm" color="muted" className="mx-auto mt-2 max-w-sm font-body leading-relaxed">
            LIFE only adds a node when your own words name a person, event, memory, belief or place. Nothing is invented.
          </Body>
          <Link
            to="/app/journal/capture"
            className="mt-4 inline-flex items-center gap-1.5 text-[0.78rem] text-primary transition-colors hover:text-primary/80"
          >
            Capture something
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTransform({ x: 0, y: 0, scale: 1 })}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/25 text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
              title="Recenter"
            >
              <Target className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTransform((t) => ({ ...t, scale: Math.min(3, t.scale * 1.2) }))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/25 text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
              title="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTransform((t) => ({ ...t, scale: Math.max(0.3, t.scale / 1.2) }))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/25 text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
              title="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setAiOnly((v) => !v)}
              aria-pressed={aiOnly}
              className={`ml-auto rounded-full border px-3 py-1.5 text-[0.68rem] transition-colors ${
                aiOnly
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border/25 text-muted-foreground/75 hover:border-primary/30 hover:text-foreground"
              }`}
            >
              AI-linked only
            </button>
          </div>

          <div className="relative h-[52vh] overflow-hidden rounded-[1.5rem] border border-border/25 bg-[hsl(240_14%_3%)]">
            <canvas
              ref={canvasRef}
              onClick={handleClick}
              className="h-full w-full cursor-grab"
              style={{ touchAction: "none" }}
              aria-label="Life map graph"
            />
          </div>

          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 rounded-2xl border border-border/30 bg-card/50 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.6rem] uppercase tracking-[0.2em] text-primary/75">
                    {LIFE_NODE_TYPES[selected.type]?.label ?? selected.type} · {confidenceWord(selected.confidence)} · {selected.mentions}×
                  </p>
                  <p className="mt-1 font-display text-[1.05rem] font-semibold text-foreground">{selected.label}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="shrink-0 text-[0.7rem] text-muted-foreground transition-colors hover:text-primary"
                >
                  Close
                </button>
              </div>

              {selectedEdges.length > 0 ? (
                <div className="mt-3 space-y-2 border-t border-border/20 pt-3">
                  {selectedEdges.slice(0, 8).map((edge) => {
                    const otherId = edge.source === selected.id ? edge.target : edge.source;
                    const other = nodeById.get(otherId);
                    return (
                      <div key={edge.id} className="rounded-xl border border-border/20 bg-background/35 p-2.5">
                        <div className="flex items-center gap-2">
                          <Users className="h-3 w-3 shrink-0 text-muted-foreground/60" />
                          <span className="min-w-0 flex-1 truncate font-body text-[0.8rem] text-foreground/90">
                            <span className="text-primary/75">{edge.relation.replace(/_/g, " ")}</span> {other?.label ?? "unknown"}
                          </span>
                          {edge.provenance === "ai" && (
                            <span className="shrink-0 text-[0.58rem] uppercase tracking-[0.14em] text-muted-foreground/60">
                              {confidenceWord(edge.confidence)} · suggested
                            </span>
                          )}
                        </div>
                        {edge.explanation && (
                          <Body size="sm" color="muted" className="mt-1 font-body leading-relaxed">
                            {edge.explanation}
                          </Body>
                        )}
                        {edge.userState === "unreviewed" && (
                          <div className="mt-1.5 flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => void setEdgeState(edge.id, "confirmed")}
                              className="rounded-full border border-emerald-300/30 px-2 py-0.5 text-[0.6rem] text-emerald-300 transition-colors hover:bg-emerald-300/10"
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => void setEdgeState(edge.id, "not_quite")}
                              className="rounded-full border border-amber-300/30 px-2 py-0.5 text-[0.6rem] text-amber-300 transition-colors hover:bg-amber-300/10"
                            >
                              Not quite
                            </button>
                          </div>
                        )}
                        {edge.userState !== "unreviewed" && (
                          <p className="mt-1 text-[0.6rem] uppercase tracking-[0.14em] text-primary/60">
                            you marked this {edge.userState.replace("_", " ")}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Body size="sm" color="muted" className="mt-3 font-body">
                  No connections yet from this node.
                </Body>
              )}

              {selected.entryId && (
                <Link
                  to={`/app/journal/entry/${selected.entryId}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-[0.7rem] text-primary transition-colors hover:text-primary/80"
                >
                  Read the entry it came from
                </Link>
              )}
            </motion.div>
          )}

          <section className="mt-6">
            <LifeSectionLabel>What is in your map</LifeSectionLabel>
            <div className="flex flex-wrap gap-2">
              {legend.map(([type, count]) => (
                <span key={type} className="flex items-center gap-1.5 rounded-full border border-border/25 px-2.5 py-1 text-[0.68rem] text-muted-foreground">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: LIFE_NODE_TYPES[type as LifeNodeType]?.color ?? "#999" }}
                  />
                  {LIFE_NODE_TYPES[type as LifeNodeType]?.label ?? type}
                  <span className="text-muted-foreground/55">{count}</span>
                </span>
              ))}
            </div>
            <p className="mt-3 text-[0.66rem] leading-relaxed text-muted-foreground/60">
              Dashed lines are temporal links. Solid lines are semantic or causal hypotheses — LIFE suggests them, you decide.
            </p>
          </section>
        </>
      )}
    </LifeShell>
  );
}