import { useRef, useState } from "react";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function SketchPadWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const [drawn, setDrawn] = useWidgetDraft<boolean>(def.id, false);

  const position = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    drawingRef.current = true;
    canvas.setPointerCapture?.(event.pointerId);
    const point = position(event);
    lastRef.current = point;
    ctx.strokeStyle = "rgba(167, 196, 255, 0.9)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
    ctx.lineTo(point.x + 0.1, point.y + 0.1);
    ctx.stroke();
    setDrawn(true);
  };

  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const last = lastRef.current;
    if (!canvas || !ctx) return;
    const point = position(event);
    if (last) {
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }
    lastRef.current = point;
  };

  const end = (event: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = false;
    lastRef.current = null;
    canvasRef.current?.releasePointerCapture?.(event.pointerId);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDrawn(false);
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button variant="ghost" onClick={clear} className="rounded-full text-muted-foreground" disabled={!drawn}>
            Clear
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ drawn });
            }}
            disabled={!drawn}
            label="Keep the sketch"
          />
        </>
      }
    >
      <div className="space-y-2">
        <p className="text-sm leading-relaxed text-muted-foreground">No image to make. Just let the hand move.</p>
        <div className="relative overflow-hidden rounded-3xl border border-border/35 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)]">
          <canvas
            ref={canvasRef}
            width={640}
            height={360}
            role="img"
            aria-label="Sketch pad"
            className="block h-56 w-full touch-none cursor-crosshair sm:h-64"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerLeave={end}
            onPointerCancel={end}
          />
          {!drawn ? (
            <p className="pointer-events-none absolute inset-0 grid place-items-center text-[11px] uppercase tracking-[0.24em] text-muted-foreground/60">
              draw here
            </p>
          ) : null}
        </div>
      </div>
    </WidgetStage>
  );
}
