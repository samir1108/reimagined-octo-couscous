/** Config readers shared by the kit, so molecules never hand-roll coercion. */

export type Config = Record<string, unknown> | null | undefined;

export function text(config: Config, key: string, fallback = ""): string {
  const value = config?.[key];
  return typeof value === "string" ? value : fallback;
}

export function num(config: Config, key: string, fallback = 0): number {
  const value = Number(config?.[key]);
  return Number.isFinite(value) ? value : fallback;
}

export function bool(config: Config, key: string, fallback = false): boolean {
  const value = config?.[key];
  return typeof value === "boolean" ? value : fallback;
}

export function list<T = string>(config: Config, key: string): T[] {
  const value = config?.[key];
  return Array.isArray(value) ? (value as T[]) : [];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}