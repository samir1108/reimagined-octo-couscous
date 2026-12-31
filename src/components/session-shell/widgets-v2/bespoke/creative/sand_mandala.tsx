import { useRef } from "react";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const PETALS = 6;

export function SandMandalaWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [drawn, setDrawn] = useWidgetDraft<boolean>(def.id, false);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.width ? ((event.clientX - rect.left) / rect.width) * canvas.width : 0,
      y: rect.height ? ((event.clientY - rect.top) / rect.height) * canvas.height : 0,
    };
  };

  const stamp = (x: number, y: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = Math.hypot(x - cx, y - cy);
    const angle = Math.atan2(y - cy, x - cx);
    for (let petal = 0; petal < PETALS; petal += 1) {
      const a = angle + (petal * Math.PI * 2) / PETALS;
      const px = cx + Math.cos(a) * radius;
      const py = cy + Math.sin(a) * radius;
      const gradient = ctx.createRadialGradient(px, py, 0, px, py, 14);
      gradient.addColorStop(0, "rgba(251, 191, 36, 0.75)");
      gradient.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const onDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    canvasRef.current?.setPointerCapture?.(event.pointerId);
    const p = point(event);
    stamp(p.x, p.y);
    setDrawn(true);
  };

  const onMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const p = point(event);
    stamp(p.x, p.y);
  };

  const onUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = false;
    canvasRef.current?.releasePointerCapture?.(event.pointerId);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDrawn(false);
    hapticStep();
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button variant="ghost" onClick={clear} className="rounded-full text-muted-foreground" disabled={!drawn}>
            Sweep away
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ drawn });
            }}
            disabled={!drawn}
            label="Keep the mandala"
          />
        </>
      }
    >
      <div className="space-y-2">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          Draw outward from the centre. Each mark repeats six times, then let it go.
        </p>
        <div className="relative mx-auto aspect-square w-full max-w-[320px] overflow-hidden rounded-full border border-border/35 bg-[radial-gradient(circle_at_50%_50%,rgba(251,191,36,0.06),transparent_70%)]">
          <canvas
            ref={canvasRef}
            width={480}
            height={480}
            role="img"
            aria-label="Sand mandala canvas"
            className="block h-full w-full touch-none cursor-crosshair"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
            onPointerCancel={onUp}
          />
          <span aria-hidden className="pointer-events-none absolute inset-[18%] rounded-full border border-dashed border-border/30" />
          <span aria-hidden className="pointer-events-none absolute inset-[34%] rounded-full border border-border/25" />
          <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/60" />
        </div>
      </div>
    </WidgetStage>
  );
}
