import { describe, expect, it } from "vitest";

import {
  AYURVEDA_QUESTIONS,
  DOSHAS,
  WISDOM_SYSTEMS,
  biorhythm,
  chaldeanNumerology,
  chineseZodiac,
  dailyDraw,
  ichingOfDay,
  karmicDebt,
  oracleOfDay,
  runeOfDay,
  scoreDoshas,
  tarotOfDay,
  westernSunSign,
} from "@/lib/wisdom/systems";

/**
 * P1 — the 15 wisdom systems as deterministic, offline symbolic reflection:
 * honest statuses (live/new/coming), never presented as prediction/measurement.
 */

const DATE = new Date("2026-12-20T08:00:00Z");

describe("wisdom systems hub", () => {
  it("registers all fifteen systems with unique ids and honest statuses", () => {
    expect(WISDOM_SYSTEMS).toHaveLength(15);
    expect(new Set(WISDOM_SYSTEMS.map((s) => s.id)).size).toBe(15);
    expect(WISDOM_SYSTEMS.find((s) => s.id === "human_design")?.status).toBe("coming");
    expect(WISDOM_SYSTEMS.find((s) => s.id === "gene_keys")?.status).toBe("coming");
    expect(WISDOM_SYSTEMS.find((s) => s.id === "vedic")?.status).toBe("live");
    expect(WISDOM_SYSTEMS.find((s) => s.id === "tarot")?.status).toBe("new");
  });

  it("computes Western sun signs across the year", () => {
    expect(westernSunSign("1995-03-25")).toEqual({ sign: "Aries", element: "Fire", modality: "Cardinal" });
    expect(westernSunSign("1990-12-25")?.sign).toBe("Capricorn");
    expect(westernSunSign("1992-08-01")).toEqual({ sign: "Leo", element: "Fire", modality: "Fixed" });
    expect(westernSunSign("1992-01-10")?.sign).toBe("Capricorn");
    expect(westernSunSign("1992-01-25")?.sign).toBe("Aquarius");
    expect(westernSunSign("not-a-date")).toBeNull();
    expect(westernSunSign("1992-02-30")).toBeNull();
  });

  it("computes Chinese zodiac animal and element from the year", () => {
    expect(chineseZodiac("1990-06-15")).toEqual({ animal: "Horse", element: "Metal", polarity: "Yang" });
    expect(chineseZodiac("1984-02-02")).toMatchObject({ animal: "Rat", element: "Wood" });
    expect(chineseZodiac("2000-09-09")).toMatchObject({ animal: "Dragon", polarity: "Yang" });
  });

  it("computes biorhythm cycles from the birth date", () => {
    const start = biorhythm("2000-01-01", new Date("2000-01-01T12:00:00"));
    expect(start).toMatchObject({ daysAlive: 0, physical: 0, emotional: 0, intellectual: 0 });
    const later = biorhythm("2000-01-01", new Date("2000-02-15T12:00:00"))!;
    expect(later.daysAlive).toBe(45);
    expect(later.physical).toBeGreaterThanOrEqual(-100);
    expect(later.physical).toBeLessThanOrEqual(100);
    expect(["physical", "emotional", "intellectual"]).toContain(later.dominant);
    expect(biorhythm("bad")).toBeNull();
  });

  it("computes Chaldean name numbers and karmic-debt life paths", () => {
    expect(chaldeanNumerology("Ram")).toEqual({
      name: "Ram",
      compound: 7,
      single: 7,
      note: "Symbolic resonance of the name, not a verdict.",
    });
    expect(chaldeanNumerology("A")).toBeNull();
    expect(chaldeanNumerology("")).toBeNull();

    const debt = karmicDebt("2000-04-07")!; // digits sum 13
    expect(debt.debt).toBe(13);
    expect(debt.lifePath).toBe(4);
    expect(debt.note).toContain("13");
    const plain = karmicDebt("1990-01-01")!; // sum 21 → 3, no debt
    expect(plain.debt).toBeNull();
    expect(plain.lifePath).toBe(3);
    expect(karmicDebt("nope")).toBeNull();
  });

  it("draws tarot, rune, I Ching and oracle deterministically per day", () => {
    const tarot = tarotOfDay(DATE);
    expect(tarot.index).toBeGreaterThanOrEqual(1);
    expect(tarot.index).toBeLessThanOrEqual(22);
    expect(tarot.name.length).toBeGreaterThan(2);
    expect(tarotOfDay(DATE)).toEqual(tarot);
    expect(tarot.note.toLowerCase()).toContain("not a prediction");
    expect(tarot.line.length).toBeGreaterThan(10);

    const rune = runeOfDay(DATE);
    expect(rune.index).toBeGreaterThanOrEqual(1);
    expect(rune.index).toBeLessThanOrEqual(24);
    expect(runeOfDay(DATE)).toEqual(rune);

    const iching = ichingOfDay(DATE);
    expect(iching.number).toBeGreaterThanOrEqual(1);
    expect(iching.number).toBeLessThanOrEqual(64);
    expect(iching.lines.split("\n")).toHaveLength(6);
    expect(ichingOfDay(DATE)).toEqual(iching);

    const oracle = oracleOfDay(DATE);
    expect(oracle.line.length).toBeGreaterThan(10);
    expect(oracleOfDay(DATE)).toEqual(oracle);

    const draw = dailyDraw(DATE);
    expect(draw.date).toBe("2026-12-20");
    expect(draw.tarot.name).toBe(tarot.name);
    expect(draw.rune.name).toBe(rune.name);
    expect(draw.iching.number).toBe(iching.number);
    expect(draw.oracle.line).toBe(oracle.line);

    const other = tarotOfDay(DATE, "different-reader");
    expect(other.index).toBeGreaterThanOrEqual(1);
  });

  it("scores the Ayurveda dosha reflection honestly", () => {
    expect(AYURVEDA_QUESTIONS).toHaveLength(6);
    for (const q of AYURVEDA_QUESTIONS) {
      expect(q.options.map((o) => o.dosha).sort()).toEqual(["kapha", "pitta", "vata"]);
    }
    const vata = scoreDoshas(["vata", "vata", "vata", "pitta", "kapha", "vata"]);
    expect(vata.dominant).toBe("vata");
    expect(vata.secondary).toBe("pitta");
    expect(vata.counts).toEqual({ vata: 4, pitta: 1, kapha: 1 });
    expect(vata.label).toBe("Vata dominant");
    expect(vata.balance).toEqual(DOSHAS.vata.balance);
    expect(vata.note.toLowerCase()).toContain("not a medical");

    const tie = scoreDoshas(["pitta", "kapha", "pitta", "kapha", "vata", "vata"]);
    expect(tie.counts).toEqual({ vata: 2, pitta: 2, kapha: 2 });
    expect(tie.label).toContain("-");
  });
});
