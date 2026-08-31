import { Surface, Text } from "@cloudflare/kumo";
import { UsersIcon } from "@phosphor-icons/react";
import type { Item, Traveler } from "../types";

export function TripContextPanel({
  travelers,
  items,
  pooledBudget
}: {
  travelers: Traveler[];
  items: Item[];
  pooledBudget: number;
}) {
  const avatarStyles = [
    "bg-violet-500/15 text-violet-600",
    "bg-sky-500/15 text-sky-600",
    "bg-amber-500/15 text-amber-700"
  ];

  return (
    <Surface className="splittrip-card overflow-hidden rounded-3xl p-0">
      <div className="border-b border-[var(--splittrip-line)] px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
            <UsersIcon size={17} weight="bold" />
          </span>
          <div>
            <Text variant="heading" as="h2">Your travel crew</Text>
            <p className="text-[11px] text-kumo-subtle">Everyone contributes, everyone gets a say.</p>
          </div>
        </div>
      </div>

      <ul className="space-y-1 px-3 py-3">
        {travelers.map((traveler, index) => (
          <li
            key={traveler.id}
            className="rounded-2xl px-3 py-3 transition-colors hover:bg-kumo-elevated"
          >
            <div className="flex items-center gap-3">
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarStyles[index % avatarStyles.length]}`}
                aria-hidden="true"
              >
                {traveler.name.slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <Text size="sm" bold>
                    {traveler.name}
                  </Text>
                  <Text size="sm">${traveler.contribution}</Text>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-kumo-elevated">
                  <span
                    className="block h-full rounded-full bg-kumo-accent"
                    style={{ width: `${(traveler.contribution / pooledBudget) * 100}%` }}
                  />
                </div>
                <Text size="xs" variant="secondary">
                  {Math.round((traveler.contribution / pooledBudget) * 100)}% of the pool
                </Text>
                <p className="mt-1 text-[11px] leading-4 text-kumo-subtle">
                  Prefers: {traveler.preferredItemIds
                    .map((id) => items.find((item) => item.id === id)?.name ?? id)
                    .join(" · ") || "No stated preferences"}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mx-4 mb-4 flex items-center justify-between rounded-2xl bg-[linear-gradient(135deg,rgba(91,91,214,.12),rgba(255,118,87,.1))] px-4 py-3 text-sm text-kumo-default">
        <div>
          <span className="block text-[10px] font-bold tracking-wider text-kumo-subtle">POOLED BUDGET</span>
          <span className="text-xs text-kumo-subtle">Ready to allocate fairly</span>
        </div>
        <span className="text-xl font-semibold tracking-tight tabular-nums">${pooledBudget.toLocaleString()}</span>
      </div>
    </Surface>
  );
}
