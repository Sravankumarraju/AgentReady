import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SplitTripWorkspace from "./SplitTripWorkspace";

describe("SplitTripWorkspace", () => {
  it("shows the three demo travelers and the pooled budget", () => {
    render(<SplitTripWorkspace />);
    expect(screen.getByText("Maya")).toBeInTheDocument();
    expect(screen.getByText("Alex")).toBeInTheDocument();
    expect(screen.getByText("Sam")).toBeInTheDocument();
    expect(screen.getByText("Pooled budget:")).toBeInTheDocument();
    expect(screen.getByText("$1700")).toBeInTheDocument();
  });

  it("explains how to enable WebMCP when the API is unavailable", () => {
    render(<SplitTripWorkspace />);
    expect(
      screen.getByText("Enable WebMCP testing to let an agent plan this trip")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/chrome:\/\/flags\/#enable-webmcp-testing/)
    ).toBeInTheDocument();
  });

  it("shows the catalog grouped by category with prices and tags", () => {
    render(<SplitTripWorkspace />);
    expect(screen.getByText("Lodging")).toBeInTheDocument();
    expect(screen.getByText("Riverside Cabin")).toBeInTheDocument();
    expect(screen.getByText("$450")).toBeInTheDocument();
    expect(screen.getAllByText("intense").length).toBeGreaterThan(0);
  });

  it("shows no proposal yet before an agent proposes one", () => {
    render(<SplitTripWorkspace />);
    expect(screen.getByText("No proposal yet")).toBeInTheDocument();
    expect(screen.queryByText("Approve")).not.toBeInTheDocument();
  });

  it("updates the spendable amount when the buffer changes", () => {
    render(<SplitTripWorkspace />);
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
    render(<SplitTripWorkspace />);

    fireEvent.change(screen.getByLabelText("Protected buffer ($)"), {
      target: { value: "-500" }
    });

    expect(
      screen.getByText("$1700 available to spend after the $0 protected buffer.")
    ).toBeInTheDocument();
  });
});
