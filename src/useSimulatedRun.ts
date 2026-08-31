import { useCallback, useEffect, useRef, useState } from "react";
import type { PlanActions } from "./usePlanStore";
import type { PlanStatus } from "./types";

export type SimulationStep =
  | "idle"
  | "reading-context"
  | "proposing"
  | "awaiting-approval"
  | "locking"
  | "done";

export const SIMULATION_CAPTIONS: Record<SimulationStep, string> = {
  idle: "",
  "reading-context": "Simulated agent calls get_trip_context…",
  proposing: "Simulated agent calls propose_allocation…",
  "awaiting-approval": "Waiting for your group: record all three approvals or reject the plan.",
  locking: "Simulated agent calls lock_allocation…",
  done: "Done. The agent proposed and locked; your group supplied unanimous approval in between."
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Drives the real store actions through a scripted, honestly-labeled
// sequence — never a separate mock of the app's behavior. The script pauses
// after proposing and cannot continue until the real UI changes the plan to
// approved. It never invokes the human-only approveProposal action.
export function useSimulatedRun(actions: PlanActions, status: PlanStatus) {
  const [step, setStep] = useState<SimulationStep>("idle");
  const [isRunning, setIsRunning] = useState(false);
  const runningRef = useRef(false);
  const sawReviewRef = useRef(status === "review");

  const run = useCallback(
    async (itemIds: string[], rationale: string) => {
      if (runningRef.current) return;
      runningRef.current = true;
      sawReviewRef.current = false;
      setIsRunning(true);
      try {
        setStep("reading-context");
        await delay(900);

        setStep("proposing");
        await delay(700);
        actions.proposeAllocation(itemIds, rationale);
        await delay(1300);

        setStep("awaiting-approval");
      } catch (caught) {
        runningRef.current = false;
        setIsRunning(false);
        setStep("idle");
        throw caught;
      }
    },
    [actions]
  );

  useEffect(() => {
    if (status === "review") sawReviewRef.current = true;
    if (step !== "awaiting-approval") return;

    if (status === "setup" && sawReviewRef.current) {
      runningRef.current = false;
      setIsRunning(false);
      setStep("idle");
      return;
    }

    if (status !== "approved") return;

    setStep("locking");
    void (async () => {
      try {
        // Keep the approved state visible long enough for humans (and the
        // challenge video) to observe lock_allocation registering before the
        // simulated agent calls it.
        await delay(2500);
        actions.lockAllocation();
        await delay(700);
        setStep("done");
      } finally {
        runningRef.current = false;
        setIsRunning(false);
      }
    })();
  }, [actions, status, step]);

  const reset = useCallback(() => {
    runningRef.current = false;
    sawReviewRef.current = false;
    setIsRunning(false);
    setStep("idle");
  }, []);

  return { step, caption: SIMULATION_CAPTIONS[step], isRunning, run, reset };
}
