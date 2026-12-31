/**
 * costDashboard.ts — AI usage cost report (ops hardening).
 *
 * Turns ai_usage_log-shaped rows into totals, per-function and per-model
 * breakdowns, and the margin between what was charged and what the provider
 * actually billed.
 */

export interface UsageRow {
  functionName?: string;
  function_name?: string;
  model?: string | null;
  inputTokens?: number;
  input_tokens?: number;
  outputTokens?: number;
  output_tokens?: number;
  totalTokens?: number;
  total_tokens?: number;
  chargedPaise?: number;
  charged_paise?: number;
  estimatedCostPaise?: number;
  estimated_cost_paise?: number;
}

export interface CostGroup {
  name: string;
  calls: number;
  tokens: number;
  chargedPaise: number;
}

export interface CostReport {
  calls: number;
  totalTokens: number;
  totalChargedPaise: number;
  totalEstimatedPaise: number;
  marginPaise: number;
  marginPct: number;
  avgChargedPaise: number;
  byFunction: CostGroup[];
  byModel: CostGroup[];
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const round2 = (v: number) => Math.round(v * 100) / 100;

export function buildCostReport(rows: readonly UsageRow[]): CostReport {
  const byFunction = new Map<string, CostGroup>();
  const byModel = new Map<string, CostGroup>();
  let totalTokens = 0;
  let totalCharged = 0;
  let totalEstimated = 0;

  for (const row of rows) {
    const fn = String(row.functionName ?? row.function_name ?? "unknown");
    const model = String(row.model ?? "unknown");
    const tokens = num(row.totalTokens ?? row.total_tokens) || num(row.inputTokens ?? row.input_tokens) + num(row.outputTokens ?? row.output_tokens);
    const charged = num(row.chargedPaise ?? row.charged_paise);
    const estimated = num(row.estimatedCostPaise ?? row.estimated_cost_paise);
    totalTokens += tokens;
    totalCharged += charged;
    totalEstimated += estimated;

    const fg = byFunction.get(fn) ?? { name: fn, calls: 0, tokens: 0, chargedPaise: 0 };
    fg.calls += 1; fg.tokens += tokens; fg.chargedPaise += charged;
    byFunction.set(fn, fg);

    const mg = byModel.get(model) ?? { name: model, calls: 0, tokens: 0, chargedPaise: 0 };
    mg.calls += 1; mg.tokens += tokens; mg.chargedPaise += charged;
    byModel.set(model, mg);
  }

  const calls = rows.length;
  const margin = totalCharged - totalEstimated;
  return {
    calls,
    totalTokens,
    totalChargedPaise: round2(totalCharged),
    totalEstimatedPaise: round2(totalEstimated),
    marginPaise: round2(margin),
    marginPct: totalCharged > 0 ? round2((margin / totalCharged) * 100) : 0,
    avgChargedPaise: calls > 0 ? round2(totalCharged / calls) : 0,
    byFunction: [...byFunction.values()].sort((a, b) => b.chargedPaise - a.chargedPaise),
    byModel: [...byModel.values()].sort((a, b) => b.chargedPaise - a.chargedPaise),
  };
}
