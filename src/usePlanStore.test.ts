import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { usePlanStore } from "./usePlanStore";

const VALID_ITEM_IDS = ["lodge-cabin", "act-spa", "act-museum", "trans-bikes"];

function approveAllTravelers(actions: ReturnType<typeof usePlanStore>["actions"]) {
  actions.approveProposal("maya");
  actions.approveProposal("alex");
  actions.approveProposal("sam");
}

describe("usePlanStore", () => {
  it("starts with no proposal in setup status", () => {
    const { result } = renderHook(() => usePlanStore());
    expect(result.current.state.status).toBe("setup");
    expect(result.current.state.proposal).toBeNull();
    expect(result.current.state.validation).toBeNull();
  });

  it("moves a valid proposal to review", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(VALID_ITEM_IDS, "A fair mix.");
    });
    expect(result.current.state.status).toBe("review");
    expect(result.current.state.proposal?.itemIds).toEqual(VALID_ITEM_IDS);
    expect(result.current.state.validation?.valid).toBe(true);
  });

  it("rejects a second proposal while one already exists", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(VALID_ITEM_IDS, "First pass.");
    });
    expect(() =>
      act(() => {
        result.current.actions.proposeAllocation(["lodge-cabin"], "Second pass.");
      })
    ).toThrow(/already exists/);
  });

  it("keeps a proposal in review even when it violates constraints, but marks it invalid", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(["act-zipline"], "Missing the cabin.");
    });
    expect(result.current.state.status).toBe("review");
    expect(result.current.state.validation?.valid).toBe(false);
  });

  it("approves only a currently valid proposal awaiting review", () => {
    const { result } = renderHook(() => usePlanStore());
    expect(() =>
      act(() => {
        result.current.actions.approveProposal("maya");
      })
    ).toThrow(/currently valid/);

    act(() => {
      result.current.actions.proposeAllocation(["act-zipline"], "Invalid.");
    });
    expect(() =>
      act(() => {
        result.current.actions.approveProposal("maya");
      })
    ).toThrow(/currently valid/);

    act(() => {
      result.current.actions.rejectProposal();
      result.current.actions.proposeAllocation(VALID_ITEM_IDS, "Valid.");
      result.current.actions.approveProposal("maya");
    });
    expect(result.current.state.status).toBe("review");
    expect(result.current.state.approvedTravelerIds).toEqual(["maya"]);

    act(() => {
      result.current.actions.approveProposal("alex");
      result.current.actions.approveProposal("sam");
    });
    expect(result.current.state.status).toBe("approved");
  });

  it("clears approval and returns to review when a constraint changes", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(VALID_ITEM_IDS, "Valid.");
      approveAllTravelers(result.current.actions);
    });
    expect(result.current.state.status).toBe("approved");

    act(() => {
      result.current.actions.updateConstraints({ buffer: 1650 });
    });
    expect(result.current.state.status).toBe("review");
    expect(result.current.state.validation?.valid).toBe(false);
    expect(result.current.state.approvedTravelerIds).toEqual([]);
  });

  it("clears the proposal entirely on reject, allowing a fresh proposal", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(VALID_ITEM_IDS, "Valid.");
      result.current.actions.rejectProposal();
    });
    expect(result.current.state.status).toBe("setup");
    expect(result.current.state.proposal).toBeNull();

    act(() => {
      result.current.actions.proposeAllocation(["lodge-cabin"], "New plan.");
    });
    expect(result.current.state.proposal?.itemIds).toEqual(["lodge-cabin"]);
  });

  it("locks only a currently valid approved proposal, then blocks further changes", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(VALID_ITEM_IDS, "Valid.");
    });
    expect(() =>
      act(() => {
        result.current.actions.lockAllocation();
      })
    ).toThrow(/currently valid approved/);

    act(() => {
      approveAllTravelers(result.current.actions);
      result.current.actions.lockAllocation();
    });
    expect(result.current.state.status).toBe("locked");

    expect(() =>
      act(() => {
        result.current.actions.updateConstraints({ buffer: 50 });
      })
    ).toThrow(/locked/);
    expect(() =>
      act(() => {
        result.current.actions.rejectProposal();
      })
    ).toThrow(/no proposal to reject/);
  });

  it("persists a locked plan and restores it on the next store mount", () => {
    const first = renderHook(() => usePlanStore());
    act(() => {
      first.result.current.actions.proposeAllocation(VALID_ITEM_IDS, "Durable plan.");
      approveAllTravelers(first.result.current.actions);
      first.result.current.actions.lockAllocation();
    });
    first.unmount();

    const restored = renderHook(() => usePlanStore());
    expect(restored.result.current.state.status).toBe("locked");
    expect(restored.result.current.state.snapshotSource).toBe("local");
    expect(restored.result.current.state.proposal?.itemIds).toEqual(VALID_ITEM_IDS);
  });

  it("revises the complete allocation and returns to review", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(["act-zipline"], "First idea.");
      result.current.actions.reviseAllocation(VALID_ITEM_IDS, "Better idea.");
    });
    expect(result.current.state.status).toBe("review");
    expect(result.current.state.proposal?.itemIds).toEqual(VALID_ITEM_IDS);
    expect(result.current.state.validation?.valid).toBe(true);
  });

  it("clears partial traveler approvals when a proposal is revised", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(VALID_ITEM_IDS, "First valid idea.");
      result.current.actions.approveProposal("maya");
      result.current.actions.reviseAllocation(VALID_ITEM_IDS, "Revised idea.");
    });
    expect(result.current.state.status).toBe("review");
    expect(result.current.state.approvedTravelerIds).toEqual([]);
  });

  it("rejects duplicate or unknown traveler approvals", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(VALID_ITEM_IDS, "Valid.");
      result.current.actions.approveProposal("maya");
    });
    expect(() =>
      act(() => result.current.actions.approveProposal("maya"))
    ).toThrow(/currently valid/);
    expect(() =>
      act(() => result.current.actions.approveProposal("unknown"))
    ).toThrow(/currently valid/);
  });

  it("resets a locked plan into a clean preset-ready setup state", () => {
    const { result } = renderHook(() => usePlanStore());
    act(() => {
      result.current.actions.proposeAllocation(VALID_ITEM_IDS, "Valid.");
      approveAllTravelers(result.current.actions);
      result.current.actions.lockAllocation();
      window.history.replaceState(null, "", "/#plan=stale-shared-payload");
      result.current.actions.resetPlan({
        buffer: 400,
        mustHaveItemIds: ["lodge-hostel"],
        vetoedItemIds: [],
        vetoedTags: ["luxury"],
        preferredItemIds: ["food-picnic"]
      });
    });

    expect(result.current.state.status).toBe("setup");
    expect(result.current.state.proposal).toBeNull();
    expect(result.current.state.validation).toBeNull();
    expect(result.current.state.trace).toEqual([]);
    expect(result.current.state.proposalCount).toBe(0);
    expect(result.current.state.constraints).toEqual({
      buffer: 400,
      mustHaveItemIds: ["lodge-hostel"],
      vetoedItemIds: [],
      vetoedTags: ["luxury"],
      preferredItemIds: ["food-picnic"]
    });
    expect(localStorage.length).toBe(0);
    expect(window.location.hash).toBe("");
  });
});
