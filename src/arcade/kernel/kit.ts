export function glow(g: CanvasRenderingContext2D, color: string, blur: number) {
  g.shadowColor = color;
  g.shadowBlur = blur;
}
export function noGlow(g: CanvasRenderingContext2D) {
  g.shadowBlur = 0;
}
export function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}
export type RGB = [number, string, string];
