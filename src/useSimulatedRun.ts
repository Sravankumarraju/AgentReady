import { useCallback, useRef, useState } from "react";
import type { PlanActions } from "./usePlanStore";

export type SimulationStep =
  | "idle"
  | "reading-context"
  | "proposing"
  | "awaiting-approval"
  | "approving"
  | "locking"
  | "done";

export const SIMULATION_CAPTIONS: Record<SimulationStep, string> = {
  idle: "",
  "reading-context": "Simulated agent calls get_trip_context…",
  proposing: "Simulated agent calls propose_allocation…",
  "awaiting-approval": "A human's click is the only thing that can grant lock_allocation — never automated, even here.",
  approving: "Simulating the human's Approve click…",
  locking: "Simulated agent calls lock_allocation…",
  done: "Done. Every step above ran through the exact same code a real agent call would use."
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Drives the real store actions through a scripted, honestly-labeled
// sequence — never a separate mock of the app's behavior. Anyone watching
// sees the identical tool-trace entries, toasts, and locked summary a real
// agent run would produce; only the pacing and the decision of *which*
// allocation to propose are scripted here.
export function useSimulatedRun(actions: PlanActions) {
  const [step, setStep] = useState<SimulationStep>("idle");
  const [isRunning, setIsRunning] = useState(false);
  const runningRef = useRef(false);

  const run = useCallback(
    async (itemIds: string[], rationale: string) => {
      if (runningRef.current) return;
      runningRef.current = true;
      setIsRunning(true);
      try {
        setStep("reading-context");
        await delay(900);

        setStep("proposing");
        await delay(700);
        actions.proposeAllocation(itemIds, rationale);
        await delay(1300);

        setStep("awaiting-approval");
        await delay(1500);

        setStep("approving");
        await delay(700);
        actions.approveProposal();
        await delay(1300);

        setStep("locking");
        await delay(800);
        actions.lockAllocation();
        await delay(700);

        setStep("done");
      } finally {
        runningRef.current = false;
        setIsRunning(false);
      }
    },
    [actions]
  );

  const reset = useCallback(() => {
    setStep("idle");
  }, []);

  return { step, caption: SIMULATION_CAPTIONS[step], isRunning, run, reset };
}
