import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { allowedOrigins, corsHeadersFor } from "../../supabase/functions/_shared/cors";

const billing = readFileSync(resolve(process.cwd(), "supabase/functions/_shared/ai-billing.ts"), "utf8");
const rateLimit = readFileSync(resolve(process.cwd(), "supabase/functions/_shared/rate-limit.ts"), "utf8");
const rateSql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261231160000_rate_limit_counters.sql"), "utf8");
const middleware = readFileSync(resolve(process.cwd(), "supabase/functions/_shared/middleware.ts"), "utf8");

describe("ops hardening (F9)", () => {
  it("prices AI calls on the served model, not a tier string", () => {
    expect(billing).toContain("const billedModel = args.servedModel ?? args.model;");
    expect(billing).toContain("computeChargedPaise(billedModel");
  });

  it("cors is origin-aware and reads ALLOWED_ORIGINS", () => {
    expect(corsHeadersFor().Vary).toBe("Origin");
    expect(corsHeadersFor()["Access-Control-Allow-Origin"]).toBeTruthy();
    const origin = corsHeadersFor(new Request("https://x.test", { headers: { Origin: "https://app.example" } }));
    expect(origin["Access-Control-Allow-Origin"]).toBeTruthy();
    expect(Array.isArray(allowedOrigins())).toBe(true);
    expect(middleware).toContain("corsHeadersFor");
  });

  it("rate limiter uses atomic durable counters with a usage-log fallback", () => {
    expect(rateLimit).toContain("consume_rate_limit");
    expect(rateLimit).toContain("ai_usage_log");
    expect(rateSql).toContain("create table if not exists public.rate_limit_counters");
    expect(rateSql).toContain("create or replace function public.consume_rate_limit");
    expect(rateSql).toContain("on conflict (user_id, bucket, window_start)");
    expect(rateSql).toContain("purge_rate_limit_counters");
  });

  it("all three direct-provider functions are metered now", () => {
    for (const fn of ["practice-engine", "memory-engine", "detect"]) {
      const src = readFileSync(resolve(process.cwd(), `supabase/functions/${fn}/index.ts`), "utf8");
      expect(src).toContain("meterAndCharge");
      expect(src).toContain("servedModel");
    }
  });
});
