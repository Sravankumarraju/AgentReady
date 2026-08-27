import { Surface, Text } from "@cloudflare/kumo";
import { UsersIcon } from "@phosphor-icons/react";
import type { Traveler } from "../types";

export function TripContextPanel({
  travelers,
  pooledBudget
}: {
  travelers: Traveler[];
  pooledBudget: number;
}) {
  return (
    <Surface className="rounded-xl p-4 ring ring-kumo-line">
      <div className="flex items-center gap-2">
        <UsersIcon size={18} weight="bold" className="text-kumo-accent" />
        <Text variant="heading" as="h2">
          Travelers
        </Text>
      </div>

      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {travelers.map((traveler) => (
          <li
            key={traveler.id}
            className="rounded-lg border border-kumo-line bg-kumo-elevated px-3 py-2"
          >
            <Text size="sm" bold>
              {traveler.name}
            </Text>
            <span className="block">
              <Text size="xs" variant="secondary">
                Contributes ${traveler.contribution}
              </Text>
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-sm text-kumo-default">
        Pooled budget: <span className="font-semibold">${pooledBudget}</span>
      </p>
    </Surface>
  );
}
