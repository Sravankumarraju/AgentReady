import { Badge, Meter, Surface, Table, Text } from "@cloudflare/kumo";
import { ChartBarIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { summarizeByScenario, summarizeBySchemaVersion, type TrialOutcome } from "../eval/runEvaluation";

const SCHEMA_LABEL: Record<string, string> = {
  baseline: "Baseline",
  refined: "Refined (shipped)"
};

export function EvaluationPanel({
  outcomes,
  methodologyNote
}: {
  outcomes: TrialOutcome[];
  methodologyNote: string;
}) {
  const [showByScenario, setShowByScenario] = useState(false);

  const bySchema = useMemo(() => summarizeBySchemaVersion(outcomes), [outcomes]);
  const byScenario = useMemo(() => summarizeByScenario(outcomes), [outcomes]);

  return (
    <Surface className="space-y-4 rounded-2xl p-4 ring ring-kumo-line">
      <div className="flex items-center gap-2">
        <ChartBarIcon size={18} weight="bold" className="text-kumo-accent" />
        <Text variant="heading" as="h2">
          Schema evaluation: baseline vs. refined
        </Text>
      </div>

      <p className="text-xs text-kumo-subtle">
        Supporting technical evidence, not a claim of autonomous self-improvement. Every number
        below comes from replaying {methodologyNote} against this app&apos;s real, deterministic{" "}
        <code className="rounded bg-kumo-elevated px-1 py-0.5 font-mono">validateAllocation</code>{" "}
        — no live agent ran these trials; the &quot;baseline&quot; is a scripted, constraint-blind
        strategy standing in for an under-specified tool schema, and &quot;refined&quot; is a
        scripted, constraint-aware strategy standing in for this app&apos;s actual tool schema and
        descriptions. Live-agent invocation was attempted in both Codex&apos;s in-app browser and a
        connected Chrome session, but neither client exposed a callable WebMCP capability. No
        live-agent result is claimed; the blocked attempt is recorded in the project evidence.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {bySchema.map((summary) => (
          <div
            key={summary.schemaVersion}
            className="rounded-lg border border-kumo-line p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <Text size="sm" bold>
                {SCHEMA_LABEL[summary.schemaVersion] ?? summary.schemaVersion}
              </Text>
              <Badge variant={summary.schemaVersion === "refined" ? "success" : "neutral"}>
                {summary.trialCount} trials
              </Badge>
            </div>
            <Meter
              label="Final task success"
              value={summary.tasksSucceeded}
              max={summary.trialCount}
              customValue={`${summary.tasksSucceeded} / ${summary.trialCount}`}
            />
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-kumo-subtle">
              <dt>First-pass success</dt>
              <dd className="text-right tabular-nums text-kumo-default">
                {summary.firstPassSucceeded} / {summary.trialCount}
              </dd>
              <dt>Hard-constraint violations</dt>
              <dd className="text-right tabular-nums text-kumo-default">
                {summary.hardConstraintViolations}
              </dd>
              <dt>Invalid calls</dt>
              <dd className="text-right tabular-nums text-kumo-default">{summary.invalidCalls}</dd>
              <dt>Human interventions</dt>
              <dd className="text-right tabular-nums text-kumo-default">
                {summary.humanInterventions}
              </dd>
              <dt>Total interactions</dt>
              <dd className="text-right tabular-nums text-kumo-default">
                {summary.totalInteractions}
              </dd>
            </dl>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="text-xs text-kumo-link underline"
        onClick={() => setShowByScenario((value) => !value)}
      >
        {showByScenario ? "Hide" : "Show"} per-scenario breakdown
      </button>

      {showByScenario && (
        <div className="overflow-x-auto">
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.Head>Schema</Table.Head>
                <Table.Head>Scenario</Table.Head>
                <Table.Head>Trials</Table.Head>
                <Table.Head>Success</Table.Head>
                <Table.Head>First pass</Table.Head>
                <Table.Head>Violations</Table.Head>
                <Table.Head>Invalid calls</Table.Head>
                <Table.Head>Interventions</Table.Head>
                <Table.Head>Interactions</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {byScenario.map((row) => (
                <Table.Row key={`${row.schemaVersion}-${row.scenario}`}>
                  <Table.Cell>{SCHEMA_LABEL[row.schemaVersion] ?? row.schemaVersion}</Table.Cell>
                  <Table.Cell>{row.scenario}</Table.Cell>
                  <Table.Cell>{row.trialCount}</Table.Cell>
                  <Table.Cell>
                    {row.tasksSucceeded} / {row.trialCount}
                  </Table.Cell>
                  <Table.Cell>{row.firstPassSucceeded} / {row.trialCount}</Table.Cell>
                  <Table.Cell>{row.hardConstraintViolations}</Table.Cell>
                  <Table.Cell>{row.invalidCalls}</Table.Cell>
                  <Table.Cell>{row.humanInterventions}</Table.Cell>
                  <Table.Cell>{row.totalInteractions}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
      )}
    </Surface>
  );
}
