import { Badge, Button, PoweredByCloudflare, Surface, Text } from "@cloudflare/kumo";
import {
  AirplaneTiltIcon,
  InfoIcon,
  MoonIcon,
  SunIcon
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { AllocationSummary } from "../components/AllocationSummary";
import { ConstraintsEditor } from "../components/ConstraintsEditor";
import { ItemCatalog } from "../components/ItemCatalog";
import { ProposalPanel } from "../components/ProposalPanel";
import { TripContextPanel } from "../components/TripContextPanel";
import { canApproveProposal, usePlanStore } from "../usePlanStore";

function useWebMCPSupport(): boolean {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof document !== "undefined" && Boolean(document.modelContext));
  }, []);

  return supported;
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
  const { state, actions } = usePlanStore();
  const webMCPSupported = useWebMCPSupport();
  const [error, setError] = useState<string | null>(null);

  const pooledBudget = state.travelers.reduce((sum, t) => sum + t.contribution, 0);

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
          <ModeToggle />
        </div>
      </header>

      <main className="flex-1 px-5 py-6">
        <div className="mx-auto max-w-4xl space-y-5">
          {!webMCPSupported && (
            <Surface className="rounded-xl p-4 ring ring-kumo-line">
              <div className="flex gap-3">
                <InfoIcon
                  size={20}
                  weight="bold"
                  className="mt-0.5 shrink-0 text-kumo-accent"
                />
                <div>
                  <Text size="sm" bold>
                    Enable WebMCP testing to let an agent plan this trip
                  </Text>
                  <p className="mt-1 text-xs text-kumo-subtle">
                    Enable{" "}
                    <code className="rounded bg-kumo-elevated px-1 py-0.5 font-mono text-kumo-default">
                      chrome://flags/#enable-webmcp-testing
                    </code>
                    , relaunch Chrome, then reload this page. The workspace below
                    stays fully usable either way.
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
