import { DEMO_ITEMS, DEMO_TRAVELERS } from "../fixtures";
import { validateAllocation } from "../validation";
import { EVAL_SCENARIOS, type EvalScenario } from "./scenarios";
import {
  CATALOG_ORDERINGS,
  baselineStrategy,
  correctionStrategy,
  orderItems,
  refinedStrategy,
  type CatalogOrdering
} from "./strategies";

export type SchemaVersion = "baseline" | "refined";

export const SCHEMA_VERSIONS: SchemaVersion[] = ["baseline", "refined"];

export type TrialOutcome = {
  schemaVersion: SchemaVersion;
  scenario: string;
  ordering: CatalogOrdering;
  firstPassSucceeded: boolean;
  taskSucceeded: boolean;
  hardConstraintViolations: number;
  invalidCalls: number;
  humanInterventions: number;
  totalInteractions: number;
};

export type ScenarioSummary = {
  schemaVersion: SchemaVersion;
  scenario: string;
  trialCount: number;
  firstPassSucceeded: number;
  tasksSucceeded: number;
  hardConstraintViolations: number;
  invalidCalls: number;
  humanInterventions: number;
  totalInteractions: number;
};

// A proposal is "invalid" (as opposed to merely violating a hard constraint)
// when it would fail resolveItems() itself — duplicate or unknown item IDs,
// matching resolveItems()'s actual throw conditions in src/validation.ts.
// An empty list is NOT one of them — resolveItems() returns [] for it, and
// validateAllocation() judges it on its own merits (e.g. a missing-must-have
// violation), so this deliberately does not special-case it. Neither
// scripted strategy constructs a duplicate/unknown ID (they only ever pick
// real, distinct catalog IDs), so this is expected to be 0 in most runs;
// it's still computed honestly rather than hardcoded, and covers the case
// if that ever changes.
function countInvalidCalls(items: typeof DEMO_ITEMS, itemIds: string[]): number {
  const seen = new Set<string>();
  for (const id of itemIds) {
    if (seen.has(id)) return 1;
    seen.add(id);
    if (!items.some((item) => item.id === id)) return 1;
  }
  return 0;
}

// One scripted trial: propose, and — if the first attempt violates a hard
// constraint — one revision (standing in for a human rejecting an invalid
// proposal and the agent trying again), then stop. Every step this function
// takes is counted; nothing here is a fabricated constant.
function runTrial(
  schemaVersion: SchemaVersion,
  scenario: EvalScenario,
  ordering: CatalogOrdering
): TrialOutcome {
  const orderedItems = orderItems(DEMO_ITEMS, ordering);
  let totalInteractions = 1; // get_trip_context

  const first =
    schemaVersion === "baseline"
      ? baselineStrategy(orderedItems, DEMO_TRAVELERS)
      : refinedStrategy(orderedItems, scenario.constraints, DEMO_TRAVELERS);
  totalInteractions += 1; // propose_allocation

  let itemIds = first.itemIds;
  let invalidCalls = countInvalidCalls(DEMO_ITEMS, itemIds);
  let hardConstraintViolations = 0;
  let humanInterventions = 0;

  let validation = invalidCalls === 0
    ? validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, scenario.constraints, itemIds)
    : null;
  if (validation) hardConstraintViolations += validation.violations.length;

  const firstPassSucceeded = Boolean(validation?.valid);
  let taskSucceeded = firstPassSucceeded;

  if (!taskSucceeded) {
    humanInterventions += 1; // the human's reject
    totalInteractions += 1; // revise_allocation
    const corrected = correctionStrategy(DEMO_ITEMS, scenario.constraints, DEMO_TRAVELERS, itemIds);
    itemIds = corrected.itemIds;
    const revisedInvalid = countInvalidCalls(DEMO_ITEMS, itemIds);
    invalidCalls += revisedInvalid;
    validation = revisedInvalid === 0
      ? validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, scenario.constraints, itemIds)
      : null;
    if (validation) hardConstraintViolations += validation.violations.length;
    taskSucceeded = Boolean(validation?.valid);
  }

  if (taskSucceeded) {
    totalInteractions += 2; // human approve + agent lock
  }

  return {
    schemaVersion,
    scenario: scenario.name,
    ordering,
    firstPassSucceeded,
    taskSucceeded,
    hardConstraintViolations,
    invalidCalls,
    humanInterventions,
    totalInteractions
  };
}

export function runAllTrials(): TrialOutcome[] {
  const outcomes: TrialOutcome[] = [];
  for (const schemaVersion of SCHEMA_VERSIONS) {
    for (const scenario of EVAL_SCENARIOS) {
      for (const ordering of CATALOG_ORDERINGS) {
        outcomes.push(runTrial(schemaVersion, scenario, ordering));
      }
    }
  }
  return outcomes;
}

export function summarizeByScenario(outcomes: TrialOutcome[]): ScenarioSummary[] {
  const groups = new Map<string, TrialOutcome[]>();
  for (const outcome of outcomes) {
    const key = `${outcome.schemaVersion}::${outcome.scenario}`;
    const group = groups.get(key) ?? [];
    group.push(outcome);
    groups.set(key, group);
  }

  return [...groups.entries()].map(([, trials]) => ({
    schemaVersion: trials[0].schemaVersion,
    scenario: trials[0].scenario,
    trialCount: trials.length,
    firstPassSucceeded: trials.filter((trial) => trial.firstPassSucceeded).length,
    tasksSucceeded: trials.filter((t) => t.taskSucceeded).length,
    hardConstraintViolations: trials.reduce((sum, t) => sum + t.hardConstraintViolations, 0),
    invalidCalls: trials.reduce((sum, t) => sum + t.invalidCalls, 0),
    humanInterventions: trials.reduce((sum, t) => sum + t.humanInterventions, 0),
    totalInteractions: trials.reduce((sum, t) => sum + t.totalInteractions, 0)
  }));
}

export function summarizeBySchemaVersion(outcomes: TrialOutcome[]): ScenarioSummary[] {
  const groups = new Map<SchemaVersion, TrialOutcome[]>();
  for (const outcome of outcomes) {
    const group = groups.get(outcome.schemaVersion) ?? [];
    group.push(outcome);
    groups.set(outcome.schemaVersion, group);
  }

  return SCHEMA_VERSIONS.map((schemaVersion) => {
    const trials = groups.get(schemaVersion) ?? [];
    return {
      schemaVersion,
      scenario: "all scenarios",
      trialCount: trials.length,
      firstPassSucceeded: trials.filter((trial) => trial.firstPassSucceeded).length,
      tasksSucceeded: trials.filter((t) => t.taskSucceeded).length,
      hardConstraintViolations: trials.reduce((sum, t) => sum + t.hardConstraintViolations, 0),
      invalidCalls: trials.reduce((sum, t) => sum + t.invalidCalls, 0),
      humanInterventions: trials.reduce((sum, t) => sum + t.humanInterventions, 0),
      totalInteractions: trials.reduce((sum, t) => sum + t.totalInteractions, 0)
    };
  });
}
