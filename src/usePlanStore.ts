import { useCallback, useMemo, useRef, useState } from "react";
import { DEFAULT_CONSTRAINTS, DEMO_ITEMS, DEMO_TRAVELERS } from "./fixtures";
import type {
  PlanState,
  Proposal,
  ToolTraceEntry,
  TripConstraints,
  ValidationResult
} from "./types";
import { validateAllocation } from "./validation";

function initialState(): PlanState {
  return {
    travelers: DEMO_TRAVELERS,
    items: DEMO_ITEMS,
    constraints: { ...DEFAULT_CONSTRAINTS },
    status: "setup",
    proposal: null,
    validation: null,
    proposalCount: 0,
    trace: [],
    registeredTools: []
  };
}

// The single source of truth for "can this proposal be approved right now" —
// both the store's guard and the UI's disabled state read this, so the rule
// can't drift out of sync between the two.
export function canApproveProposal(
  state: Pick<PlanState, "status" | "validation">
): boolean {
  return state.status === "review" && Boolean(state.validation?.valid);
}

export type PlanActions = {
  updateConstraints: (patch: Partial<TripConstraints>) => void;
  resetPlan: (constraints?: TripConstraints) => void;
  proposeAllocation: (itemIds: string[], rationale: string) => ValidationResult;
  reviseAllocation: (itemIds: string[], rationale: string) => ValidationResult;
  approveProposal: () => void;
  rejectProposal: () => void;
  lockAllocation: () => void;
  appendTrace: (entry: Omit<ToolTraceEntry, "id" | "timestamp">) => void;
  setRegisteredTools: (names: string[]) => void;
};

export function usePlanStore(): {
  state: PlanState;
  actions: PlanActions;
  getState: () => PlanState;
} {
  const [state, setState] = useState<PlanState>(initialState);

  // Tool calls can arrive before React commits the previous update. This ref
  // keeps every action synchronous and pointed at the latest committed state,
  // the same pattern the starter used for its shared todo actions.
  const stateRef = useRef(state);

  const commit = useCallback((next: PlanState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const setProposal = useCallback(
    (itemIds: string[], rationale: string): ValidationResult => {
      const current = stateRef.current;
      const validation = validateAllocation(
        current.travelers,
        current.items,
        current.constraints,
        itemIds
      );
      commit({
        ...current,
        proposal: { itemIds, rationale } satisfies Proposal,
        validation,
        proposalCount: current.proposalCount + 1,
        status: "review"
      });
      return validation;
    },
    [commit]
  );

  const updateConstraints = useCallback(
    (patch: Partial<TripConstraints>) => {
      const current = stateRef.current;
      if (current.status === "locked") {
        throw new Error("The plan is locked and its constraints can no longer change.");
      }

      const constraints = { ...current.constraints, ...patch };
      const hadProposal = current.proposal !== null;
      const validation = hadProposal
        ? validateAllocation(
            current.travelers,
            current.items,
            constraints,
            current.proposal!.itemIds
          )
        : null;

      commit({
        ...current,
        constraints,
        validation,
        // Changing a constraint clears any prior approval; a proposal still
        // awaiting review stays in review.
        status: hadProposal ? "review" : "setup"
      });
    },
    [commit]
  );

  const resetPlan = useCallback(
    (constraints: TripConstraints = DEFAULT_CONSTRAINTS) => {
      const next = initialState();
      commit({
        ...next,
        constraints: {
          ...constraints,
          mustHaveItemIds: [...constraints.mustHaveItemIds],
          vetoedItemIds: [...constraints.vetoedItemIds],
          vetoedTags: [...constraints.vetoedTags],
          preferredItemIds: [...constraints.preferredItemIds]
        }
      });
    },
    [commit]
  );

  const proposeAllocation = useCallback(
    (itemIds: string[], rationale: string): ValidationResult => {
      const current = stateRef.current;
      if (current.status !== "setup") {
        throw new Error(
          "A proposal already exists. Reject it before submitting a new one."
        );
      }
      return setProposal(itemIds, rationale);
    },
    [setProposal]
  );

  const reviseAllocation = useCallback(
    (itemIds: string[], rationale: string): ValidationResult => {
      const current = stateRef.current;
      if (current.proposal === null || current.status === "locked") {
        throw new Error("There is no revisable proposal.");
      }
      return setProposal(itemIds, rationale);
    },
    [setProposal]
  );

  const approveProposal = useCallback(() => {
    const current = stateRef.current;
    if (!canApproveProposal(current)) {
      throw new Error("Only a currently valid proposal awaiting review can be approved.");
    }
    commit({ ...current, status: "approved" });
  }, [commit]);

  const rejectProposal = useCallback(() => {
    const current = stateRef.current;
    if (current.proposal === null || current.status === "locked") {
      throw new Error("There is no proposal to reject.");
    }
    commit({ ...current, proposal: null, validation: null, status: "setup" });
  }, [commit]);

  const lockAllocation = useCallback(() => {
    const current = stateRef.current;
    if (current.status !== "approved" || !current.validation?.valid) {
      throw new Error("Only a currently valid approved proposal can be locked.");
    }
    commit({ ...current, status: "locked" });
  }, [commit]);

  const appendTrace = useCallback(
    (entry: Omit<ToolTraceEntry, "id" | "timestamp">) => {
      const current = stateRef.current;
      const traceEntry: ToolTraceEntry = {
        ...entry,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString()
      };
      commit({ ...current, trace: [...current.trace, traceEntry] });
    },
    [commit]
  );

  const setRegisteredTools = useCallback(
    (names: string[]) => {
      const current = stateRef.current;
      commit({ ...current, registeredTools: names });
    },
    [commit]
  );

  const getState = useCallback(() => stateRef.current, []);

  // Memoized so consumers (like the WebMCP registration effect) can safely
  // depend on `actions` as a whole without re-running on every render — every
  // member function above is already referentially stable via useCallback.
  const actions = useMemo<PlanActions>(
    () => ({
      updateConstraints,
      resetPlan,
      proposeAllocation,
      reviseAllocation,
      approveProposal,
      rejectProposal,
      lockAllocation,
      appendTrace,
      setRegisteredTools
    }),
    [
      updateConstraints,
      resetPlan,
      proposeAllocation,
      reviseAllocation,
      approveProposal,
      rejectProposal,
      lockAllocation,
      appendTrace,
      setRegisteredTools
    ]
  );

  return { state, getState, actions };
}

export function selectTripContext(state: PlanState) {
  return {
    travelers: state.travelers,
    pooledBudget: state.travelers.reduce((sum, t) => sum + t.contribution, 0),
    items: state.items,
    constraints: state.constraints,
    status: state.status
  };
}

export function selectAllocationStatus(state: PlanState) {
  return {
    status: state.status,
    proposal: state.proposal,
    validation: state.validation
  };
}
