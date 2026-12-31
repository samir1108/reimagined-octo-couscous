import { describe, expect, it } from "vitest";
import { createHttpSink, httpSinkFromEnv } from "@/lib/observability/httpSink";
import { buildCostReport } from "@/lib/governance/costDashboard";
import type { ObservedEvent } from "@/lib/observability";

const evt = (id: string): ObservedEvent => ({
  id, type: "event", name: "session_started", level: "info",
  timestamp: "2026-12-31T00:00:00Z", sessionId: "s1",
});

describe("env-gated observability sink", () => {
  it("batches events and POSTs them on flush", async () => {
    const posts: Array<{ url: string; body: unknown }> = [];
    const sink = createHttpSink({
      endpoint: "https://telemetry.test/events",
      batchSize: 10,
      flushMs: 10_000,
      fetchImpl: (async (url: string, init?: RequestInit) => {
        posts.push({ url, body: JSON.parse(String(init?.body ?? "{}")) });
        return new Response("{}");
      }) as unknown as typeof fetch,
    });
    sink.capture(evt("1"));
    sink.capture(evt("2"));
    expect(sink.pending()).toBe(2);
    await sink.flush();
    expect(sink.pending()).toBe(0);
    expect(posts).toHaveLength(1);
    expect((posts[0].body as { events: unknown[] }).events).toHaveLength(2);
  });

  it("auto-flushes when the batch is full and stays off without an env endpoint", async () => {
    let posted = 0;
    const sink = createHttpSink({
      endpoint: "https://telemetry.test/events",
      batchSize: 2,
      flushMs: 10_000,
      fetchImpl: (async () => {
        posted += 1;
        return new Response("{}");
      }) as unknown as typeof fetch,
    });
    sink.capture(evt("1"));
    sink.capture(evt("2"));
    await new Promise((r) => setTimeout(r, 0));
    expect(posted).toBe(1);

    // no VITE_OBSERVABILITY_URL in the test env → sink is off by default
    expect(httpSinkFromEnv()).toBeNull();
  });
});

describe("AI cost dashboard", () => {
  it("totals tokens, charges, margin and groups by function and model", () => {
    const report = buildCostReport([
      { function_name: "guide-chat", model: "tier:main", total_tokens: 1000, charged_paise: 100, estimated_cost_paise: 75 },
      { function_name: "guide-chat", model: "tier:main", input_tokens: 400, output_tokens: 200, charged_paise: 60, estimated_cost_paise: 45 },
      { function_name: "detect", model: "tier:fast", total_tokens: 300, charged_paise: 50, estimated_cost_paise: 25 },
    ]);
    expect(report.calls).toBe(3);
    expect(report.totalTokens).toBe(1900);
    expect(report.totalChargedPaise).toBe(210);
    expect(report.totalEstimatedPaise).toBe(145);
    expect(report.marginPaise).toBe(65);
    expect(report.marginPct).toBeCloseTo(30.95, 1);
    expect(report.byFunction[0].name).toBe("guide-chat");
    expect(report.byFunction[0].calls).toBe(2);
    expect(report.byModel.map((m) => m.name)).toContain("tier:main");
  });

  it("handles an empty ledger safely", () => {
    const report = buildCostReport([]);
    expect(report).toMatchObject({ calls: 0, totalTokens: 0, marginPaise: 0, marginPct: 0, avgChargedPaise: 0 });
  });
});
