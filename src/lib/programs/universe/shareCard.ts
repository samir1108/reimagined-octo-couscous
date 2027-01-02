/**
 * Share cards + certificates for the Program Universe — drawn on a canvas,
 * no external image service. Works offline.
 */

import type { UniverseProgram } from ".";

const PATH_ACCENT: Record<string, [string, string]> = {
  "karma-yoga": ["#f59e0b", "#b45309"],
  "self-inquiry": ["#c026d3", "#6b21a8"],
  observation: ["#6366f1", "#1d4ed8"],
  devotion: ["#f97316", "#b91c1c"],
  meditation: ["#7c3aed", "#3730a3"],
  pranayama: ["#0ea5e9", "#0e7490"],
  jnana: ["#ca8a04", "#92400e"],
  mantra: ["#f43f5e", "#be185d"],
  "neti-neti": ["#475569", "#27272a"],
  silence: ["#059669", "#115e59"],
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      yy += lineHeight;
      line = word;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, yy);
    yy += lineHeight;
  }
  return yy;
}

export interface UniverseCardOpts {
  sessionIndex?: number;
  streak?: number;
  kind: "progress" | "certificate";
  displayName?: string;
}

export function drawUniverseCard(program: UniverseProgram, opts: UniverseCardOpts): HTMLCanvasElement {
  const W = 1080;
  const H = opts.kind === "certificate" ? 1350 : 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const [a, b] = PATH_ACCENT[program.path] ?? ["#4f46e5", "#1e1b4b"];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#0b0b12");
  grad.addColorStop(0.55, "#111120");
  grad.addColorStop(1, b);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Glow
  const glow = ctx.createRadialGradient(W * 0.75, H * 0.2, 40, W * 0.75, H * 0.2, 520);
  glow.addColorStop(0, `${a}66`);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Border frame
  ctx.strokeStyle = `${a}88`;
  ctx.lineWidth = 6;
  roundRect(ctx, 48, 48, W - 96, H - 96, 44);
  ctx.stroke();

  ctx.textBaseline = "top";

  // Eyebrow
  ctx.fillStyle = `${a}`;
  ctx.font = "600 28px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(
    opts.kind === "certificate" ? "CERTIFICATE OF COMPLETION" : "PROGRAM UNIVERSE",
    96,
    112,
  );

  // Title
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 76px Georgia, 'Times New Roman', serif";
  let y = 180;
  y = wrap(ctx, program.title, 96, y, W - 192, 86);

  // Subtitle
  ctx.fillStyle = "#c7c7d6";
  ctx.font = "400 34px ui-sans-serif, system-ui, sans-serif";
  y = wrap(ctx, program.subtitle, 96, y + 16, W - 192, 44);

  // Description
  ctx.fillStyle = "#a1a1b5";
  ctx.font = "400 28px ui-sans-serif, system-ui, sans-serif";
  y = wrap(ctx, program.description, 96, y + 26, W - 192, 40);

  // Stats row
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 34px ui-sans-serif, system-ui, sans-serif";
  const stats = [
    `Level ${program.karmaLevel} · ${program.karmaLevelName}`,
    `${program.traditionLabel}`,
    `${program.professionLabel}`,
    `${program.state}, ${program.country}`,
  ];
  let sx = 96;
  const sy = Math.min(H - 330, y + 40);
  for (const s of stats) {
    const w = ctx.measureText(s).width + 44;
    roundRect(ctx, sx, sy, w, 64, 32);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.fillStyle = "#e7e7f2";
    ctx.font = "500 26px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(s, sx + 22, sy + 18);
    sx += w + 16;
    if (sx > W - 250) break;
  }

  // Footer line
  const footer = opts.kind === "certificate"
    ? `${opts.displayName ? opts.displayName + " · " : ""}Completed the ${program.sessionCount}-session arc${opts.streak ? ` · ${opts.streak}-day streak` : ""}`
    : opts.sessionIndex
      ? `Session ${opts.sessionIndex} of ${program.sessionCount}${opts.streak ? ` · ${opts.streak}-day streak` : ""}`
      : `${program.sessionCount} sessions · ${program.pathLabel}`;
  ctx.fillStyle = "#e7e7f2";
  ctx.font = "500 30px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(footer, 96, H - 160);

  ctx.fillStyle = `${a}`;
  ctx.font = "400 24px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("ConsciousOS · sat-yug", 96, H - 108);

  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}

export async function downloadUniverseCard(program: UniverseProgram, opts: UniverseCardOpts): Promise<void> {
  const canvas = drawUniverseCard(program, opts);
  const blob = await canvasToBlob(canvas);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `universe-${program.id}${opts.kind === "certificate" ? "-certificate" : ""}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function shareUniverseCard(program: UniverseProgram, opts: UniverseCardOpts): Promise<"shared" | "downloaded"> {
  const canvas = drawUniverseCard(program, opts);
  const blob = await canvasToBlob(canvas);
  if (!blob) return "downloaded";
  try {
    const file = new File([blob], `universe-${program.id}.png`, { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (nav.share && nav.canShare && nav.canShare({ files: [file] })) {
      await nav.share({
        title: program.title,
        text: `${program.title} — ${program.subtitle}`,
        files: [file],
      });
      return "shared";
    }
  } catch {
    /* fall through to download */
  }
  await downloadUniverseCard(program, opts);
  return "downloaded";
}
