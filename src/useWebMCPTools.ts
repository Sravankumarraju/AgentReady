import { useEffect, useState } from "react";
import { allocationArgsSchema, parseArgs, toolInputSchemas } from "./schemas";
import {
  selectAllocationStatus,
  selectBaselineTripContext,
  selectTripContext,
  type PlanActions
} from "./usePlanStore";
import type { PlanState, PlanStatus } from "./types";

export type WebMCPToolsState = {
  supported: boolean;
  registered: boolean;
  error: Error | null;
};

function errorMessage(caught: unknown): string {
  return caught instanceof Error ? caught.message : "The tool call failed.";
}

const ALWAYS_ON_TOOL_NAMES = ["get_trip_context", "get_allocation_status"];
export type AgentSchemaMode = "baseline" | "refined";

// The single source of truth for which tool names apply to which plan
// status (AC-9). buildTools() below and the ToolInspector UI both derive
// from this instead of each re-deriving the same status checks.
export function toolNamesForStatus(status: PlanStatus): string[] {
  const names = [...ALWAYS_ON_TOOL_NAMES];
  if (status === "setup") names.push("propose_allocation");
  if (status === "review" || status === "approved") names.push("revise_allocation");
  if (status === "approved") names.push("lock_allocation");
  return names;
}

function buildTools(
  status: PlanStatus,
  getState: () => PlanState,
  actions: PlanActions,
  schemaMode: AgentSchemaMode
): WebMCPTool[] {
  const names = new Set(toolNamesForStatus(status));
  const tools: WebMCPTool[] = [];

  if (names.has("get_trip_context")) {
    tools.push({
      name: "get_trip_context",
      description:
        schemaMode === "baseline"
          ? "Return the pooled budget and basic item catalog for an intentionally under-specified evaluation baseline."
          : "Return the authoritative travelers and their preferences, contributions, pooled budget, constraints, fairness/approval/itinerary planning rules, and item catalog.",
      inputSchema: toolInputSchemas.getTripContext,
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      async execute() {
        const result =
          schemaMode === "baseline"
            ? selectBaselineTripContext(getState())
            : selectTripContext(getState());
        actions.appendTrace({ tool: "get_trip_context", args: {}, result });
        return result;
      }
    });
  }

  if (names.has("get_allocation_status")) {
    tools.push({
      name: "get_allocation_status",
      description:
        "Return the current proposal, per-traveler fairness validation, named approval progress, and lock status.",
      inputSchema: toolInputSchemas.getAllocationStatus,
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      async execute() {
        const result = selectAllocationStatus(getState());
        actions.appendTrace({ tool: "get_allocation_status", args: {}, result });
        return result;
      }
    });
  }

  if (names.has("propose_allocation")) {
    tools.push({
      name: "propose_allocation",
      description:
        schemaMode === "baseline"
          ? "Submit an initial set of catalog item IDs and a rationale. Only available when no proposal exists."
          : "Submit a complete initial set of catalog item IDs and a rationale. Include exactly one lodging and satisfy budget, fairness, schedule, capacity, transport, and location rules. Only available when no proposal exists.",
      inputSchema: toolInputSchemas.proposeAllocation,
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      async execute(args) {
        try {
          const parsed = parseArgs(allocationArgsSchema, args);
          const validation = actions.proposeAllocation(parsed.itemIds, parsed.rationale);
          const result = {
            message: validation.valid
              ? "Proposal recorded and awaiting human review."
              : "Proposal recorded, but it violates one or more hard constraints.",
            validation
          };
          actions.appendTrace({ tool: "propose_allocation", args: parsed, result });
          return result;
        } catch (caught) {
          actions.appendTrace({
            tool: "propose_allocation",
            args,
            error: errorMessage(caught)
          });
          throw caught;
        }
      }
    });
  }

  if (names.has("revise_allocation")) {
    tools.push({
      name: "revise_allocation",
      description:
        "Replace the complete proposed item set and rationale. The set must include exactly one lodging. Available whenever a proposal exists and is not locked.",
      inputSchema: toolInputSchemas.reviseAllocation,
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      async execute(args) {
        try {
          const parsed = parseArgs(allocationArgsSchema, args);
          const validation = actions.reviseAllocation(parsed.itemIds, parsed.rationale);
          const result = {
            message: validation.valid
              ? "Revised proposal recorded and awaiting human review."
              : "Revised proposal recorded, but it violates one or more hard constraints.",
            validation
          };
          actions.appendTrace({ tool: "revise_allocation", args: parsed, result });
          return result;
        } catch (caught) {
          actions.appendTrace({
            tool: "revise_allocation",
            args,
            error: errorMessage(caught)
          });
          throw caught;
        }
      }
    });
  }

  if (names.has("lock_allocation")) {
    tools.push({
      name: "lock_allocation",
      description:
        "Finalize the currently valid allocation. Only available after every required traveler approval is recorded in the human UI.",
      inputSchema: toolInputSchemas.lockAllocation,
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      async execute() {
        try {
          actions.lockAllocation();
          const result = { message: "Allocation locked.", status: "locked" as const };
          actions.appendTrace({ tool: "lock_allocation", args: {}, result });
          return result;
        } catch (caught) {
          actions.appendTrace({
            tool: "lock_allocation",
            args: {},
            error: errorMessage(caught)
          });
          throw caught;
        }
      }
    });
  }

  return tools;
}

// Reactive WebMCP tool registration: the available tool set follows plan
// status (AC-9), so this effect re-runs whenever status changes, aborting
// the previous registration before registering the new set. Tool handlers
// call the exact same store actions the human UI uses (updateConstraints is
// deliberately excluded — only a human can change constraints or approve).
export function useWebMCPTools(
  status: PlanStatus,
  getState: () => PlanState,
  actions: PlanActions,
  schemaMode: AgentSchemaMode = "refined"
): WebMCPToolsState {
  const [state, setState] = useState<WebMCPToolsState>({
    supported: false,
    registered: false,
    error: null
  });

  useEffect(() => {
    const modelContext = document.modelContext;
    if (!modelContext) {
      setState({ supported: false, registered: false, error: null });
      return;
    }

    const registeredModelContext = modelContext;
    const controller = new AbortController();
    setState({ supported: true, registered: false, error: null });

    const tools = buildTools(status, getState, actions, schemaMode);

    async function registerTools() {
      try {
        await Promise.all(
          tools.map((tool) =>
            registeredModelContext.registerTool(tool, { signal: controller.signal })
          )
        );
        if (!controller.signal.aborted) {
          actions.setRegisteredTools(tools.map((tool) => tool.name));
          setState({ supported: true, registered: true, error: null });
        }
      } catch (caught) {
        if (!controller.signal.aborted) {
          // Promise.all rejects as soon as any one tool's registration
          // rejects, even if others already succeeded. Reporting no tools
          // as registered here is a deliberate fail-closed choice for the
          // UI — it can undercount what's actually callable, but never
          // overcounts, which matters more for an inspector meant to be
          // trusted.
          actions.setRegisteredTools([]);
          setState({
            supported: true,
            registered: false,
            error: caught instanceof Error ? caught : new Error("WebMCP tool registration failed.")
          });
        }
      }
    }

    void registerTools();

    // Aborting unregisters every tool for this status; the next effect run
    // (or unmount) registers whatever set the new status calls for.
    return () => {
      controller.abort();
      actions.setRegisteredTools([]);
    };
  }, [status, getState, actions, schemaMode]);

  return state;
}
