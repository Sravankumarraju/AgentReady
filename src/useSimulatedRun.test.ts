import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PlanActions } from "./usePlanStore";
import { useSimulatedRun } from "./useSimulatedRun";
import type { PlanStatus } from "./types";

function fakeActions(calls: string[]): PlanActions {
  return {
    updateConstraints: vi.fn(),
    proposeAllocation: vi.fn(() => {
      calls.push("propose");
      return {} as ReturnType<PlanActions["proposeAllocation"]>;
    }),
    reviseAllocation: vi.fn(),
    approveProposal: vi.fn(() => {
      calls.push("approve");
    }),
    rejectProposal: vi.fn(),
    lockAllocation: vi.fn(() => {
      calls.push("lock");
    }),
    resetPlan: vi.fn(),
    appendTrace: vi.fn(),
    setRegisteredTools: vi.fn()
  };
}

describe("useSimulatedRun", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("pauses after proposing and locks only after the real status becomes approved", async () => {
    const calls: string[] = [];
    const actions = fakeActions(calls);
    const { result, rerender } = renderHook(
      ({ status }) => useSimulatedRun(actions, status),
      { initialProps: { status: "setup" as PlanStatus } }
    );

    let runPromise!: Promise<void>;
    act(() => {
      runPromise = result.current.run(["lodge-cabin"], "Test rationale.");
    });

    await act(async () => {
      await vi.runAllTimersAsync();
      await runPromise;
    });

    expect(calls).toEqual(["propose"]);
    expect(actions.approveProposal).not.toHaveBeenCalled();
    expect(result.current.step).toBe("awaiting-approval");
    expect(result.current.isRunning).toBe(true);

    rerender({ status: "approved" as const });
    await act(async () => {
      await vi.runAllTimersAsync();
    });

    expect(calls).toEqual(["propose", "lock"]);
    expect(result.current.step).toBe("done");
    expect(result.current.isRunning).toBe(false);
    expect(actions.proposeAllocation).toHaveBeenCalledWith(["lodge-cabin"], "Test rationale.");
  });

  it("ignores a second run() call while one is already in progress", async () => {
    const calls: string[] = [];
    const actions = fakeActions(calls);
    const { result } = renderHook(() => useSimulatedRun(actions, "setup"));

    let firstRun!: Promise<void>;
    act(() => {
      firstRun = result.current.run(["a"], "first");
      void result.current.run(["b"], "second");
    });

    await act(async () => {
      await vi.runAllTimersAsync();
      await firstRun;
    });

    expect(actions.proposeAllocation).toHaveBeenCalledTimes(1);
    expect(actions.proposeAllocation).toHaveBeenCalledWith(["a"], "first");
  });

  it("resets back to the idle step", () => {
    const actions = fakeActions([]);
    const { result } = renderHook(() => useSimulatedRun(actions, "setup"));

    act(() => {
      result.current.reset();
    });

    expect(result.current.step).toBe("idle");
    expect(result.current.caption).toBe("");
  });

  it("cancels without locking even when the proposal is rejected before the waiting caption appears", async () => {
    const actions = fakeActions([]);
    const { result, rerender } = renderHook(
      ({ status }) => useSimulatedRun(actions, status),
      { initialProps: { status: "setup" as PlanStatus } }
    );

    let runPromise!: Promise<void>;
    act(() => {
      runPromise = result.current.run(["lodge-cabin"], "Test rationale.");
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1700);
    });
    rerender({ status: "review" as const });
    rerender({ status: "setup" as const });
    await act(async () => {
      await vi.runAllTimersAsync();
      await runPromise;
    });

    expect(result.current.step).toBe("idle");
    expect(result.current.isRunning).toBe(false);
    expect(actions.lockAllocation).not.toHaveBeenCalled();
  });
});
