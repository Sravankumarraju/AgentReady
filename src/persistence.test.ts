import { describe, expect, it } from "vitest";
import {
  LOCKED_PLAN_STORAGE_KEY,
  MAX_SHARE_PAYLOAD_LENGTH,
  createFreshPlanState,
  createLockedPlanSnapshot,
  decodeSharePayload,
  encodeSharePayload,
  persistLockedPlan,
  restoreInitialPlanState
} from "./persistence";
import { validateAllocation } from "./validation";

const VALID_ITEM_IDS = ["lodge-cabin", "act-spa", "act-museum", "trans-bikes"];

function lockedState() {
  const state = createFreshPlanState();
  const proposal = { itemIds: VALID_ITEM_IDS, rationale: "A durable fair plan." };
  const validation = validateAllocation(
    state.travelers,
    state.items,
    state.constraints,
    proposal.itemIds
  );
  return {
    ...state,
    proposal,
    validation,
    approvedTravelerIds: state.travelers.map((traveler) => traveler.id),
    status: "locked" as const,
    snapshotSource: "local" as const
  };
}

describe("locked plan persistence", () => {
  it("round-trips a bounded versioned share payload", () => {
    const snapshot = createLockedPlanSnapshot(lockedState());
    const payload = encodeSharePayload(snapshot);
    expect(payload.length).toBeLessThan(MAX_SHARE_PAYLOAD_LENGTH);
    expect(decodeSharePayload(payload)).toEqual(snapshot);
  });

  it("restores a valid locally stored locked plan after revalidation", () => {
    const state = lockedState();
    persistLockedPlan(state);
    const restored = restoreInitialPlanState();
    expect(restored).toMatchObject({ status: "locked", snapshotSource: "local" });
    expect(restored?.validation?.valid).toBe(true);
  });

  it("prefers a shared hash and marks it read-only", () => {
    const payload = encodeSharePayload(createLockedPlanSnapshot(lockedState()));
    window.history.replaceState(null, "", `/#plan=${payload}`);
    const restored = restoreInitialPlanState();
    expect(restored).toMatchObject({ status: "locked", snapshotSource: "shared" });
  });

  it("fails closed for malformed, oversized, unknown-version, unknown-item, or invalid snapshots", () => {
    expect(decodeSharePayload("not-base64-json")).toBeNull();
    expect(decodeSharePayload("a".repeat(MAX_SHARE_PAYLOAD_LENGTH + 1))).toBeNull();

    localStorage.setItem(LOCKED_PLAN_STORAGE_KEY, JSON.stringify({ version: 2 }));
    expect(restoreInitialPlanState()).toBeNull();

    const unknownItem = createLockedPlanSnapshot(lockedState());
    unknownItem.proposal.itemIds = ["ghost-item"];
    localStorage.setItem(LOCKED_PLAN_STORAGE_KEY, JSON.stringify(unknownItem));
    expect(restoreInitialPlanState()).toBeNull();

    const invalid = createLockedPlanSnapshot(lockedState());
    invalid.proposal.itemIds = ["lodge-cabin"];
    localStorage.setItem(LOCKED_PLAN_STORAGE_KEY, JSON.stringify(invalid));
    expect(restoreInitialPlanState()).toBeNull();
  });
});
