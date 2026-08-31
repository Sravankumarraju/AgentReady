import { Toasty } from "@cloudflare/kumo";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SplitTripWorkspace from "./SplitTripWorkspace";

describe("SplitTripWorkspace", () => {
  it("shows the three demo travelers and the pooled budget", () => {
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    expect(screen.getByText("Maya")).toBeInTheDocument();
    expect(screen.getByText("Alex")).toBeInTheDocument();
    expect(screen.getByText("Sam")).toBeInTheDocument();
    expect(screen.getAllByText(/pooled budget/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText("$1,700").length).toBeGreaterThan(0);
    expect(screen.getByText(/Hot Springs Spa Day · Farm-to-Table Tasting Menu/)).toBeInTheDocument();
    expect(screen.getByText(/Guided Sunrise Hike · Local History Museum/)).toBeInTheDocument();
    expect(screen.getByText(/Mountain Bike Rentals · Trailhead Picnic Basket/)).toBeInTheDocument();
  });

  it("explains how to enable WebMCP when the API is unavailable", () => {
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    expect(
      screen.getByText("Enable WebMCP testing to let an agent plan this trip")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/chrome:\/\/flags\/#enable-webmcp-testing/)
    ).toBeInTheDocument();
  });

  it("shows the catalog grouped by category with prices and tags", () => {
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    expect(screen.getByRole("button", { name: "Lodging" })).toBeInTheDocument();
    expect(screen.getAllByText("Riverside Cabin").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$450").length).toBeGreaterThan(0);
    expect(screen.getAllByText("intense").length).toBeGreaterThan(0);
    expect(screen.getByText(/Day 2 · 7:00 AM · 3h · trailhead · capacity 8/)).toBeInTheDocument();
  });

  it("shows no proposal yet before an agent proposes one", () => {
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    expect(screen.getByText("No proposal yet")).toBeInTheDocument();
    expect(screen.queryByText("Approve")).not.toBeInTheDocument();
  });

  it("updates the spendable amount when the buffer changes", () => {
    render(<Toasty><SplitTripWorkspace /></Toasty>);
    expect(
      screen.getByText("$1600 available to spend after the $100 protected buffer.")
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Protected buffer ($)"), {
      target: { value: "200" }
    });

    expect(
      screen.getByText("$1500 available to spend after the $200 protected buffer.")
    ).toBeInTheDocument();
  });

  it("clamps a negative buffer entry to zero instead of inflating the spendable amount", () => {
    render(<Toasty><SplitTripWorkspace /></Toasty>);

    fireEvent.change(screen.getByLabelText("Protected buffer ($)"), {
      target: { value: "-500" }
    });

    expect(
      screen.getByText("$1700 available to spend after the $0 protected buffer.")
    ).toBeInTheDocument();
  });

  it("loads a scenario preset and updates the authoritative constraints", () => {
    render(<Toasty><SplitTripWorkspace /></Toasty>);

    fireEvent.click(screen.getByRole("button", { name: "Budget first" }));

    expect(screen.getByLabelText("Protected buffer ($)")).toHaveValue(400);
    expect(
      screen.getAllByRole("checkbox", { name: "Downtown Hostel Dorm ($150)" })[0]
    ).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText(/lowest-cost fair trip/i)).toBeInTheDocument();
  });

  it("filters the candidate catalog and renders an actionable empty state", () => {
    render(<Toasty><SplitTripWorkspace /></Toasty>);

    fireEvent.change(screen.getByLabelText("Search candidates"), {
      target: { value: "no-such-trip-item" }
    });

    expect(screen.getByText("No matching candidates")).toBeInTheDocument();
    expect(screen.getByText("Try a different name, tag, or category.")).toBeInTheDocument();
  });

  it("keeps technical challenge evidence secondary to the planning canvas", () => {
    const { container } = render(<Toasty><SplitTripWorkspace /></Toasty>);

    expect(screen.getByText("One weekend. Three travelers. Zero group-chat chaos.")).toBeInTheDocument();
    expect(screen.getByText("WebMCP tools, trace, and evaluation")).toBeInTheDocument();
    expect(container.querySelector(".splittrip-evidence")).not.toHaveAttribute("open");
  });

  it("opens the help guide explaining the human/agent flow and closes it again", () => {
    render(<Toasty><SplitTripWorkspace /></Toasty>);

    expect(screen.queryByText("How SplitTrip works")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "How SplitTrip works" }));

    expect(screen.getByText("How SplitTrip works")).toBeInTheDocument();
    // Every stage names both actors, not just one.
    expect(screen.getAllByText("Human").length).toBe(4);
    expect(screen.getAllByText("Agent").length).toBe(4);
    // The core safety claim and the five real tool names are present.
    expect(screen.getAllByText("lock_allocation").length).toBeGreaterThan(0);
    expect(screen.getAllByText("propose_allocation").length).toBeGreaterThan(0);
    expect(screen.getAllByText("revise_allocation").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("How SplitTrip works")).not.toBeInTheDocument();
  });

  describe("simulated demo run", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("pauses for a real approval click before the simulated agent locks", async () => {
      render(<Toasty><SplitTripWorkspace /></Toasty>);

      expect(screen.getByText("No agent handy?")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: /watch a simulated run/i }));

      // The button becomes an in-progress caption immediately, honestly
      // labeled as a simulation, not a live agent.
      expect(screen.getByText("SIMULATED — NO LIVE AGENT")).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /watch a simulated run/i })
      ).not.toBeInTheDocument();

      await act(async () => {
        await vi.runAllTimersAsync();
      });

      expect(
        screen.getByText("Waiting for your group: record all three approvals or reject the plan.")
      ).toBeInTheDocument();
      expect(screen.getByText("Awaiting group review")).toBeInTheDocument();
      expect(screen.queryByText("Everyone agreed. It's official.")).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Record Maya's approval" }));
      fireEvent.click(screen.getByRole("button", { name: "Record Alex's approval" }));
      expect(screen.getByText("2 / 3 approved")).toBeInTheDocument();
      expect(screen.queryByText("Everyone agreed. It's official.")).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Record Sam's approval" }));
      await act(async () => {
        await vi.runAllTimersAsync();
      });

      expect(screen.getByText("Everyone agreed. It's official.")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Copy review link" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Export JSON" })).toBeInTheDocument();
      expect(screen.getByText(/Demo sharing only/)).toBeInTheDocument();
      expect(screen.queryByText("SIMULATED — NO LIVE AGENT")).not.toBeInTheDocument();
      // The button reappears once the plan is locked... except propose_allocation
      // requires status "setup", so it should now be disabled instead.
      expect(
        screen.getByRole("button", { name: /watch a simulated run/i })
      ).toBeDisabled();
    });
  });
});
