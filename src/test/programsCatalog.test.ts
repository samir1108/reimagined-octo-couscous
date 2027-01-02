import { describe, expect, it } from "vitest";
import { ALL_ATOMS, ALL_PROGRAMS_V3, PROGRAM_DOMAINS, getAtomById } from "@/lib/programs";

describe("programs catalog", () => {
  it("keeps atom ids unique", () => {
    const ids = ALL_ATOMS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has unique program ids and titles", () => {
    const ids = ALL_PROGRAMS_V3.map((p) => p.id);
    const titles = ALL_PROGRAMS_V3.map((p) => p.title.toLowerCase());
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("every program is structurally valid and references real atoms", () => {
    const problems: string[] = [];
    for (const p of ALL_PROGRAMS_V3) {
      if (!PROGRAM_DOMAINS.includes(p.category as (typeof PROGRAM_DOMAINS)[number])) {
        problems.push(`${p.id}: unknown domain ${p.category}`);
      }
      if (p.totalSessions !== p.sessions.length) problems.push(`${p.id}: totalSessions mismatch`);
      const phaseSum = p.phases.reduce((n, ph) => n + ph.sessions, 0);
      if (phaseSum !== p.sessions.length) problems.push(`${p.id}: phases sum ${phaseSum}`);
      p.sessions.forEach((s, i) => {
        if (s.index !== i + 1) problems.push(`${p.id}: session index ${s.index} at ${i}`);
        if (!s.intent?.trim()) problems.push(`${p.id}: empty intent at ${i}`);
        if (!s.required?.length) problems.push(`${p.id}: no atoms at ${i}`);
        if (s.targetMinutes < 1 || s.targetMinutes > 45) problems.push(`${p.id}: minutes ${s.targetMinutes}`);
        for (const id of s.required) {
          if (!getAtomById(id)) problems.push(`${p.id}: missing atom ${id}`);
        }
      });
      const seqs = p.sessions.map((s) => s.required.join("|"));
      if (new Set(seqs).size !== seqs.length) problems.push(`${p.id}: duplicate session sequence`);
    }
    expect(problems).toEqual([]);
  });

  it("every atom has sane durations and a label", () => {
    const problems: string[] = [];
    for (const a of ALL_ATOMS) {
      if (!a.label?.trim()) problems.push(`${a.id}: no label`);
      if (a.durationSec.min > a.durationSec.typical || a.durationSec.typical > a.durationSec.max) {
        problems.push(`${a.id}: duration order`);
      }
    }
    expect(problems).toEqual([]);
  });
});
