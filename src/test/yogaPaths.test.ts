import { describe, expect, it } from "vitest";

import { SESSION_DOMAINS } from "@/lib/session/universe/taxonomy";
import {
  YOGA_PATHS,
  YOGA_PATH_IDS,
  getYogaPath,
  getUniverseSession,
  listUniverseSessions,
  retrieveUniverseSession,
  yogaPathCoverage,
  yogaPathsForDomain,
  yogaPathsForIntent,
  yogaParts,
  yogaPartsForPath,
} from "@/lib/session/universe";
import { decideSession } from "@/lib/session-shell/sessionEngine";

/**
 * The four classical yogic paths (Karma, Bhakti, Jnana, Raja) and the eleven
 * 7-day parts are first-class in the session universe and the composer — not
 * just observation or bhakti.
 */

describe("four yogic paths + eleven parts", () => {
  it("ships the four classical paths with valid universe domains", () => {
    expect(YOGA_PATH_IDS).toEqual(["karma", "bhakti", "jnana", "raja"]);
    expect(YOGA_PATHS).toHaveLength(4);
    const known = new Set(SESSION_DOMAINS.map((d) => d.id));
    for (const path of YOGA_PATHS) {
      expect(path.name).toContain("Yoga");
      expect(path.domains.length).toBeGreaterThanOrEqual(5);
      for (const d of path.domains) expect(known.has(d), `${path.id} → ${d}`).toBe(true);
      expect(path.levelNames.length).toBeGreaterThanOrEqual(6);
    }
    expect(getYogaPath("bhakti")?.name).toBe("Bhakti Yoga");
    expect(yogaPathsForDomain("compassion")).toContain("bhakti");
    expect(yogaPathsForDomain("self_inquiry")).toContain("jnana");
    expect(yogaPathsForDomain("discipline")).toContain("karma");
    expect(yogaPathsForDomain("breath")).toContain("raja");
  });

  it("maps the eleven 7-day parts into real universe sessions, covering all four paths", () => {
    const parts = yogaParts();
    expect(parts).toHaveLength(11);
    expect(yogaPathCoverage().every((c) => c.parts > 0)).toBe(true);
    for (const path of YOGA_PATH_IDS) {
      expect(yogaPartsForPath(path).length, path).toBeGreaterThan(0);
    }
    for (const part of parts) {
      expect(part.days).toHaveLength(7);
      const path = getYogaPath(part.path)!;
      for (const day of part.days) {
        expect(path.domains).toContain(day.universeDomain);
        const session = getUniverseSession(day.variantId);
        expect(session, `${part.slug} day ${day.day} → ${day.variantId}`).not.toBeNull();
        expect(session!.classification.domain).toBe(day.universeDomain);
        expect(session!.yogaPaths.length).toBeGreaterThan(0);
      }
    }
    // The Meera part is Bhakti; the Ramana part is Jnana; Krishna is Karma.
    expect(parts.find((p) => p.slug === "heart-open-with-meera")?.path).toBe("bhakti");
    expect(parts.find((p) => p.slug === "inner-witness-with-ramana")?.path).toBe("jnana");
    expect(parts.find((p) => p.slug === "decision-making-with-krishna")?.path).toBe("karma");
  });

  it("gives every session its yogic paths and filters by them", () => {
    const session = getUniverseSession("CS-BRT-001-wk-i-gu")!;
    expect(session.yogaPaths).toContain("raja");
    const bhakti = listUniverseSessions({ yogaPath: "bhakti", limit: 25 });
    expect(bhakti.total).toBeGreaterThan(0);
    const allowed = new Set(getYogaPath("bhakti")!.domains);
    expect(bhakti.sessions.every((s) => allowed.has(s.classification.domain))).toBe(true);
  });

  it("reads the yogic path from the reader's words", () => {
    expect(yogaPathsForIntent("i want to practice devotion and love")).toContain("bhakti");
    expect(yogaPathsForIntent("who am i really")).toContain("jnana");
    expect(yogaPathsForIntent("my focus and breath are scattered")).toContain("raja");
    expect(yogaPathsForIntent("i want to do my duty at work")).toContain("karma");
    expect(yogaPathsForIntent("")).toEqual([]);
  });

  it("steers universe retrieval through a chosen path", () => {
    for (const path of YOGA_PATH_IDS) {
      const pick = retrieveUniverseSession({ yogaPath: path, minutes: 10 });
      expect(pick.session, path).not.toBeNull();
      expect(getYogaPath(path)!.domains).toContain(pick.session!.classification.domain);
    }
    const karma = retrieveUniverseSession({ intent: "service and duty", yogaPath: "karma", minutes: 10 });
    expect(karma.session?.yogaPaths).toContain("karma");
  });

  it("steers the composer's framework through the four paths, but never over rest", () => {
    const frameworks = new Set<string>();
    for (const path of YOGA_PATH_IDS) {
      const d = decideSession({ minutes: 12, yogaPath: path });
      frameworks.add(d.framework.id);
      expect(d.reasons.join(" ")).toContain(`yoga path ${path}`);
    }
    expect(frameworks.size).toBeGreaterThanOrEqual(3);

    // A resting brain still outranks the path rotation.
    const rest = decideSession({
      minutes: 10,
      yogaPath: "bhakti",
      brain: { action: "rest", weakest: null, weakestDomain: null, coverage: 0.5, contradictions: 0, reason: "tired" },
    });
    expect(rest.framework.id).toBe("sleep_release");
    expect(rest.reasons.join(" ")).toContain("brain:rest");
  });
});
