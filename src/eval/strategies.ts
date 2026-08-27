import { isItemVetoed } from "../validation";
import type { Item, Traveler, TripConstraints } from "../types";

export type CatalogOrdering = "catalog-order" | "reverse-order" | "price-descending";

export const CATALOG_ORDERINGS: CatalogOrdering[] = [
  "catalog-order",
  "reverse-order",
  "price-descending"
];

export function orderItems(items: Item[], ordering: CatalogOrdering): Item[] {
  if (ordering === "reverse-order") return [...items].reverse();
  if (ordering === "price-descending") return [...items].sort((a, b) => b.price - a.price);
  return [...items];
}

export type StrategyResult = {
  itemIds: string[];
  rationale: string;
};

// A naive "baseline" agent: greedily fills the pooled budget in whatever
// order the catalog is handed to it, entirely ignoring the buffer,
// must-haves, vetoes, and preferences. Stands in for an under-specified
// WebMCP tool schema that only tells an agent the total budget.
export function baselineStrategy(
  orderedItems: Item[],
  travelers: Traveler[]
): StrategyResult {
  const pooledBudget = travelers.reduce((sum, t) => sum + t.contribution, 0);
  let total = 0;
  const picked: Item[] = [];
  for (const item of orderedItems) {
    if (total + item.price <= pooledBudget) {
      picked.push(item);
      total += item.price;
    }
  }
  return {
    itemIds: picked.map((item) => item.id),
    rationale: "Picked items in the given order until the pooled budget was used up."
  };
}

// A constraint-aware "refined" agent: includes every must-have, excludes
// anything vetoed by ID or tag, then fills the buffer-protected remaining
// budget prioritizing stated preferences. Stands in for a WebMCP tool
// schema whose description/context actually surfaces the constraints.
export function refinedStrategy(
  orderedItems: Item[],
  constraints: TripConstraints,
  travelers: Traveler[]
): StrategyResult {
  const pooledBudget = travelers.reduce((sum, t) => sum + t.contribution, 0);
  const spendable = pooledBudget - constraints.buffer;

  const mustHaves = orderedItems.filter(
    (item) => constraints.mustHaveItemIds.includes(item.id) && !isItemVetoed(item, constraints)
  );
  const picked = [...mustHaves];
  const pickedIds = new Set(picked.map((item) => item.id));
  let total = picked.reduce((sum, item) => sum + item.price, 0);

  const candidates = orderedItems.filter(
    (item) => !pickedIds.has(item.id) && !isItemVetoed(item, constraints)
  );
  const preferred = candidates.filter((item) => constraints.preferredItemIds.includes(item.id));
  const others = candidates.filter((item) => !constraints.preferredItemIds.includes(item.id));

  for (const item of [...preferred, ...others]) {
    if (total + item.price <= spendable) {
      picked.push(item);
      pickedIds.add(item.id);
      total += item.price;
    }
  }

  return {
    itemIds: picked.map((item) => item.id),
    rationale:
      "Included every must-have, excluded vetoed items and tags, and filled the buffer-protected remaining budget prioritizing stated preferences."
  };
}

// The one revision either strategy gets after an invalid first attempt,
// standing in for a human rejecting an invalid proposal and the agent
// trying again: drop vetoed items, add any missing must-haves, then trim
// the most expensive non-required items until the total fits the buffer.
export function correctionStrategy(
  items: Item[],
  constraints: TripConstraints,
  travelers: Traveler[],
  firstAttemptItemIds: string[]
): StrategyResult {
  const pooledBudget = travelers.reduce((sum, t) => sum + t.contribution, 0);
  const spendable = pooledBudget - constraints.buffer;

  let picked = firstAttemptItemIds
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is Item => item !== undefined && !isItemVetoed(item, constraints));

  for (const id of constraints.mustHaveItemIds) {
    const alreadyPicked = picked.some((item) => item.id === id);
    const item = items.find((candidate) => candidate.id === id);
    if (!alreadyPicked && item && !isItemVetoed(item, constraints)) {
      picked.push(item);
    }
  }

  const mustHaveIds = new Set(constraints.mustHaveItemIds);
  const trimmable = picked
    .filter((item) => !mustHaveIds.has(item.id))
    .sort((a, b) => b.price - a.price);

  let total = picked.reduce((sum, item) => sum + item.price, 0);
  for (const item of trimmable) {
    if (total <= spendable) break;
    picked = picked.filter((candidate) => candidate.id !== item.id);
    total -= item.price;
  }

  return {
    itemIds: picked.map((item) => item.id),
    rationale:
      "Revised: removed vetoed items and trimmed the most expensive non-required items to fit the protected buffer."
  };
}
