import { Toasty } from "@cloudflare/kumo";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SplitTripWorkspace from "./pages/SplitTripWorkspace";

type RegisteredTool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean; untrustedContentHint?: boolean };
  execute: (args: unknown) => Promise<unknown>;
};

function installModelContext() {
  const tools = new Map<string, RegisteredTool>();
  const modelContext = {
    async registerTool(
      tool: RegisteredTool,
      options: { signal?: AbortSignal } = {}
    ) {
      tools.set(tool.name, tool);
      options.signal?.addEventListener("abort", () => {
        if (tools.get(tool.name) === tool) tools.delete(tool.name);
      });
    }
  };

  Object.defineProperty(document, "modelContext", {
    configurable: true,
    value: modelContext
  });

  return tools;
}

const VALID_ITEM_IDS = ["lodge-cabin", "act-spa", "act-museum", "trans-bikes"];

function recordAllApprovals() {
  fireEvent.click(screen.getByRole("button", { name: "Record Maya's approval" }));
  fireEvent.click(screen.getByRole("button", { name: "Record Alex's approval" }));
  fireEvent.click(screen.getByRole("button", { name: "Record Sam's approval" }));
}

describe("WebMCP tool registration (AC-3, AC-9)", () => {
  it("registers only get_trip_context, get_allocation_status, and propose_allocation when no proposal exists", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);

    await waitFor(() =>
      expect(screen.getByText("WebMCP tools ready")).toBeInTheDocument()
    );
    expect([...tools.keys()].sort()).toEqual([
      "get_allocation_status",
      "get_trip_context",
      "propose_allocation"
    ]);
  });

  it("lets an in-flight call complete even though it triggers its own tool's unregistration", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    // Capture the reference before calling it. Calling propose_allocation
    // changes status setup -> review, which is exactly the state change that
    // invalidates propose_allocation's own registration (AC-9) — this call
    // is "in flight" relative to that abort happening underneath it.
    const proposeTool = tools.get("propose_allocation")!;
    const result = (await proposeTool.execute({
      itemIds: VALID_ITEM_IDS,
      rationale: "In-flight completion check."
    })) as { validation: { valid: boolean } };

    // The call completed successfully despite its own tool being
    // unregistered as a side effect of the very state change it caused —
    // aborting a registration never touches an already-dispatched execute().
    // React flushes the abort/re-register effect on its own schedule, not
    // synchronously within this await, so the old tool can still technically
    // be called for a brief window after — another way "in flight" work is
    // never broken by a concurrent state change.
    expect(result.validation.valid).toBe(true);
    await waitFor(() =>
      expect([...tools.keys()].sort()).toEqual([
        "get_allocation_status",
        "get_trip_context",
        "revise_allocation"
      ])
    );
  });

  it("unregisters every tool when the app unmounts", async () => {
    const tools = installModelContext();
    const view = render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));
    view.unmount();
    expect(tools.size).toBe(0);
  });

  it("surfaces a registration failure", async () => {
    Object.defineProperty(document, "modelContext", {
      configurable: true,
      value: {
        registerTool() {
          return Promise.reject(new Error("Tools are blocked on this page."));
        }
      }
    });
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() =>
      expect(screen.getByText("WebMCP tool registration failed")).toBeInTheDocument()
    );
    expect(screen.getByText("Tools are blocked on this page.")).toBeInTheDocument();
  });
});

describe("get_trip_context and get_allocation_status", () => {
  it("return the current typed state, matching visible constraint edits (AC-2)", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    const context = (await tools.get("get_trip_context")!.execute({})) as {
      pooledBudget: number;
      constraints: { buffer: number };
      travelers: Array<{ id: string; preferredItemIds: string[] }>;
      items: Array<{ id: string; itinerary?: { day: number; capacity: number } }>;
      planningRules: {
        lodging: { minimum: number; maximum: number };
        fairness: { description: string };
        approval: { requiredTravelerIds: string[]; threshold: string };
        itinerary: { description: string };
      };
    };
    expect(context.pooledBudget).toBe(1700);
    expect(context.constraints.buffer).toBe(100);
    expect(context.planningRules.lodging).toMatchObject({ minimum: 1, maximum: 1 });
    expect(context.travelers.find((traveler) => traveler.id === "maya")?.preferredItemIds).toEqual([
      "act-spa",
      "food-tasting"
    ]);
    expect(context.planningRules.approval).toMatchObject({
      requiredTravelerIds: ["maya", "alex", "sam"],
      threshold: "unanimous"
    });
    expect(context.items.find((item) => item.id === "act-hike")?.itinerary).toMatchObject({
      day: 2,
      capacity: 8
    });
    expect(context.planningRules.itinerary.description).toMatch(/scheduled/i);
    expect(context.planningRules.itinerary.description).toMatch(/transport/i);
    expect(context.planningRules.itinerary.description).toMatch(/location/i);

    const status = (await tools.get("get_allocation_status")!.execute({})) as {
      status: string;
      proposal: unknown;
    };
    expect(status.status).toBe("setup");
    expect(status.proposal).toBeNull();
  });

  it("supports an explicitly disclosed under-specified baseline mode for real-agent comparison", async () => {
    window.history.replaceState(null, "", "/?agentSchema=baseline");
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    const context = (await tools.get("get_trip_context")!.execute({})) as Record<string, unknown>;
    expect(context.pooledBudget).toBe(1700);
    expect(context).not.toHaveProperty("constraints");
    expect(context).not.toHaveProperty("travelers");
    expect(context.evaluationDisclosure).toMatch(/intentionally omits constraints/i);
    expect(screen.getByText("Baseline agent-evaluation mode")).toBeInTheDocument();
  });
});

describe("propose_allocation (AC-4, AC-5)", () => {
  it("accepts a valid allocation, returns a structured result, and moves to review", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    const result = (await tools.get("propose_allocation")!.execute({
      itemIds: VALID_ITEM_IDS,
      rationale: "Keeps the cabin, skips intense activities, fits the buffer."
    })) as { validation: { valid: boolean } };

    expect(result.validation.valid).toBe(true);
    await waitFor(() =>
      expect(screen.getByText("Awaiting group review")).toBeInTheDocument()
    );
    expect(
      screen.getByText("Keeps the cabin, skips intense activities, fits the buffer.")
    ).toBeInTheDocument();
    expect(screen.getAllByText("1/2 included")).toHaveLength(3);
    expect(
      screen.getByText("Not included: Farm-to-Table Tasting Menu")
    ).toBeInTheDocument();
    expect(screen.getByText("Not included: Guided Sunrise Hike")).toBeInTheDocument();
    expect(
      screen.getByText("Not included: Trailhead Picnic Basket")
    ).toBeInTheDocument();
  });

  it("returns structured violations for an invalid allocation without approving it", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    const result = (await tools.get("propose_allocation")!.execute({
      itemIds: ["act-hike"],
      rationale: "Missing the required cabin."
    })) as { validation: { valid: boolean; violations: Array<{ code: string }> } };

    expect(result.validation.valid).toBe(false);
    expect(result.validation.violations.map((v) => v.code)).toContain(
      "missing_must_have"
    );
    await waitFor(() =>
      expect(screen.getByText("missing must have")).toBeInTheDocument()
    );
    expect(screen.getByRole("button", { name: "Record Maya's approval" })).toBeDisabled();
  });

  it("rejects an unknown item ID without corrupting existing state", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    await expect(
      tools.get("propose_allocation")!.execute({
        itemIds: ["not-a-real-item"],
        rationale: "Bogus."
      })
    ).rejects.toThrow(/does not exist/);

    const status = (await tools.get("get_allocation_status")!.execute({})) as {
      status: string;
    };
    expect(status.status).toBe("setup");
  });

  it("traces a call that fails input-schema validation, not just store-level failures", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    await expect(
      tools.get("propose_allocation")!.execute({ itemIds: [], rationale: "" })
    ).rejects.toThrow();

    await waitFor(() =>
      expect(screen.getAllByText("propose_allocation").length).toBeGreaterThan(0)
    );
    expect(screen.getByText("error")).toBeInTheDocument();
  });
});

describe("revise_allocation and the human approval gate (AC-6, AC-7, AC-8)", () => {
  it("replaces the complete allocation, keeps lock unavailable until human approval, then locks", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    await tools.get("propose_allocation")!.execute({
      itemIds: ["act-hike"],
      rationale: "First idea, missing the cabin."
    });
    await waitFor(() =>
      expect([...tools.keys()].sort()).toEqual([
        "get_allocation_status",
        "get_trip_context",
        "revise_allocation"
      ])
    );

    const revised = (await tools.get("revise_allocation")!.execute({
      itemIds: VALID_ITEM_IDS,
      rationale: "Better idea, includes the cabin."
    })) as { validation: { valid: boolean } };
    expect(revised.validation.valid).toBe(true);

    // lock_allocation must not exist yet — only the human's Approve click grants it (AC-7).
    expect(tools.has("lock_allocation")).toBe(false);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Record Maya's approval" })).not.toBeDisabled()
    );
    fireEvent.click(screen.getByRole("button", { name: "Record Maya's approval" }));
    expect(tools.has("lock_allocation")).toBe(false);
    expect(screen.getByText("1 / 3 approved")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Record Alex's approval" }));
    expect(tools.has("lock_allocation")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Record Sam's approval" }));
    // revise_allocation stays available even once approved — the plan's tool
    // table gates it on "not locked", not on "review only" (docs/splittrip-webmcp-plan.md).
    await waitFor(() =>
      expect([...tools.keys()].sort()).toEqual([
        "get_allocation_status",
        "get_trip_context",
        "lock_allocation",
        "revise_allocation"
      ])
    );
    // The reactive tool-permission change is surfaced visibly, not just
    // provable by inspecting the tools map in a test.
    await waitFor(() =>
      expect(screen.getByText("🔓 lock_allocation is now available")).toBeInTheDocument()
    );

    await tools.get("lock_allocation")!.execute({});
    await waitFor(() =>
      expect(screen.getByText("This allocation is final and cannot change.")).toBeInTheDocument()
    );
    await waitFor(() =>
      expect([...tools.keys()].sort()).toEqual(["get_allocation_status", "get_trip_context"])
    );
    await waitFor(() =>
      expect(screen.getByText("🔒 lock_allocation is no longer available")).toBeInTheDocument()
    );

    // The locked-trip payoff summary renders with the final grouped plan.
    expect(screen.getByText("Everyone agreed. It's official.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /copy trip summary/i })).toBeInTheDocument();
  });

  it("clears approval when the human rejects an approved proposal, allowing a fresh proposal", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    await tools.get("propose_allocation")!.execute({
      itemIds: VALID_ITEM_IDS,
      rationale: "Valid plan."
    });
    await waitFor(() => expect(tools.has("revise_allocation")).toBe(true));
    recordAllApprovals();
    await waitFor(() => expect(tools.has("lock_allocation")).toBe(true));

    fireEvent.click(screen.getByRole("button", { name: "Reject plan" }));

    await waitFor(() =>
      expect([...tools.keys()].sort()).toEqual([
        "get_allocation_status",
        "get_trip_context",
        "propose_allocation"
      ])
    );
    expect(screen.getByText("Revision required")).toBeInTheDocument();
    expect(
      screen.getByText(
        "The previous proposal was rejected. Ask the agent to submit a new allocation with propose_allocation."
      )
    ).toBeInTheDocument();
  });

  it("blocks a stale lock_allocation reference held from before a rejection (AC-8 edge case)", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    await tools.get("propose_allocation")!.execute({
      itemIds: VALID_ITEM_IDS,
      rationale: "Valid plan."
    });
    await waitFor(() => expect(tools.has("revise_allocation")).toBe(true));
    recordAllApprovals();
    await waitFor(() => expect(tools.has("lock_allocation")).toBe(true));

    // Capture the tool object reference *before* rejecting — this is what an
    // agent that cached a prior tool listing would still be holding.
    const staleLockTool = tools.get("lock_allocation")!;

    fireEvent.click(screen.getByRole("button", { name: "Reject plan" }));
    await waitFor(() => expect(tools.has("lock_allocation")).toBe(false));

    // Calling the stale reference directly (bypassing the fact that it's no
    // longer registered) must still fail — the store's own guard, not just
    // unregistration, is what makes locking safe.
    await expect(staleLockTool.execute({})).rejects.toThrow(/currently valid approved/);

    const status = (await tools.get("get_allocation_status")!.execute({})) as {
      status: string;
    };
    expect(status.status).toBe("setup");
  });

  it("clears approval and unregisters lock_allocation when a constraint changes after approval", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    await tools.get("propose_allocation")!.execute({
      itemIds: VALID_ITEM_IDS,
      rationale: "Valid plan."
    });
    await waitFor(() => expect(tools.has("revise_allocation")).toBe(true));
    recordAllApprovals();
    await waitFor(() => expect(tools.has("lock_allocation")).toBe(true));

    // Edit a real constraint through the UI — the only legitimate way to
    // change one — rather than clicking Reject.
    fireEvent.change(screen.getByLabelText("Protected buffer ($)"), {
      target: { value: "200" }
    });

    await waitFor(() =>
      expect([...tools.keys()].sort()).toEqual([
        "get_allocation_status",
        "get_trip_context",
        "revise_allocation"
      ])
    );
    expect(screen.getByText("Awaiting group review")).toBeInTheDocument();
  });
});

describe("tool trace and inspector", () => {
  it("records every tool call in the visible trace", async () => {
    const tools = installModelContext();
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    await waitFor(() => expect(tools.size).toBe(3));

    await tools.get("get_trip_context")!.execute({});
    await tools.get("propose_allocation")!.execute({
      itemIds: VALID_ITEM_IDS,
      rationale: "Traced proposal."
    });

    await waitFor(() =>
      expect(screen.getAllByText("get_trip_context").length).toBeGreaterThan(0)
    );
    expect(screen.getByText("propose_allocation")).toBeInTheDocument();
    expect(screen.queryByText("No tool calls yet")).not.toBeInTheDocument();
  });
});
