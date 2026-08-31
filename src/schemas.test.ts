import { describe, expect, it } from "vitest";
import { allocationArgsSchema, parseArgs } from "./schemas";

describe("allocationArgsSchema", () => {
  it("rejects overlong item IDs", () => {
    expect(() =>
      parseArgs(allocationArgsSchema, {
        itemIds: ["x".repeat(81)],
        rationale: "A bounded request."
      })
    ).toThrow(/80 characters/);
  });

  it("rejects oversized item arrays", () => {
    expect(() =>
      parseArgs(allocationArgsSchema, {
        itemIds: Array.from({ length: 51 }, (_, index) => `item-${index}`),
        rationale: "A bounded request."
      })
    ).toThrow(/at most 50/);
  });
});
