import type { TripConstraints } from "../types";

export type EvalScenario = {
  name: string;
  description: string;
  constraints: TripConstraints;
};

// Five constraint variants over the same real travelers/catalog (src/fixtures.ts),
// chosen to each stress a different one of the five hard-constraint checks in
// src/validation.ts, so the baseline-vs-refined comparison isn't hand-tuned to
// flatter one strategy.
export const EVAL_SCENARIOS: EvalScenario[] = [
  {
    name: "demo-default",
    description: "The plan's own demo story: $100 buffer, keep the cabin, veto intense activities.",
    constraints: {
      buffer: 100,
      mustHaveItemIds: ["lodge-cabin"],
      vetoedItemIds: [],
      vetoedTags: ["intense"],
      preferredItemIds: ["act-spa", "food-tasting", "trans-bikes"]
    }
  },
  {
    name: "tight-buffer",
    description: "A large protected buffer, stressing the cap/buffer checks specifically.",
    constraints: {
      buffer: 900,
      mustHaveItemIds: ["lodge-cabin"],
      vetoedItemIds: [],
      vetoedTags: ["intense"],
      preferredItemIds: ["act-spa"]
    }
  },
  {
    name: "many-must-haves",
    description: "Three required items, stressing the must-have check specifically.",
    constraints: {
      buffer: 100,
      mustHaveItemIds: ["lodge-cabin", "trans-van", "trans-shuttle"],
      vetoedItemIds: [],
      vetoedTags: [],
      preferredItemIds: ["act-spa"]
    }
  },
  {
    name: "heavy-vetoes",
    description: "Three vetoed tags, stressing the veto check specifically.",
    constraints: {
      buffer: 100,
      mustHaveItemIds: ["lodge-cabin"],
      vetoedItemIds: [],
      vetoedTags: ["intense", "luxury", "resort"],
      preferredItemIds: ["act-hike", "act-museum", "food-groceries"]
    }
  },
  {
    name: "no-constraints",
    description: "No buffer, must-haves, vetoes, or preferences — the easiest case for both strategies.",
    constraints: {
      buffer: 0,
      mustHaveItemIds: [],
      vetoedItemIds: [],
      vetoedTags: [],
      preferredItemIds: []
    }
  }
];
