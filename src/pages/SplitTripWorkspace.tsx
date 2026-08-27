import { Badge, Button, PoweredByCloudflare, Surface, Text } from "@cloudflare/kumo";
import {
  AirplaneTiltIcon,
  InfoIcon,
  MoonIcon,
  SunIcon,
  WarningCircleIcon
} from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { AllocationSummary } from "../components/AllocationSummary";
import { ConstraintsEditor } from "../components/ConstraintsEditor";
import { EvaluationPanel } from "../components/EvaluationPanel";
import { ItemCatalog } from "../components/ItemCatalog";
import { ProposalPanel } from "../components/ProposalPanel";
import { ToolInspector } from "../components/ToolInspector";
import { ToolTracePanel } from "../components/ToolTracePanel";
import { TripContextPanel } from "../components/TripContextPanel";
import { EVAL_SCENARIOS } from "../eval/scenarios";
import { CATALOG_ORDERINGS } from "../eval/strategies";
import { runAllTrials } from "../eval/runEvaluation";
import { canApproveProposal, usePlanStore } from "../usePlanStore";
import { useWebMCPTools, type WebMCPToolsState } from "../useWebMCPTools";

function webMCPStatusView(state: WebMCPToolsState) {
  if (state.error) {
    return { label: "WebMCP registration failed", detail: state.error.message, dot: "bg-red-500" };
  }
  if (state.registered) {
    return { label: "WebMCP tools ready", detail: "document.modelContext", dot: "bg-green-500" };
  }
  if (state.supported) {
    return { label: "Registering WebMCP tools…", detail: "document.modelContext", dot: "bg-yellow-500" };
  }
  return {
    label: "WebMCP testing is not enabled",
    detail: "chrome://flags/#enable-webmcp-testing",
    dot: "bg-kumo-inactive"
  };
}

function ModeToggle() {
  const [mode, setMode] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
    document.documentElement.style.colorScheme = mode;
    localStorage.setItem("theme", mode);
  }, [mode]);

  return (
    <Button
      variant="ghost"
      shape="square"
      aria-label="Toggle theme"
      onClick={() => setMode((value) => (value === "light" ? "dark" : "light"))}
      icon={mode === "light" ? <MoonIcon size={16} /> : <SunIcon size={16} />}
    />
  );
}

export default function SplitTripWorkspace() {
  const { state, getState, actions } = usePlanStore();
  const webMCP = useWebMCPTools(state.status, getState, actions);
  const [error, setError] = useState<string | null>(null);

  const pooledBudget = state.travelers.reduce((sum, t) => sum + t.contribution, 0);

  // Fully deterministic — same scripted scenarios/strategies every time,
  // scored by the app's own real validateAllocation(). Recomputing on mount
  // is equivalent to reading a recorded result, since there is nothing
  // non-deterministic to vary between runs. Day 5 swaps this call (and only
  // this call) for a loader over real recorded ChatGPT/Chrome trial data —
  // EvaluationPanel itself only ever consumes the outcomes array.
  const evalOutcomes = useMemo(() => runAllTrials(), []);
  const evalMethodologyNote = `${EVAL_SCENARIOS.length} constraint scenarios × ${CATALOG_ORDERINGS.length} catalog orderings (${EVAL_SCENARIOS.length * CATALOG_ORDERINGS.length} trials per schema)`;
  const webMCPStatus = webMCPStatusView(webMCP);

  function guarded(action: () => void) {
    try {
      action();
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-kumo-elevated">
      <header className="border-b border-kumo-line bg-kumo-base px-5 py-4">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <AirplaneTiltIcon size={22} weight="bold" className="text-kumo-accent" />
            <h1 className="text-lg font-semibold text-kumo-default">SplitTrip</h1>
            <Badge variant="secondary">{state.status}</Badge>
          </div>
          <output
            className="ml-auto flex items-center gap-2"
            title={webMCPStatus.detail}
            aria-live="polite"
          >
            <span className={`size-2 rounded-full ${webMCPStatus.dot}`} />
            <span className="text-xs text-kumo-subtle">{webMCPStatus.label}</span>
          </output>
          <ModeToggle />
        </div>
      </header>

      <main className="flex-1 px-5 py-6">
        <div className="mx-auto max-w-4xl space-y-5">
          {/* Shown only for genuinely stable states (never supported, or a
              registration failure) — never for the brief in-between while
              re-registering on a status change, which the header pill above
              already reflects without a full-width banner flickering on
              every Propose/Approve/Lock/Reject. */}
          {(!webMCP.supported || webMCP.error) && (
            <Surface
              className={`rounded-xl p-4 ring ${webMCP.error ? "ring-red-500/30" : "ring-kumo-line"}`}
            >
              <div className="flex gap-3">
                {webMCP.error ? (
                  <WarningCircleIcon
                    size={20}
                    weight="bold"
                    className="mt-0.5 shrink-0 text-kumo-danger"
                  />
                ) : (
                  <InfoIcon
                    size={20}
                    weight="bold"
                    className="mt-0.5 shrink-0 text-kumo-accent"
                  />
                )}
                <div>
                  <Text size="sm" bold>
                    {webMCP.error
                      ? "WebMCP tool registration failed"
                      : "Enable WebMCP testing to let an agent plan this trip"}
                  </Text>
                  <p className="mt-1 text-xs text-kumo-subtle">
                    {webMCP.error ? (
                      webMCP.error.message
                    ) : (
                      <>
                        Enable{" "}
                        <code className="rounded bg-kumo-elevated px-1 py-0.5 font-mono text-kumo-default">
                          chrome://flags/#enable-webmcp-testing
                        </code>
                        , relaunch Chrome, then reload this page. The workspace
                        below stays fully usable either way.
                      </>
                    )}
                  </p>
                </div>
              </div>
            </Surface>
          )}

          {error && (
            <Surface className="rounded-xl p-4 ring ring-red-500/30" role="alert">
              <Text size="sm" variant="error">
                {error}
              </Text>
            </Surface>
          )}

          <TripContextPanel travelers={state.travelers} pooledBudget={pooledBudget} />

          <ConstraintsEditor
            items={state.items}
            constraints={state.constraints}
            disabled={state.status === "locked"}
            onChange={(patch) => guarded(() => actions.updateConstraints(patch))}
          />

          <AllocationSummary
            pooledBudget={pooledBudget}
            buffer={state.constraints.buffer}
            validation={state.validation}
            status={state.status}
            proposalCount={state.proposalCount}
          />

          <ProposalPanel
            proposal={state.proposal}
            items={state.items}
            status={state.status}
            canApprove={canApproveProposal(state)}
            onApprove={() => guarded(actions.approveProposal)}
            onReject={() => guarded(actions.rejectProposal)}
          />

          <ItemCatalog items={state.items} />

          <ToolInspector
            webMCPSupported={webMCP.supported}
            status={state.status}
            registeredTools={state.registeredTools}
          />

          <ToolTracePanel trace={state.trace} />

          <EvaluationPanel outcomes={evalOutcomes} methodologyNote={evalMethodologyNote} />
        </div>
      </main>

      <footer className="border-t border-kumo-line bg-kumo-base py-3">
        <div className="flex justify-center">
          <PoweredByCloudflare href="https://developers.cloudflare.com/workers/" />
        </div>
      </footer>
    </div>
  );
}
