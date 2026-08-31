import { describe, expect, it } from "vitest";
import { DEFAULT_CONSTRAINTS, DEMO_ITEMS, DEMO_TRAVELERS } from "./fixtures";
import { computeFairness, computeTotals, resolveItems, validateAllocation } from "./validation";
import type { TripConstraints } from "./types";

const baseConstraints: TripConstraints = {
  buffer: 100,
  mustHaveItemIds: [],
  vetoedItemIds: [],
  vetoedTags: [],
  preferredItemIds: []
};

describe("resolveItems", () => {
  it("resolves known item IDs to catalog items", () => {
    const resolved = resolveItems(DEMO_ITEMS, ["lodge-cabin", "act-hike"]);
    expect(resolved.map((item) => item.id)).toEqual(["lodge-cabin", "act-hike"]);
  });

  it("throws on an unknown item ID", () => {
    expect(() => resolveItems(DEMO_ITEMS, ["not-a-real-item"])).toThrow(
      /does not exist/
    );
  });

  it("throws on a duplicate item ID", () => {
    expect(() =>
      resolveItems(DEMO_ITEMS, ["lodge-cabin", "lodge-cabin"])
    ).toThrow(/more than once/);
  });
});

describe("computeTotals", () => {
  it("sums pooled budget, item prices, and remaining balance", () => {
    const totals = computeTotals(
      DEMO_TRAVELERS,
      resolveItems(DEMO_ITEMS, ["lodge-cabin", "act-hike"]),
      100
    );
    expect(totals.pooledBudget).toBe(1700);
    expect(totals.itemsTotal).toBe(510);
    expect(totals.spendable).toBe(1600);
    expect(totals.remaining).toBe(1190);
  });
});

describe("computeFairness", () => {
  it("treats zero stated preferences as fully satisfied", () => {
    const fairness = computeFairness([], baseConstraints, []);
    expect(fairness.coverage).toBe(1);
    expect(fairness.meetsThreshold).toBe(true);
  });

  it("requires at least half of stated preferences to be included", () => {
    const constraints = {
      ...baseConstraints,
      preferredItemIds: ["act-spa", "food-tasting"]
    };
    expect(computeFairness([], constraints, ["act-spa"]).meetsSharedThreshold).toBe(true);
    expect(computeFairness([], constraints, []).meetsSharedThreshold).toBe(false);
  });

  it("reports representation separately for every traveler", () => {
    const fairness = computeFairness(DEMO_TRAVELERS, baseConstraints, [
      "act-spa",
      "act-museum",
      "trans-bikes"
    ]);
    expect(fairness.allTravelersRepresented).toBe(true);
    expect(fairness.travelerBreakdown).toEqual([
      expect.objectContaining({ travelerName: "Maya", represented: true }),
      expect.objectContaining({ travelerName: "Alex", represented: true }),
      expect.objectContaining({ travelerName: "Sam", represented: true })
    ]);
  });

  it("treats a traveler with no stated preferences as represented", () => {
    const fairness = computeFairness(
      [{ id: "guest", name: "Guest", contribution: 0, preferredItemIds: [] }],
      baseConstraints,
      []
    );
    expect(fairness.travelerBreakdown[0]).toMatchObject({
      preferencesTotal: 0,
      preferencesIncluded: 0,
      coverage: 1,
      represented: true
    });
  });
});

describe("validateAllocation", () => {
  it("accepts an allocation satisfying every hard constraint", () => {
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, DEFAULT_CONSTRAINTS, [
      "lodge-cabin",
      "act-spa",
      "act-museum",
      "trans-bikes"
    ]);
    expect(result.valid).toBe(true);
    expect(result.violations).toEqual([]);
  });

  it("names a traveler whose preferences are not represented", () => {
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, baseConstraints, [
      "lodge-cabin",
      "act-spa",
      "act-museum"
    ]);
    expect(result.violations).toContainEqual(
      expect.objectContaining({
        code: "unrepresented_traveler",
        message: expect.stringContaining("Sam")
      })
    );
  });

  it("requires exactly one lodging", () => {
    const missing = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, baseConstraints, [
      "act-hike"
    ]);
    expect(missing.violations).toContainEqual(
      expect.objectContaining({ code: "missing_lodging", itemIds: [] })
    );

    const multiple = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, baseConstraints, [
      "lodge-cabin",
      "lodge-hostel"
    ]);
    expect(multiple.violations).toContainEqual(
      expect.objectContaining({
        code: "multiple_lodgings",
        itemIds: ["lodge-cabin", "lodge-hostel"]
      })
    );
  });

  it("flags an allocation that exceeds the pooled budget as over_cap", () => {
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, baseConstraints, [
      "lodge-resort",
      "lodge-cabin",
      "act-zipline",
      "act-whitewater",
      "act-spa"
    ]);
    expect(result.totals.itemsTotal).toBeGreaterThan(result.totals.pooledBudget);
    expect(result.valid).toBe(false);
    expect(result.violations.map((v) => v.code)).toContain("over_cap");
  });

  it("flags an allocation that eats into the buffer as buffer_violated", () => {
    const constraints = { ...baseConstraints, buffer: 1650 };
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, constraints, [
      "lodge-cabin"
    ]);
    expect(result.valid).toBe(false);
    expect(result.violations.map((v) => v.code)).toContain("buffer_violated");
  });

  it("flags a missing must-have item", () => {
    const constraints = { ...baseConstraints, mustHaveItemIds: ["lodge-cabin"] };
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, constraints, [
      "act-hike"
    ]);
    expect(result.valid).toBe(false);
    expect(result.violations).toContainEqual(
      expect.objectContaining({
        code: "missing_must_have",
        itemIds: ["lodge-cabin"]
      })
    );
  });

  it("flags an item vetoed by ID", () => {
    const constraints = { ...baseConstraints, vetoedItemIds: ["act-zipline"] };
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, constraints, [
      "act-zipline"
    ]);
    expect(result.violations.map((v) => v.code)).toContain("contains_veto");
  });

  it("flags an item vetoed by tag", () => {
    const constraints = { ...baseConstraints, vetoedTags: ["intense"] };
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, constraints, [
      "act-whitewater"
    ]);
    expect(result.violations).toContainEqual(
      expect.objectContaining({
        code: "contains_veto",
        itemIds: ["act-whitewater"]
      })
    );
  });

  it("flags insufficient preference coverage as unfair_preferences", () => {
    const constraints = {
      ...baseConstraints,
      preferredItemIds: ["act-spa", "food-tasting", "trans-bikes"]
    };
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, constraints, [
      "lodge-cabin"
    ]);
    expect(result.violations.map((v) => v.code)).toContain("unfair_preferences");
  });

  it("flags overlapping scheduled items", () => {
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, baseConstraints, [
      "lodge-cabin",
      "act-spa",
      "act-zipline",
      "trans-bikes"
    ]);
    expect(result.violations).toContainEqual(
      expect.objectContaining({
        code: "time_conflict",
        itemIds: ["act-zipline", "act-spa"]
      })
    );
  });

  it("flags a selected item that cannot hold the whole group", () => {
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, baseConstraints, [
      "lodge-cabin",
      "act-zipline",
      "trans-bikes"
    ]);
    expect(result.violations).toContainEqual(
      expect.objectContaining({
        code: "insufficient_capacity",
        itemIds: ["act-zipline"]
      })
    );
  });

  it("flags a scheduled item without its required transport capability", () => {
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, baseConstraints, [
      "lodge-cabin",
      "act-hike"
    ]);
    expect(result.violations).toContainEqual(
      expect.objectContaining({
        code: "transport_incompatible",
        itemIds: ["act-hike"]
      })
    );
  });

  it("flags consecutive items that do not leave enough cross-location travel time", () => {
    const result = validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, baseConstraints, [
      "lodge-cabin",
      "act-hike",
      "act-spa",
      "trans-bikes"
    ]);
    expect(result.violations).toContainEqual(
      expect.objectContaining({
        code: "location_infeasible",
        itemIds: ["act-hike", "act-spa"]
      })
    );
  });

  it("throws through resolveItems for an unknown item ID", () => {
    expect(() =>
      validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, baseConstraints, ["ghost-item"])
    ).toThrow(/does not exist/);
  });
});
