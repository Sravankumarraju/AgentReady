import { Badge, Button, PoweredByCloudflare, Surface, Text } from "@cloudflare/kumo";
import {
  AirplaneTiltIcon,
  CaretDownIcon,
  InfoIcon,
  MoonIcon,
  SunIcon,
  WarningCircleIcon
} from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { AllocationSummary } from "../components/AllocationSummary";
import { ConstraintsEditor } from "../components/ConstraintsEditor";
import { DemoCommandCenter } from "../components/DemoCommandCenter";
import { EvaluationPanel } from "../components/EvaluationPanel";
import { HelpGuide } from "../components/HelpGuide";
import { ItemCatalog } from "../components/ItemCatalog";
import { LockedTripSummary } from "../components/LockedTripSummary";
import { ProposalPanel } from "../components/ProposalPanel";
import { ToolInspector } from "../components/ToolInspector";
import { ToolTracePanel } from "../components/ToolTracePanel";
import { TripContextPanel } from "../components/TripContextPanel";
import { EVAL_SCENARIOS } from "../eval/scenarios";
import { CATALOG_ORDERINGS, orderItems, refinedStrategy } from "../eval/strategies";
import { TRIP_PRESETS, type TripPreset } from "../fixtures";
import { runAllTrials } from "../eval/runEvaluation";
import { canApproveProposal, usePlanStore } from "../usePlanStore";
import { useSimulatedRun } from "../useSimulatedRun";
import { useToolRegistrationToasts } from "../useToolRegistrationToasts";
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
  const agentSchemaMode = useMemo(
    () =>
      new URLSearchParams(window.location.search).get("agentSchema") === "baseline"
        ? "baseline" as const
        : "refined" as const,
    []
  );
  const webMCP = useWebMCPTools(state.status, getState, actions, agentSchemaMode);
  useToolRegistrationToasts(state.registeredTools);
  const [error, setError] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState(TRIP_PRESETS[0].id);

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

  const simulation = useSimulatedRun(actions, state.status);

  function selectPreset(preset: TripPreset) {
    guarded(() => actions.resetPlan(preset.constraints));
    setActivePresetId(preset.id);
  }

  function resetPlan() {
    const activePreset =
      TRIP_PRESETS.find((preset) => preset.id === activePresetId) ?? TRIP_PRESETS[0];
    guarded(() => actions.resetPlan(activePreset.constraints));
    simulation.reset();
  }

  // Drives the simulation with the exact same constraint-aware logic proven
  // in the Evaluation panel above (15/15 success, 0 violations) — not a
  // separate hand-picked item list that could drift from the group's
  // current constraints.
  function startSimulation() {
    const strategyResult = refinedStrategy(
      orderItems(state.items, "catalog-order"),
      state.constraints,
      state.travelers
    );
    void simulation.run(strategyResult.itemIds, strategyResult.rationale);
  }

  return (
    <div className="splittrip-shell flex min-h-screen flex-col">
      <header className="splittrip-header sticky top-0 z-40 border-b px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
          <div className="flex shrink-0 items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#5b5bd6,#ff7657)] text-white shadow-lg shadow-indigo-500/20">
              <AirplaneTiltIcon size={20} weight="fill" />
            </span>
            <div>
              <h1 className="whitespace-nowrap text-base font-semibold tracking-[-0.02em] text-kumo-default">SplitTrip</h1>
              <p className="hidden text-[10px] font-medium tracking-wide text-kumo-subtle sm:block">PLAN FAIR. TRAVEL HAPPY.</p>
            </div>
            <span className="hidden sm:inline-flex"><Badge variant="secondary">{state.status}</Badge></span>
          </div>
          <output
            className="ml-auto flex items-center gap-2"
            title={webMCPStatus.detail}
            aria-live="polite"
          >
            <span className={`size-2 rounded-full ${webMCPStatus.dot}`} />
            <span className="hidden text-xs text-kumo-subtle sm:inline">{webMCPStatus.label}</span>
          </output>
          <HelpGuide />
          <ModeToggle />
        </div>
      </header>

      <main className="flex-1 px-4 py-7 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-7xl space-y-7">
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

          {agentSchemaMode === "baseline" && (
            <Surface className="rounded-xl p-4 ring ring-amber-500/30" role="status">
              <Text size="sm" bold>Baseline agent-evaluation mode</Text>
              <p className="mt-1 text-xs text-kumo-subtle">
                The agent context intentionally hides constraints, preferences, itinerary metadata, and approval rules. Human UI and deterministic validation remain unchanged.
              </p>
            </Surface>
          )}

          <DemoCommandCenter
            presets={TRIP_PRESETS}
            activePresetId={activePresetId}
            status={state.status}
            webMCPReady={webMCP.registered}
            pooledBudget={pooledBudget}
            travelerCount={state.travelers.length}
            onSelectPreset={selectPreset}
            onReset={resetPlan}
            onSimulate={startSimulation}
            canSimulate={state.status === "setup" && !simulation.isRunning}
            isSimulating={simulation.isRunning}
            simulationCaption={simulation.caption}
            readOnly={state.snapshotSource === "shared"}
          />

          {state.status === "locked" && state.proposal && state.validation && (
            <LockedTripSummary
              proposal={state.proposal}
              items={state.items}
              validation={state.validation}
              planState={state}
            />
          )}

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
            <div className="min-w-0 space-y-6">
              <ConstraintsEditor
                items={state.items}
                constraints={state.constraints}
                disabled={state.status === "locked"}
                onChange={(patch) => guarded(() => actions.updateConstraints(patch))}
              />

              <ItemCatalog items={state.items} constraints={state.constraints} />
            </div>

            <aside className="min-w-0 space-y-5 xl:sticky xl:top-24">
              <TripContextPanel travelers={state.travelers} items={state.items} pooledBudget={pooledBudget} />

              <ProposalPanel
                proposal={state.proposal}
                items={state.items}
                travelers={state.travelers}
                approvedTravelerIds={state.approvedTravelerIds}
                status={state.status}
                canApprove={canApproveProposal(state)}
                onApprove={(travelerId) => guarded(() => actions.approveProposal(travelerId))}
                onReject={() => guarded(actions.rejectProposal)}
              />

              <AllocationSummary
                pooledBudget={pooledBudget}
                buffer={state.constraints.buffer}
                items={state.items}
                validation={state.validation}
                status={state.status}
                proposalCount={state.proposalCount}
              />
            </aside>
          </div>

          <details className="splittrip-evidence splittrip-card overflow-hidden rounded-3xl">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 sm:px-7">
              <div>
                <div className="splittrip-eyebrow text-[10px] font-bold">CHALLENGE EVIDENCE</div>
                <h2 className="mt-1 text-lg font-semibold tracking-tight text-kumo-default">
                  WebMCP tools, trace, and evaluation
                </h2>
                <p className="mt-1 text-xs text-kumo-subtle">
                  Technical proof stays one click away without interrupting the planning journey.
                </p>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-kumo-elevated text-kumo-subtle">
                <CaretDownIcon size={17} weight="bold" />
              </span>
            </summary>
            <div className="border-t border-[var(--splittrip-line)] px-5 pt-5 sm:px-7">
              <p className="max-w-3xl text-xs leading-5 text-kumo-subtle">
                <strong className="text-kumo-default">This isn&apos;t a permission check the agent could ignore —</strong>{" "}
                <code className="rounded bg-kumo-elevated px-1 py-0.5 font-mono text-kumo-default">
                  lock_allocation
                </code>{" "}
                doesn&apos;t exist as a callable tool until every traveler approval is recorded, and disappears the
                instant you reject or change a constraint. There is no server to route around: the
                inspector below shows the live, browser-native{" "}
                <code className="rounded bg-kumo-elevated px-1 py-0.5 font-mono text-kumo-default">
                  document.modelContext
                </code>{" "}
                tool registry an agent actually queries, updating in real time as the plan moves
                through setup → review → approved → locked.
              </p>
            </div>
            <div className="grid gap-5 p-5 pt-4 sm:p-7 sm:pt-4 lg:grid-cols-2">
              <ToolInspector
                webMCPSupported={webMCP.supported}
                status={state.status}
                registeredTools={state.registeredTools}
              />
              <ToolTracePanel trace={state.trace} />
              <div className="lg:col-span-2">
                <EvaluationPanel outcomes={evalOutcomes} methodologyNote={evalMethodologyNote} />
              </div>
            </div>
          </details>
        </div>
      </main>

      <footer className="border-t border-[var(--splittrip-line)] py-5">
        <div className="flex justify-center opacity-70">
          <PoweredByCloudflare href="https://developers.cloudflare.com/workers/" />
        </div>
      </footer>
    </div>
  );
}
