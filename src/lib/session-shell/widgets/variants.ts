/**
 * A/B variants — deterministic per widget, invisible in copy.
 *
 * Each widget gets a stable assignment from a local seed, so the same reader
 * sees the same variant across sittings. Variants are config overrides; the
 * telemetry event carries which one ran, so outcomes can be compared later.
 */

export const AB_SEED_KEY = "session-shell:ab-seed";

export type WidgetVariantId = "a" | "b";

function seed(): string {
  if (typeof window === "undefined") return "server";
  try {
    let value = localStorage.getItem(AB_SEED_KEY);
    if (!value) {
      value = Math.random().toString(36).slice(2, 10);
      localStorage.setItem(AB_SEED_KEY, value);
    }
    return value;
  } catch {
    return "local";
  }
}

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Stable assignment: same seed + widget id → same variant. */
export function assignVariant(
  widgetId: string,
  variants: WidgetVariantId[] = ["a", "b"],
  stats?: Array<{ variant: "a" | "b"; started: number; completed: number }>,
  random = Math.random,
): WidgetVariantId {
  if (variants.length === 0) return "a";
  if (stats && stats.some((stat) => stat.started > 0)) {
    const ranked = [...stats.filter((s) => s.started > 0)].sort(
      (a, b) => b.completed / b.started - a.completed / a.started,
    );
    // Mostly the better variant; sometimes explore.
    if (random() >= 0.2) return variants.includes(ranked[0].variant) ? ranked[0].variant : variants[0];
  }
  return variants[hash(`${seed()}:${widgetId}`) % variants.length];
}

export type VariantConfigs = Partial<Record<WidgetVariantId, Record<string, unknown>>>;

/** Merge the chosen variant over the base config. Unknown shapes are ignored. */
export function applyVariant(
  config: Record<string, unknown> | null | undefined,
  widgetId: string,
  stats?: Array<{ variant: "a" | "b"; started: number; completed: number }>,
): { config: Record<string, unknown>; variant: WidgetVariantId } {
  const base = config ?? {};
  const raw = base.variants;
  if (!raw || typeof raw !== "object") {
    return { config: base, variant: "a" };
  }
  const variants = raw as VariantConfigs;
  const available = (Object.keys(variants) as WidgetVariantId[]).filter(
    (key) => variants[key] && typeof variants[key] === "object",
  );
  if (!available.length) return { config: base, variant: "a" };

  const variant = assignVariant(widgetId, available, stats);
  const { variants: _variants, ...rest } = base;
  return {
    config: { ...rest, ...(variants[variant] ?? {}) },
    variant,
  };
}