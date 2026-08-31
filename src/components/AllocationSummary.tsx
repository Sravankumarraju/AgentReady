import { Banner, Meter, Surface, Text } from "@cloudflare/kumo";
import { CheckCircleIcon, InfoIcon, WarningCircleIcon, XCircleIcon } from "@phosphor-icons/react";
import type { Item, PlanStatus, ValidationResult } from "../types";

export function AllocationSummary({
  pooledBudget,
  buffer,
  items,
  validation,
  status,
  proposalCount
}: {
  pooledBudget: number;
  buffer: number;
  items: Item[];
  validation: ValidationResult | null;
  status: PlanStatus;
  proposalCount: number;
}) {
  const spendable = pooledBudget - buffer;

  return (
    <Surface className="splittrip-card space-y-4 rounded-3xl p-5">
      <div>
        <div className="splittrip-eyebrow text-[10px] font-bold">PLAN HEALTH</div>
        <Text variant="heading" as="h2">Budget, fairness, and feasibility</Text>
      </div>

      <Meter
        label="Spent of pooled budget"
        value={validation?.totals.itemsTotal ?? 0}
        max={pooledBudget}
        customValue={`$${validation?.totals.itemsTotal ?? 0} / $${pooledBudget}`}
      />
      <p className="-mt-2 text-xs text-kumo-subtle">
        ${spendable} available to spend after the ${buffer} protected buffer.
      </p>

      {validation && (
        <>
          <Meter
            label="Shared preference coverage"
            value={Math.round(validation.fairness.coverage * 100)}
            customValue={`${validation.fairness.preferencesIncluded} / ${validation.fairness.preferencesTotal} preferences`}
          />

          <div className="rounded-2xl border border-[var(--splittrip-line)] p-3">
            <Text size="xs" variant="secondary" bold>Traveler representation</Text>
            <ul className="mt-2 space-y-1.5">
              {validation.fairness.travelerBreakdown.map((traveler) => (
                <li key={traveler.travelerId} className="rounded-xl bg-kumo-elevated px-2.5 py-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-kumo-default">
                      {traveler.represented ? (
                        <CheckCircleIcon size={14} weight="fill" className="text-emerald-600" />
                      ) : (
                        <XCircleIcon size={14} weight="fill" className="text-kumo-danger" />
                      )}
                      {traveler.travelerName}
                    </span>
                    <span className="text-kumo-subtle">
                      {traveler.preferencesIncluded}/{traveler.preferencesTotal} included
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-4 text-kumo-subtle">
                    Included: {traveler.includedItemIds
                      .map((id) => items.find((item) => item.id === id)?.name ?? id)
                      .join(" · ") || "None"}
                  </p>
                  {traveler.missingItemIds.length > 0 && (
                    <p className="mt-0.5 text-[11px] leading-4 text-kumo-subtle">
                      Not included: {traveler.missingItemIds
                        .map((id) => items.find((item) => item.id === id)?.name ?? id)
                        .join(" · ")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {validation.violations.length > 0 ? (
            <div className="space-y-2">
              {validation.violations.map((violation) => (
                <Banner
                  key={violation.code}
                  variant="error"
                  icon={<WarningCircleIcon size={18} weight="bold" />}
                  title={violation.code.replaceAll("_", " ")}
                  description={violation.message}
                />
              ))}
            </div>
          ) : (
            <Banner
              variant="default"
              icon={<CheckCircleIcon size={18} weight="bold" />}
              title="No constraint violations"
              description={
                status === "locked"
                  ? "This allocation is locked and final."
                  : "This allocation satisfies budget, lodging, veto, fairness, schedule, capacity, transport, and location rules."
              }
            />
          )}
        </>
      )}

      {!validation &&
        (proposalCount > 0 ? (
          <Banner
            variant="alert"
            icon={<InfoIcon size={18} weight="bold" />}
            title="Revision required"
            description="The previous proposal was rejected. Ask the agent to submit a new allocation with propose_allocation."
          />
        ) : (
          <Banner
            variant="secondary"
            icon={<InfoIcon size={18} weight="bold" />}
            title="No proposal yet"
            description="An agent proposes an allocation through the WebMCP tools once they're registered."
          />
        ))}
    </Surface>
  );
}
