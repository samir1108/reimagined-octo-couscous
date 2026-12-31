import { describe, expect, it } from "vitest";
import {
  evaluateExperiment,
  phaseForDay,
  predictionCalibration,
  proposeExperiment,
  recordExperimentDay,
  startExperiment,
} from "@/lib/intelligence/experimentEngine";
import { scoreForecast, type Forecast } from "@/lib/intelligence/prediction";

function experiment(consent = true) {
  return proposeExperiment({
    id: "exp1",
    question: "Does a 5-min wind-down improve my sleep quality?",
    intervention: "5-min wind-down",
    metric: "sleep quality",
    metricScale: 10,
    confounders: ["caffeine"],
    consentGiven: consent,
  });
}

describe("N-of-1 experiment engine (F18)", () => {
  it("needs consent to start and alternates baseline/exposure blocks", () => {
    const blocked = startExperiment(experiment(false));
    expect(blocked.started).toBe(false);
    expect(blocked.experiment.status).toBe("proposed");
    const started = startExperiment(experiment(true));
    expect(started.started).toBe(true);
    expect(started.experiment.status).toBe("running");

    expect(phaseForDay(0)).toBe("baseline");
    expect(phaseForDay(2)).toBe("baseline");
    expect(phaseForDay(3)).toBe("exposure");
    expect(phaseForDay(6)).toBe("baseline");
  });

  it("records into the assigned phase and refuses a premature verdict", () => {
    let exp = experiment();
    exp = recordExperimentDay(exp, 0, 5);
    exp = recordExperimentDay(exp, 1, 5);
    const early = evaluateExperiment(exp);
    expect(early.estimate.sufficient).toBe(false);
    expect(early.actionable).toBe(false);
    expect(early.caveat.toLowerCase()).toContain("not enough observations");
  });

  it("reports an actionable effect with honest caveat when phases differ clearly", () => {
    let exp = experiment();
    const values = [5, 5, 5, 8, 8, 8];
    values.forEach((v, i) => {
      exp = recordExperimentDay(exp, i, v);
    });
    const verdict = evaluateExperiment(exp);
    expect(verdict.estimate.sufficient).toBe(true);
    expect(verdict.estimate.effect).toBeCloseTo(3, 1);
    expect(verdict.actionable).toBe(true);
    expect(verdict.caveat).toContain("not proof");
    expect(verdict.caveat).toContain("caffeine");
  });

  it("calibrates forecasts by coverage and width", () => {
    const forecast = (id: string, value: number): Forecast => ({
      id, kind: "energy", value, low: value - 0.1, high: value + 0.1,
      madeAt: "2026-12-01T00:00:00Z", horizonHours: 24, evidence: 6,
      modelVersion: "v1", limitations: ["not a lab"],
    });
    const scores = [
      scoreForecast(forecast("f1", 0.5), 0.52),
      scoreForecast(forecast("f2", 0.4), 0.41),
      scoreForecast(forecast("f3", 0.3), 0.31),
      scoreForecast(forecast("f4", 0.6), 0.59),
      scoreForecast(forecast("f5", 0.7), 0.71),
    ];
    const cal = predictionCalibration(scores);
    expect(cal.reliability.scored).toBe(5);
    expect(cal.reliability.coverage).toBe(1);
    expect(cal.honest).toBe(true);
    expect(cal.summary).toContain("inside their stated ranges");
  });
});
