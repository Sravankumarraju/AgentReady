import { Badge, Button, Surface, Text } from "@cloudflare/kumo";
import { CheckIcon, LockIcon, XIcon } from "@phosphor-icons/react";
import type { Item, PlanStatus, Proposal } from "../types";

const STATUS_LABEL: Record<PlanStatus, string> = {
  setup: "No proposal",
  review: "Awaiting human review",
  approved: "Approved — waiting to lock",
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
  status,
  canApprove,
  onApprove,
  onReject
}: {
  proposal: Proposal | null;
  items: Item[];
  status: PlanStatus;
  canApprove: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  if (!proposal) {
    return null;
  }

  const proposedItems = proposal.itemIds
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is Item => Boolean(item));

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
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="primary"
            disabled={!canApprove}
            onClick={onApprove}
            icon={<CheckIcon size={16} weight="bold" />}
          >
            Approve
          </Button>
          <Button
            type="button"
            variant="secondary-destructive"
            onClick={onReject}
            icon={<XIcon size={16} weight="bold" />}
          >
            Reject
          </Button>
        </div>
      )}
    </Surface>
  );
}
