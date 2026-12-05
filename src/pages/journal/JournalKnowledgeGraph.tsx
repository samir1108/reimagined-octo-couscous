// JOURNAL V12 — Knowledge Graph Page
// Visual graph of journal entities and their connections.

import { useMemo, useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Layers, Search, Sparkles, BookOpen, ChevronRight, ZoomIn, ZoomOut, Target } from "lucide-react";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { useJournalConnections } from "@/hooks/journal";
import { useJournalThemes } from "@/hooks/journal";
import { useJournalInsights } from "@/hooks/journal";
import { Surface } from "@/design-system";
import { Heading, Body, Eyebrow } from "@/design-system";
import { Button } from "@/design-system";

interface GraphNode {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  data: Record<string, unknown>;
}

interface GraphLink {
  source: string;
  target: string;
  relation: string;
  strength: number;
}

const NODE_COLORS: Record<string, string> = {
  entry: "#60a5fa",
  theme: "#fbbf24",
  insight: "#f472b6",
  emotion: "#f87171",
  thought: "#a78bfa",
};

export default function JournalKnowledgeGraph() {
  const navigate = useNavigate();
  const { data: entries = [] } = useJournalEntries(undefined, 100);
  const { data: connections = [] } = useJournalConnections();
  const { data: themes = [] } = useJournalThemes();
  const { data: insights = [] } = useJournalInsights();

  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  // Build graph on data change
  useEffect(() => {
    const newNodes: GraphNode[] = [];
    const newLinks: GraphLink[] = [];
    const nodeMap = new Map<string, GraphNode>();

    // Add entries
    for (const e of entries.slice(0, 50)) {
      const id = `entry-${e.id}`;
      const node: GraphNode = {
        id, type: "entry", label: e.title || "Entry",
        x: (Math.random() - 0.5) * 800, y: (Math.random() - 0.5) * 600,
        vx: 0, vy: 0, size: 8 + Math.min(e.content.length / 200, 12),
        color: NODE_COLORS.entry, data: e,
      };
      newNodes.push(node);
      nodeMap.set(id, node);
    }

    // Add themes
    for (const t of themes.slice(0, 20)) {
      const id = `theme-${t.id}`;
      const node: GraphNode = {
        id, type: "theme", label: t.name,
        x: (Math.random() - 0.5) * 800, y: (Math.random() - 0.5) * 600,
        vx: 0, vy: 0, size: 10 + Math.min(t.entry_count * 2, 15),
        color: NODE_COLORS.theme, data: t,
      };
      newNodes.push(node);
      nodeMap.set(id, node);
    }

    // Add insights
    for (const i of insights.filter((i) => i.status === "active").slice(0, 10)) {
      const id = `insight-${i.id}`;
      const node: GraphNode = {
        id, type: "insight", label: i.statement.slice(0, 40) + "...",
        x: (Math.random() - 0.5) * 800, y: (Math.random() - 0.5) * 600,
        vx: 0, vy: 0, size: 10,
        color: NODE_COLORS.insight, data: i,
      };
      newNodes.push(node);
      nodeMap.set(id, node);
    }

    // Add connections
    for (const c of connections.slice(0, 100)) {
      const sourceId = `${c.from_type}-${c.from_id}`;
      const targetId = `${c.to_type}-${c.to_id}`;
      if (nodeMap.has(sourceId) && nodeMap.has(targetId)) {
        newLinks.push({ source: sourceId, target: targetId, relation: c.relation, strength: c.confidence });
      }
    }

    // Connect themes to entries
    for (const t of themes.slice(0, 20)) {
      const themeId = `theme-${t.id}`;
      // We'd need entry_theme join table - skip for now
    }

    setNodes(newNodes);
    setLinks(newLinks);
  }, [entries, connections, themes, insights]);

  // Force-directed layout simulation
  useEffect(() => {
    const width = canvasRef.current?.width || 800;
    const height = canvasRef.current?.height || 600;
    const centerX = width / 2;
    const centerY = height / 2;

    const step = () => {
      // Repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 5000 / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          a.vx += fx; a.vy += fy;
          b.vx -= fx; b.vy -= fy;
        }
      }

      // Attraction (links)
      for (const link of links) {
        const source = nodeMap.get(link.source);
        const target = nodeMap.get(link.target);
        if (!source || !target) continue;
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 150) * 0.02 * link.strength;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        source.vx += fx; source.vy += fy;
        target.vx -= fx; target.vy -= fy;
      }

      // Center gravity + damping
      for (const node of nodes) {
        const dx = centerX - node.x;
        const dy = centerY - node.y;
        node.vx += dx * 0.005;
        node.vy += dy * 0.005;
        node.vx *= 0.85;
        node.vy *= 0.85;
        node.x += node.vx;
        node.y += node.vy;
      }

      setNodes([...nodes]);
      animationRef.current = requestAnimationFrame(step);
    };

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    animationRef.current = requestAnimationFrame(step);

    return () => cancelAnimationFrame(animationRef.current!);
  }, [nodes, links]);

  // Draw on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    ctx.scale(dpr, dpr);

    const draw = () => {
      const { x, y, scale } = transform;
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2 + x, height / 2 + y);
      ctx.scale(scale, scale);

      // Links
      for (const link of links) {
        const source = nodes.find((n) => n.id === link.source);
        const target = nodes.find((n) => n.id === link.target);
        if (!source || !target) continue;
        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);
        ctx.strokeStyle = `rgba(150,150,150,${0.3 * link.strength})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Nodes
      for (const node of nodes) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Label
        if (scale > 0.5) {
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.font = "10px system-ui";
          ctx.textAlign = "center";
          ctx.fillText(node.label, node.x, node.y - node.size - 4);
        }
      }

      // Highlight selected
      if (selectedNode) {
        ctx.beginPath();
        ctx.arc(selectedNode.x, selectedNode.y, selectedNode.size + 4, 0, Math.PI * 2);
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();
      requestAnimationFrame(draw);
    };

    draw();
  }, [nodes, links, transform, selectedNode]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setTransform((t) => ({
      ...t,
      scale: Math.max(0.3, Math.min(3, t.scale - e.deltaY * 0.001)),
    }));
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) - (rect.width / 2 + transform.x)) / transform.scale;
    const y = ((e.clientY - rect.top) - (rect.height / 2 + transform.y)) / transform.scale;
    let nearest: GraphNode | null = null;
    let bestDistance = Infinity;
    for (const node of nodes) {
      const distance = Math.hypot(node.x - x, node.y - y);
      if (distance < node.size + 6 && distance < bestDistance) {
        nearest = node;
        bestDistance = distance;
      }
    }
    setSelectedNode(nearest);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const startX = e.clientX - transform.x;
    const startY = e.clientY - transform.y;
    const move = (me: MouseEvent) => {
      setTransform((t) => ({ ...t, x: me.clientX - startX, y: me.clientY - startY }));
    };
    const up = () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-6xl mx-auto px-4 pb-8">
      <motion.div
        className="flex items-center justify-between px-1 py-4 shrink-0"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Button variant="ghost" size="icon" onClick={() => navigate("/app/journal")} className="rounded-xl">
          <ArrowLeft className="w-5 h-5 rotate-180" />
        </Button>
        <div className="flex-1 text-center">
          <Heading level="h1" className="text-2xl font-bold text-foreground">Knowledge Graph</Heading>
          <Body size="sm" color="muted" className="font-body">Your inner world, connected</Body>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setTransform({ x: 0, y: 0, scale: 1 })} className="rounded-xl"><Target className="w-4 h-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => setTransform((t) => ({ ...t, scale: t.scale * 1.2 }))} className="rounded-xl"><ZoomIn className="w-4 h-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => setTransform((t) => ({ ...t, scale: t.scale / 1.2 }))} className="rounded-xl"><ZoomOut className="w-4 h-4" /></Button>
        </div>
      </motion.div>

      <div className="flex-1 relative">
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-grab"
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onClick={handleCanvasClick}
          style={{ touchAction: "none" }}
        />
        {selectedNode && (
          <motion.div
            className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Surface variant="glass" padding="md" className="space-y-2">
              <div className="flex items-center justify-between">
                <Heading level="h4" className="text-sm font-semibold text-foreground">{selectedNode.label}</Heading>
                <Button variant="ghost" size="icon" onClick={() => setSelectedNode(null)} className="rounded-lg"><ChevronRight className="w-4 h-4 rotate-180" /></Button>
              </div>
              <Body size="sm" color="muted" className="font-body">Type: {selectedNode.type}</Body>
              {selectedNode.type === "entry" && selectedNode.data?.content && (
                <Body size="xs" color="muted" className="font-body line-clamp-2">{selectedNode.data.content}</Body>
              )}
              {selectedNode.type === "insight" && (
                <Body size="xs" color="muted" className="font-body italic">{selectedNode.data.explanation}</Body>
              )}
              <Button size="sm" variant="outline" className="w-full" onClick={() => navigate(selectedNode.type === "entry" ? `/app/journal/entry/${selectedNode.data.id}` : `/app/journal/insights`)}>
                Open
              </Button>
            </Surface>
          </motion.div>
        )}
      </div>
    </div>
  );
}