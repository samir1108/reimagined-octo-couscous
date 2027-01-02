import { describe, expect, it } from "vitest";
import { IMPLS } from "@/arcade/games/impls";
import { gameSlugId } from "@/arcade/catalog";

const ctx = {
  w: 800,
  h: 600,
  accent: "#7dd3fc",
  bg: "#05060a",
  bright: "#ffffff",
  rng: () => 0.5,
  sfx: () => {},
};

const SLUG = gameSlugId(2, "Thread of Light");

function threadX(y: number, t: number, w: number, h: number) {
  const u = y / h;
  return w / 2 + Math.sin(t * 0.85 + u * 5.4) * w * 0.2 + Math.sin(t * 1.6 + u * 10.7) * w * 0.06;
}

describe("arcade — Thread of Light", () => {
  it("is registered as playable", () => {
    expect(IMPLS[SLUG]).toBeTypeOf("function");
  });

  it("accrues score while the pointer rides the thread", () => {
    const impl = IMPLS[SLUG](ctx);
    let t = 0;
    for (let i = 0; i < 180; i += 1) {
      const dt = 1 / 60;
      const x = threadX(300, t, ctx.w, ctx.h);
      impl.step(dt, { px: x, py: 300, down: true, justDown: false, justUp: false });
      t += dt;
    }
    expect(impl.score).toBeGreaterThan(30);
    expect(impl.done).toBe(false);
  });

  it("ends the run after losing the thread for a moment", () => {
    const impl = IMPLS[SLUG](ctx);
    let guard = 0;
    while (!impl.done && guard < 400) {
      impl.step(1 / 60, { px: 5, py: 5, down: false, justDown: false, justUp: false });
      guard += 1;
    }
    expect(impl.done).toBe(true);
    expect(guard).toBeLessThan(200);
  });
});
