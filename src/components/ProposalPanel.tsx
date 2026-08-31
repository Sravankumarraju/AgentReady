import { Badge, Button, Surface, Text } from "@cloudflare/kumo";
import { CheckIcon, LockIcon, XIcon } from "@phosphor-icons/react";
import type { Item, PlanStatus, Proposal, Traveler } from "../types";

const STATUS_LABEL: Record<PlanStatus, string> = {
  setup: "No proposal",
  review: "Awaiting group review",
  approved: "Group approved — waiting to lock",
  locked: "Locked"
};

const STATUS_BADGE: Record<PlanStatus, "neutral" | "warning" | "success" | "info"> = {
  setup: "neutral",
  review: "warning",
  approved: "success",
  locked: "info"
};

export function ProposalPanel({
  proposal,
  items,
  travelers,
  approvedTravelerIds,
  status,
  canApprove,
  onApprove,
  onReject
}: {
  proposal: Proposal | null;
  items: Item[];
  travelers: Traveler[];
  approvedTravelerIds: string[];
  status: PlanStatus;
  canApprove: boolean;
  onApprove: (travelerId: string) => void;
  onReject: () => void;
}) {
  if (!proposal) {
    return null;
  }

  const proposedItems = proposal.itemIds
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is Item => Boolean(item));
  const approvalCount = approvedTravelerIds.length;

  return (
    <Surface className="splittrip-card-strong space-y-4 rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Text variant="heading" as="h2">
          Your proposed escape
        </Text>
        <Badge variant={STATUS_BADGE[status]}>{STATUS_LABEL[status]}</Badge>
      </div>

      <div className="rounded-2xl bg-indigo-500/5 p-3">
        <Text size="xs" variant="secondary" bold>
          Agent rationale
        </Text>
        <p className="mt-1 text-sm leading-6 text-kumo-default">{proposal.rationale}</p>
      </div>

      <ul className="space-y-1">
        {proposedItems.map((item) => (
          <li
            key={item.id}
            className="flex items-baseline justify-between border-b border-[var(--splittrip-line)] py-2 last:border-b-0"
          >
            <Text size="sm">{item.name}</Text>
            <Text size="sm" variant="secondary">
              ${item.price}
            </Text>
          </li>
        ))}
      </ul>

      {status === "locked" ? (
        <div className="flex items-center gap-2 text-kumo-subtle">
          <LockIcon size={16} weight="bold" />
          <Text size="sm">This allocation is final and cannot change.</Text>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <Text size="sm" bold>Group consent</Text>
              <Text size="xs" variant="secondary">
                {approvalCount} / {travelers.length} approved
              </Text>
            </div>
            <p className="mt-1 text-[11px] leading-4 text-kumo-subtle">
              Demo consent record only — traveler identity is not authenticated.
            </p>
          </div>
          <ul className="space-y-2">
            {travelers.map((traveler) => {
              const approved = approvedTravelerIds.includes(traveler.id);
              return (
                <li key={traveler.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--splittrip-line)] px-3 py-2">
                  <Text size="sm">{traveler.name}</Text>
                  <Button
                    type="button"
                    size="sm"
                    variant={approved ? "secondary" : "primary"}
                    disabled={!canApprove || approved}
                    onClick={() => onApprove(traveler.id)}
                    icon={<CheckIcon size={14} weight="bold" />}
                  >
                    {approved ? "Approved" : `Record ${traveler.name}'s approval`}
                  </Button>
                </li>
              );
            })}
          </ul>
          <Button
            type="button"
            variant="secondary-destructive"
            onClick={onReject}
            icon={<XIcon size={16} weight="bold" />}
            className="w-full"
          >
            Reject plan
          </Button>
        </div>
      )}
    </Surface>
  );
}
