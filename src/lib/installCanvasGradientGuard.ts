export function installCanvasGradientGuard(): void {
  if (typeof CanvasRenderingContext2D === "undefined") return;

  const original = CanvasRenderingContext2D.prototype.createRadialGradient;
  CanvasRenderingContext2D.prototype.createRadialGradient = function (
    x0: number,
    y0: number,
    r0: number,
    x1: number,
    y1: number,
    r1: number,
  ) {
    return original.call(
      this,
      x0,
      y0,
      Math.max(0, Number.isFinite(r0) ? r0 : 0),
      x1,
      y1,
      Math.max(0, Number.isFinite(r1) ? r1 : 0),
    );
  };
}
