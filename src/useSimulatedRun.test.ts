import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PlanActions } from "./usePlanStore";
import { useSimulatedRun } from "./useSimulatedRun";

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

  it("drives propose, approve, and lock in order through the same store actions", async () => {
    const calls: string[] = [];
    const actions = fakeActions(calls);
    const { result } = renderHook(() => useSimulatedRun(actions));

    let runPromise!: Promise<void>;
    act(() => {
      runPromise = result.current.run(["lodge-cabin"], "Test rationale.");
    });

    await act(async () => {
      await vi.runAllTimersAsync();
      await runPromise;
    });

    expect(calls).toEqual(["propose", "approve", "lock"]);
    expect(result.current.step).toBe("done");
    expect(result.current.isRunning).toBe(false);
    expect(actions.proposeAllocation).toHaveBeenCalledWith(["lodge-cabin"], "Test rationale.");
  });

  it("ignores a second run() call while one is already in progress", async () => {
    const calls: string[] = [];
    const actions = fakeActions(calls);
    const { result } = renderHook(() => useSimulatedRun(actions));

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
    const { result } = renderHook(() => useSimulatedRun(actions));

    act(() => {
      result.current.reset();
    });

    expect(result.current.step).toBe("idle");
    expect(result.current.caption).toBe("");
  });
});
