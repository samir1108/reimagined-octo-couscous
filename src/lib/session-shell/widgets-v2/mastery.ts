const STORAGE_KEY = "widgetv2:mastery";

interface MasteryState {
  familyCounts: Record<string, number>;
  widgetCounts: Record<string, number>;
  lastSealedAt: string | null;
}

function read(): MasteryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object") {
      return {
        familyCounts: parsed.familyCounts ?? {},
        widgetCounts: parsed.widgetCounts ?? {},
        lastSealedAt: parsed.lastSealedAt ?? null,
      };
    }
  } catch {
    // ignore
  }
  return { familyCounts: {}, widgetCounts: {}, lastSealedAt: null };
}

function write(state: MasteryState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function recordMastery(widgetId: string, family: string): void {
  const state = read();
  state.widgetCounts[widgetId] = (state.widgetCounts[widgetId] ?? 0) + 1;
  state.familyCounts[family] = (state.familyCounts[family] ?? 0) + 1;
  state.lastSealedAt = new Date().toISOString();
  write(state);
}

export function familyMastery(family: string): number {
  return read().familyCounts[family] ?? 0;
}

export function widgetMastery(widgetId: string): number {
  return read().widgetCounts[widgetId] ?? 0;
}

export function masteryTier(count: number): "seed" | "sprout" | "bloom" | "tree" {
  if (count >= 10) return "tree";
  if (count >= 5) return "bloom";
  if (count >= 2) return "sprout";
  return "seed";
}

export const MASTERY_GLYPH: Record<ReturnType<typeof masteryTier>, string> = {
  seed: "·",
  sprout: "♣",
  bloom: "✿",
  tree: "🌳",
};
