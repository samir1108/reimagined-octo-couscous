import { describe, expect, it } from "vitest";

import {
  CHAKRA_DREAMS,
  DREAM_CATEGORIES,
  LUCID_SAFETY_NOTE,
  LUCID_TECHNIQUES,
  analyzeDream,
  lucidTrainingDays,
} from "@/lib/dreams/dreams";
import { deleteDreamEntry, listDreamEntries, saveDreamEntry } from "@/lib/dreams/store";
import type { DreamRow } from "@/lib/dreams/store";

/**
 * P1 — Dream Consciousness: symbolic analysis (never diagnostic), a real dream
 * log store against `dream_entries`, and the gentle lucid-training path.
 */

function fakeClient(rows: DreamRow[] = [], opts: { fail?: boolean } = {}) {
  const calls: Array<{ op: string; payload?: unknown }> = [];
  const client = {
    from(table: string) {
      void table;
      return {
        async insert(payload: Record<string, unknown>[]) {
          calls.push({ op: "insert", payload });
          if (opts.fail) return { error: { message: "boom" } };
          for (const p of payload) rows.push(p as unknown as DreamRow);
          return { error: null };
        },
        select() {
          const chain = {
            eq: () => chain,
            order: () => chain,
            async limit(n: number) {
              calls.push({ op: "select" });
              if (opts.fail) return { data: null, error: { message: "boom" } };
              return { data: rows.slice(0, n), error: null };
            },
          };
          return chain;
        },
        delete() {
          return {
            eq() {
              return {
                async eq(_c: string, id: string) {
                  calls.push({ op: "delete", payload: id });
                  if (opts.fail) return { error: { message: "boom" } };
                  const idx = rows.findIndex((r) => r.id === id);
                  if (idx >= 0) rows.splice(idx, 1);
                  return { error: null };
                },
              };
            },
          };
        },
      };
    },
  };
  return { client, rows, calls };
}

describe("dream analysis", () => {
  it("names the symbolic category from the narrative", () => {
    expect(DREAM_CATEGORIES.map((c) => c.id)).toEqual(["physical", "astral", "psychological", "spiritual", "karmic"]);
    expect(CHAKRA_DREAMS).toHaveLength(7);
    expect(analyzeDream({ narrative: "I was running, chased down the stairs, then falling" }).category).toBe("physical");
    expect(analyzeDream({ narrative: "I was flying over the planet, floating through stars and a tunnel" }).category).toBe("astral");
    expect(analyzeDream({ narrative: "My boss shouted at me in the office after an argument with my partner" }).category).toBe("psychological");
    expect(analyzeDream({ narrative: "A guru blessed me in a temple full of light during prayer" }).category).toBe("spiritual");
    expect(analyzeDream({ narrative: "The old house appeared again and again, ancestors in the ancient village" }).category).toBe("karmic");
  });

  it("picks a chakra theme, symbols and waking-loop hints", () => {
    const water = analyzeDream({ narrative: "Rain fell on the ocean and I felt emotion rising in the water" });
    expect(water.chakra).toBe("svadhishthana");
    expect(water.symbols.length).toBeGreaterThan(0);

    const fire = analyzeDream({ narrative: "A flame of fire and the power to win, bright sun" });
    expect(fire.chakra).toBe("manipura");

    const voice = analyzeDream({ narrative: "My voice spoke the truth in the class, a clear message" });
    expect(voice.chakra).toBe("vishuddha");

    const boss = analyzeDream({ narrative: "My boss gave an unexpected order and I had to control everything" });
    expect(boss.loopHints.some((h) => h.loop === "control")).toBe(true);
    expect(boss.reflectionPrompt.length).toBeGreaterThan(10);
    expect(boss.note.toLowerCase()).toContain("not");
  });

  it("clamps lucidity and vividness and handles empty input", () => {
    const a = analyzeDream({ narrative: "a dream", lucidity: 99, vividness: -4 });
    expect(a.lucidity).toBe(5);
    expect(a.vividness).toBe(1);
    const b = analyzeDream({ narrative: "" });
    expect(b.category).toBe("psychological");
    expect(b.lucidity).toBe(0);
  });

  it("ships the gentle lucid-training path with safety", () => {
    expect(LUCID_TECHNIQUES).toHaveLength(5);
    expect(LUCID_TECHNIQUES.map((t) => t.id)).toEqual(["reality_testing", "wbtb", "mild", "wild", "ssild"]);
    expect(LUCID_SAFETY_NOTE.toLowerCase()).toContain("gentle");
    const days = lucidTrainingDays();
    expect(days).toHaveLength(7);
    expect(days.map((d) => d.day)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (const day of days) expect(LUCID_TECHNIQUES.some((t) => t.id === day.techniqueId), day.title).toBe(true);
  });
});

describe("dream store (dream_entries)", () => {
  it("analyses and inserts into the existing dream_entries schema", async () => {
    const { client, rows, calls } = fakeClient();
    const res = await saveDreamEntry(client, "u1", {
      title: "Old house",
      narrative: "I was flying over water at night with stars",
      lucidity: 3,
      vividness: 4,
      emotions: ["awe"],
      at: "2026-12-20T05:00:00.000Z",
    });
    expect(res.entry).not.toBeNull();
    expect(res.entry?.category).toBe("astral");
    expect(res.entry?.chakra).toBe("svadhishthana");
    expect(calls[0].op).toBe("insert");
    expect(rows[0]).toMatchObject({
      user_id: "u1",
      content: "I was flying over water at night with stars",
      dream_date: "2026-12-20",
      lucidity_level: 3,
      vividness: 4,
      emotions: ["awe"],
    });
    expect((rows[0].ai_analysis as { title?: string }).title).toBe("Old house");
  });

  it("refuses empty input, no user, and failing inserts without throwing", async () => {
    expect((await saveDreamEntry(fakeClient().client, "u1", { narrative: "  " })).entry).toBeNull();
    expect((await saveDreamEntry(fakeClient().client, "", { narrative: "hello dream" })).entry).toBeNull();
    const failing = await saveDreamEntry(fakeClient([], { fail: true }).client, "u1", { narrative: "hello dream" });
    expect(failing.entry).toBeNull();
    expect(failing.reason).toBe("boom");
  });

  it("lists, maps and deletes dream rows", async () => {
    const rows: DreamRow[] = [
      {
        id: "d1",
        content: "I was flying above the ocean",
        emotions: ["peace"],
        symbols: ["flying", "ocean"],
        ai_decoded_theme: "Astral",
        ai_analysis: { title: "Above the sea", category: "astral", chakra: "svadhishthana", loopHints: [] },
        lucidity_level: 4,
        vividness: 5,
        created_at: "2026-12-20T05:00:00.000Z",
      },
      {
        id: "d2",
        content: "My family argued in the old house",
        emotions: [],
        symbols: [],
        ai_decoded_theme: "Psychological",
        ai_analysis: null,
        lucidity_level: 0,
        vividness: 3,
        created_at: "2026-12-19T05:00:00.000Z",
      },
    ];
    const { client } = fakeClient(rows);
    const list = await listDreamEntries(client, "u1", 10);
    expect(list).toHaveLength(2);
    expect(list[0]).toMatchObject({ id: "d1", title: "Above the sea", at: "2026-12-20T05:00:00.000Z" });
    expect(list[0].categoryLabel).toBe("Astral");
    expect(list[1].category).toBe("psychological");
    expect(list[1].title).toBe("Untitled dream");

    expect(await listDreamEntries(fakeClient([], { fail: true }).client, "u1")).toEqual([]);
    expect(await listDreamEntries(client, "")).toEqual([]);

    expect(await deleteDreamEntry(client, "u1", "d1")).toBe(true);
    expect(rows.find((r) => r.id === "d1")).toBeUndefined();
    expect(await deleteDreamEntry(fakeClient([], { fail: true }).client, "u1", "d1")).toBe(false);
    expect(await deleteDreamEntry(client, "", "d1")).toBe(false);
  });
});
