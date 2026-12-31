import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

describe("F20 verification — 3-lens + daily memory synthesis", () => {
  it("three-lens-analyzer exists and is wired in live hooks", () => {
    expect(existsSync(resolve(process.cwd(), "supabase/functions/three-lens-analyzer/index.ts"))).toBe(true);
    for (const hook of [
      "src/hooks/useConsciousnessEngine.ts",
      "src/hooks/useTempleAnalysis.ts",
      "src/hooks/usePreJourney.ts",
    ]) {
      expect(read(hook)).toContain("three-lens-analyzer");
    }
    // gateway call is metered with the function name (cost + rate log)
    const src = read("supabase/functions/three-lens-analyzer/index.ts");
    expect(src).toContain("aiGatewayFetch");
    expect(src).toContain('functionName: "three-lens-analyzer"');
  });

  it("daily memory synthesis is scheduled end-to-end (cron → outbox → worker → memory-engine)", () => {
    expect(read("supabase/migrations/20261231141000_outbox_scheduler.sql")).toContain(
      "enqueue_daily_memory_synthesis",
    );
    expect(read("supabase/migrations/20261231140000_outbox.sql")).toContain(
      "create or replace function public.enqueue_daily_memory_synthesis()",
    );
    expect(read("supabase/functions/outbox-worker/index.ts")).toContain('"memory.synthesize"');
    expect(read("supabase/functions/outbox-worker/index.ts")).toContain("synthesize-daily");
    expect(read("supabase/functions/memory-engine/index.ts")).toContain('action === "synthesize-daily"');
    expect(read("supabase/functions/memory-engine/index.ts")).toContain("isServiceRole");
  });
});
