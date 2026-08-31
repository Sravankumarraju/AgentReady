import { describe, expect, it } from "vitest";
import { runAllTrials, summarizeByScenario, summarizeBySchemaVersion } from "./runEvaluation";
import { EVAL_SCENARIOS } from "./scenarios";
import { CATALOG_ORDERINGS } from "./strategies";

describe("runAllTrials", () => {
  it("runs one trial per schema version × scenario × catalog ordering", () => {
    const outcomes = runAllTrials();
    expect(outcomes).toHaveLength(2 * EVAL_SCENARIOS.length * CATALOG_ORDERINGS.length);
  });

  it("never produces a negative or NaN metric", () => {
    for (const outcome of runAllTrials()) {
      expect(outcome.hardConstraintViolations).toBeGreaterThanOrEqual(0);
      expect(outcome.invalidCalls).toBeGreaterThanOrEqual(0);
      expect(outcome.humanInterventions).toBeGreaterThanOrEqual(0);
      expect(outcome.totalInteractions).toBeGreaterThan(0);
    }
  });
});

describe("summarizeBySchemaVersion", () => {
  it("shows the refined schema succeeding at least as often as baseline, with fewer violations", () => {
    const [baseline, refined] = summarizeBySchemaVersion(runAllTrials());
    expect(baseline.schemaVersion).toBe("baseline");
    expect(refined.schemaVersion).toBe("refined");
    expect(refined.tasksSucceeded).toBeGreaterThanOrEqual(baseline.tasksSucceeded);
    expect(refined.hardConstraintViolations).toBeLessThan(baseline.hardConstraintViolations);
  });

  it("the refined schema succeeds on every scripted scenario", () => {
    const [, refined] = summarizeBySchemaVersion(runAllTrials());
    expect(refined.tasksSucceeded).toBe(refined.trialCount);
    expect(refined.firstPassSucceeded).toBe(refined.trialCount);
  });

  it("records the baseline's correction burden separately from final completion", () => {
    const [baseline, refined] = summarizeBySchemaVersion(runAllTrials());
    expect(baseline.tasksSucceeded).toBe(baseline.trialCount);
    expect(baseline.firstPassSucceeded).toBeLessThan(baseline.trialCount);
    expect(baseline.humanInterventions).toBeGreaterThan(refined.humanInterventions);
  });
});

describe("summarizeByScenario", () => {
  it("produces one row per schema version × scenario", () => {
    const summaries = summarizeByScenario(runAllTrials());
    expect(summaries).toHaveLength(2 * EVAL_SCENARIOS.length);
    for (const summary of summaries) {
      expect(summary.trialCount).toBe(CATALOG_ORDERINGS.length);
    }
  });
});
