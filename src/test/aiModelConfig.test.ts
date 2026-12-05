import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// OpenRouter retires free model ids without notice, and a rejected id is a hard
// 500 for the composer. These guards read the shared config the edge functions
// are bundled from, so a retired id fails here rather than in a live sitting.
const SOURCE = readFileSync(
  resolve(process.cwd(), "supabase/functions/_shared/ai-config.ts"),
  "utf8",
);

function between(startMarker: string, endMarker: string): string {
  const start = SOURCE.indexOf(startMarker);
  expect(start, `${startMarker} exists`).toBeGreaterThanOrEqual(0);
  const end = SOURCE.indexOf(endMarker, start);
  expect(end, `${endMarker} follows`).toBeGreaterThan(start);
  return SOURCE.slice(start, end);
}

function idsIn(text: string): string[] {
  return [...text.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

const TIER_BLOCK = between("const OPENROUTER_BY_TIER", "const OPENROUTER_FALLBACK_MODELS");
const FALLBACK_BLOCK = between("const OPENROUTER_FALLBACK_MODELS", "// Gemini fallback models");

describe("shared AI model config", () => {
  it("never ships the retired Nemotron id that closed the composer", () => {
    expect(SOURCE).not.toMatch(/"nvidia\/nemotron-3-ultra:free"/);
    expect(SOURCE).not.toMatch(/"nvidia\/nemotron-3-ultra"/);
  });

  it("points every OpenRouter tier at the live Nemotron id", () => {
    const ids = idsIn(TIER_BLOCK);
    expect(ids.length).toBeGreaterThanOrEqual(5);
    for (const id of ids) {
      expect(id, "free-only so a fallback never bills the reader").toMatch(/:free$/);
      expect(id).toBe("nvidia/nemotron-3-ultra-550b-a55b:free");
    }
  });

  it("keeps at least two live free fallback models", () => {
    const ids = idsIn(FALLBACK_BLOCK);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    for (const id of ids) expect(id, id).toMatch(/:free$/);
  });

  it("has every tier model in the fallback list, so the primary is always retryable", () => {
    const tierIds = idsIn(TIER_BLOCK);
    const fallbackIds = idsIn(FALLBACK_BLOCK);
    for (const id of new Set(tierIds)) {
      expect(fallbackIds, `${id} must be a fallback candidate`).toContain(id);
    }
  });

  it("retries a rejected OpenRouter model id instead of failing the sitting", () => {
    expect(SOURCE).toMatch(/not a valid model ID/i);
    expect(SOURCE).toMatch(/OPENROUTER_FALLBACK_MODELS/);
  });
});