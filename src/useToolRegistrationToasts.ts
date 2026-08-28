import { useKumoToastManager } from "@cloudflare/kumo";
import { useEffect, useRef } from "react";

const TOOL_LABELS: Record<string, string> = {
  propose_allocation: "propose_allocation",
  revise_allocation: "revise_allocation",
  lock_allocation: "lock_allocation"
};

// Only the three status-gated tools are worth surfacing — get_trip_context
// and get_allocation_status are always-on and get torn down/rebuilt as an
// implementation detail on every status transition (buildTools() rebuilds
// the whole set each time), so toasting their churn would be noisy and
// misleading. This makes the actual WebMCP mechanism — a tool call an agent
// could make one second ago no longer existing the next — visible to
// someone watching the page, not just provable in a test file.
const CONDITIONAL_TOOLS = new Set(Object.keys(TOOL_LABELS));

export function useToolRegistrationToasts(registeredTools: string[]) {
  const toast = useKumoToastManager();
  const previousRef = useRef<string[] | null>(null);

  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = registeredTools;

    if (previous === null) {
      return; // skip toasting the initial baseline registration on mount
    }

    const prevSet = new Set(previous);
    const nextSet = new Set(registeredTools);

    for (const tool of registeredTools) {
      if (CONDITIONAL_TOOLS.has(tool) && !prevSet.has(tool)) {
        toast.add({
          title: `🔓 ${TOOL_LABELS[tool]} is now available`,
          description: "document.modelContext just registered this tool for your agent to call.",
          variant: "success",
          timeout: 4500
        });
      }
    }

    for (const tool of previous) {
      if (CONDITIONAL_TOOLS.has(tool) && !nextSet.has(tool)) {
        toast.add({
          title: `🔒 ${TOOL_LABELS[tool]} is no longer available`,
          description: "Its registration was aborted because the plan's state changed.",
          variant: "info",
          timeout: 4500
        });
      }
    }
  }, [registeredTools, toast]);
}
