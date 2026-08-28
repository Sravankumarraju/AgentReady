import { Banner, Meter, Surface, Text } from "@cloudflare/kumo";
import { CheckCircleIcon, InfoIcon, WarningCircleIcon } from "@phosphor-icons/react";
import type { PlanStatus, ValidationResult } from "../types";

export function AllocationSummary({
  pooledBudget,
  buffer,
  validation,
  status,
  proposalCount
}: {
  pooledBudget: number;
  buffer: number;
  validation: ValidationResult | null;
  status: PlanStatus;
  proposalCount: number;
}) {
  const spendable = pooledBudget - buffer;

  return (
    <Surface className="splittrip-card space-y-4 rounded-3xl p-5">
      <div>
        <div className="splittrip-eyebrow text-[10px] font-bold">PLAN HEALTH</div>
        <Text variant="heading" as="h2">Budget and fairness</Text>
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
            label="Preference coverage"
            value={Math.round(validation.fairness.coverage * 100)}
            customValue={`${validation.fairness.preferencesIncluded} / ${validation.fairness.preferencesTotal} preferences`}
          />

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
                  : "This allocation satisfies every hard constraint."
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
