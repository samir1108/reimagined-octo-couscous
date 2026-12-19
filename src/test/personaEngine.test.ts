import { describe, expect, it } from "vitest";

import { PERSONA_SEEDS, getPersona, topDomain } from "@/lib/persona/personas";
import {
  allPersonaIntents,
  loopsForPersona,
  pathLevelFor,
  personaIntent,
  pickLoopForPersona,
} from "@/lib/persona/engine";
import { LOOPS, getLoopById } from "@/data/loops";
import { EXPERIENCE_PATHS } from "@/data/experiencePaths";

/**
 * Phase 3 — Persona Engine. A role (e.g. software engineer) becomes a state
 * vector: domain, loop from the 650-loop catalog, observation/self-inquiry
 * levels, path, gate. Deterministic per day/gate.
 */

describe("persona seeds", () => {
  it("ships 20 distinct personas, each with real loop categories", () => {
    expect(PERSONA_SEEDS.length).toBe(20);
    const ids = PERSONA_SEEDS.map((p) => p.id);
    expect(new Set(ids).size).toBe(20);
    for (const p of PERSONA_SEEDS) {
      expect(loopsForPersona(p).length, p.id).toBeGreaterThan(0);
      expect(Object.keys(p.domains).length, p.id).toBeGreaterThan(0);
      expect(p.observationLevel).toBeGreaterThanOrEqual(1);
      expect(p.observationLevel).toBeLessThanOrEqual(7);
      expect(p.selfInquiryLevel).toBeGreaterThanOrEqual(1);
      expect(p.selfInquiryLevel).toBeLessThanOrEqual(7);
      expect(p.paths.length).toBeGreaterThan(0);
    }
  });

  it("every loop category the personas claim exists in the 650-loop catalog", () => {
    const realCategories = new Set(LOOPS.map((l) => String(l.category)));
    for (const p of PERSONA_SEEDS) {
      for (const cat of p.loopCategories) {
        expect(realCategories.has(cat), `${p.id} → ${cat}`).toBe(true);
      }
    }
  });

  it("software engineer resolves a work-weighted domain", () => {
    const dev = getPersona("software_engineer")!;
    expect(topDomain(dev)).toBe("work");
  });
});

describe("persona intent", () => {
  it("produces a complete intent for the software engineer", () => {
    const intent = personaIntent("software_engineer", { date: "2026-12-19", gate: "evening", energy: "low", minutes: 8 });
    expect(intent.personaId).toBe("software_engineer");
    expect(intent.domain).toBe("work");
    expect(getLoopById(intent.loop.id)?.id).toBe(intent.loop.id); // a real catalog loop
    expect(intent.observationLevel).toBe(3);
    expect(intent.selfInquiryLevel).toBe(2);
    expect(intent.pathSlug).toBe("karma");
    expect(intent.pathLevel).toBeGreaterThanOrEqual(1);
    expect(intent.gate).toBe("evening");
    expect(intent.energy).toBe("low");
    expect(intent.minutes).toBe(8);
    expect(intent.intentText).toContain(intent.loop.name);
  });

  it("is deterministic for the same day and gate", () => {
    const a = personaIntent("founder", { date: "2026-12-19", gate: "morning" });
    const b = personaIntent("founder", { date: "2026-12-19", gate: "morning" });
    expect(a.loop.id).toBe(b.loop.id);
    expect(a.intentText).toBe(b.intentText);
  });

  it("picks a loop that belongs to the persona's loop categories", () => {
    for (const p of PERSONA_SEEDS) {
      const loop = pickLoopForPersona(p, "2026-12-19|morning");
      expect(p.loopCategories.map(String), p.id).toContain(String(loop.category));
    }
  });

  it("resolves a real path slug and a level 1–6", () => {
    const slugs = new Set(EXPERIENCE_PATHS.map((path) => path.slug));
    for (const p of PERSONA_SEEDS) {
      const resolved = pathLevelFor(p, p.paths[0]);
      expect(slugs.has(resolved.pathSlug), p.id).toBe(true);
      expect(resolved.pathLevel, p.id).toBeGreaterThanOrEqual(1);
      expect(resolved.pathLevel, p.id).toBeLessThanOrEqual(6);
      expect(resolved.title.length, p.id).toBeGreaterThan(0);
    }
  });

  it("builds one intent per persona for a day", () => {
    const intents = allPersonaIntents("2026-12-19");
    expect(intents).toHaveLength(20);
    for (const intent of intents) {
      expect(intent.intentText.trim().length).toBeGreaterThan(0);
      expect(intent.minutes).toBeGreaterThanOrEqual(1);
    }
  });
});
