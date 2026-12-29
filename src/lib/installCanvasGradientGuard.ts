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

  const originalArc = CanvasRenderingContext2D.prototype.arc;
  CanvasRenderingContext2D.prototype.arc = function (
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    counterclockwise?: boolean,
  ) {
    return originalArc.call(
      this,
      x,
      y,
      Math.max(0, Number.isFinite(radius) ? radius : 0),
      startAngle,
      endAngle,
      counterclockwise,
    );
  };

  const originalEllipse = CanvasRenderingContext2D.prototype.ellipse;
  CanvasRenderingContext2D.prototype.ellipse = function (
    x: number,
    y: number,
    radiusX: number,
    radiusY: number,
    rotation: number,
    startAngle: number,
    endAngle: number,
    counterclockwise?: boolean,
  ) {
    return originalEllipse.call(
      this,
      x,
      y,
      Math.max(0, Number.isFinite(radiusX) ? radiusX : 0),
      Math.max(0, Number.isFinite(radiusY) ? radiusY : 0),
      rotation,
      startAngle,
      endAngle,
      counterclockwise,
    );
  };
}
