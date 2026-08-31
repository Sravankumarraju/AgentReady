import { describe, expect, it } from "vitest";
import { DEMO_ITEMS, DEMO_TRAVELERS } from "../fixtures";
import { validateAllocation } from "../validation";
import type { TripConstraints } from "../types";
import { correctionStrategy } from "./strategies";

describe("correctionStrategy", () => {
  it("preserves one affordable lodging while correcting a tight plan", () => {
    const constraints: TripConstraints = {
      buffer: 900,
      mustHaveItemIds: [],
      vetoedItemIds: [],
      vetoedTags: [],
      preferredItemIds: []
    };

    const corrected = correctionStrategy(
      DEMO_ITEMS,
      constraints,
      DEMO_TRAVELERS,
      ["lodge-resort", "act-spa", "food-tasting", "trans-van"]
    );
    const lodgingIds = corrected.itemIds.filter((id) => id.startsWith("lodge-"));

    expect(lodgingIds).toEqual(["lodge-hostel"]);
    expect(
      validateAllocation(DEMO_TRAVELERS, DEMO_ITEMS, constraints, corrected.itemIds).valid
    ).toBe(true);
  });
});
