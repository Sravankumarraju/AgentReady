import { getItineraryViolations, isItemVetoed } from "../validation";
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

function canAddWithoutScheduleBreak(
  picked: Item[],
  candidate: Item,
  travelers: Traveler[]
): boolean {
  return !getItineraryViolations(travelers, [...picked, candidate]).some(
    (violation) => violation.code !== "transport_incompatible"
  );
}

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

  if (!picked.some((item) => item.category === "lodging")) {
    const lodging = [...preferred, ...others].find(
      (item) => item.category === "lodging" && total + item.price <= spendable
    );
    if (lodging && canAddWithoutScheduleBreak(picked, lodging, travelers)) {
      picked.push(lodging);
      pickedIds.add(lodging.id);
      total += lodging.price;
    }
  }

  for (const traveler of travelers) {
    if (traveler.preferredItemIds.some((id) => pickedIds.has(id))) continue;
    const representative = candidates
      .filter(
        (item) =>
          traveler.preferredItemIds.includes(item.id) &&
          !pickedIds.has(item.id) &&
          (item.category !== "lodging" ||
            !picked.some((pickedItem) => pickedItem.category === "lodging"))
      )
      .sort((a, b) => a.price - b.price)[0];
    if (
      representative &&
      total + representative.price <= spendable &&
      canAddWithoutScheduleBreak(picked, representative, travelers)
    ) {
      picked.push(representative);
      pickedIds.add(representative.id);
      total += representative.price;
    }
  }

  const requiredTransportTags = new Set(
    picked.flatMap((item) => item.itinerary?.requiredTransportTags ?? [])
  );
  for (const tag of requiredTransportTags) {
    const alreadyProvided = picked.some((item) => item.providesTransportTags?.includes(tag));
    if (alreadyProvided) continue;
    const provider = candidates
      .filter(
        (item) =>
          !pickedIds.has(item.id) &&
          item.providesTransportTags?.includes(tag) &&
          total + item.price <= spendable
      )
      .sort((a, b) => a.price - b.price)[0];
    if (provider) {
      picked.push(provider);
      pickedIds.add(provider.id);
      total += provider.price;
    }
  }

  for (const item of [...preferred, ...others]) {
    if (pickedIds.has(item.id)) continue;
    if (item.category === "lodging" && picked.some((pickedItem) => pickedItem.category === "lodging")) {
      continue;
    }
    if (
      total + item.price <= spendable &&
      canAddWithoutScheduleBreak(picked, item, travelers)
    ) {
      picked.push(item);
      pickedIds.add(item.id);
      total += item.price;
    }
  }

  return {
    itemIds: picked.map((item) => item.id),
    rationale:
      "Included every must-have, represented each traveler's preferences, excluded vetoed items and tags, and kept schedule, capacity, transport, location, and buffer rules feasible."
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
  const rebuilt = refinedStrategy(
    [...items].sort((a, b) => a.price - b.price),
    constraints,
    travelers
  );
  if (
    getItineraryViolations(
      travelers,
      rebuilt.itemIds
        .map((id) => items.find((item) => item.id === id))
        .filter((item): item is Item => item !== undefined)
    ).length === 0
  ) {
    return {
      ...rebuilt,
      rationale:
        "Revised from scratch: kept one affordable lodging, represented every traveler, and removed budget, veto, schedule, capacity, transport, and location conflicts."
    };
  }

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

  const requiredLodging = picked.find(
    (item) => item.category === "lodging" && constraints.mustHaveItemIds.includes(item.id)
  );
  const eligibleLodgings = items
    .filter((item) => item.category === "lodging" && !isItemVetoed(item, constraints))
    .sort((a, b) => a.price - b.price);
  const selectedLodging =
    requiredLodging ??
    eligibleLodgings[0];
  picked = picked.filter(
    (item) => item.category !== "lodging" || item.id === selectedLodging?.id
  );
  if (selectedLodging && !picked.some((item) => item.id === selectedLodging.id)) {
    picked.push(selectedLodging);
  }

  const mustHaveIds = new Set(constraints.mustHaveItemIds);
  const protectedIds = new Set(mustHaveIds);
  for (const traveler of travelers) {
    let representative = picked
      .filter((item) => traveler.preferredItemIds.includes(item.id))
      .sort((a, b) => a.price - b.price)[0];
    if (!representative) {
      representative = items
        .filter(
          (item) =>
            traveler.preferredItemIds.includes(item.id) &&
            !isItemVetoed(item, constraints) &&
            (item.category !== "lodging" ||
              !picked.some((pickedItem) => pickedItem.category === "lodging"))
        )
        .sort((a, b) => a.price - b.price)[0];
      if (representative) picked.push(representative);
    }
    if (representative) protectedIds.add(representative.id);
  }
  const trimmable = picked
    .filter((item) => !protectedIds.has(item.id))
    .sort((a, b) => {
      if (a.category === "lodging" && b.category !== "lodging") return 1;
      if (a.category !== "lodging" && b.category === "lodging") return -1;
      return b.price - a.price;
    });

  let total = picked.reduce((sum, item) => sum + item.price, 0);
  for (const item of trimmable) {
    if (total <= spendable) break;
    picked = picked.filter((candidate) => candidate.id !== item.id);
    total -= item.price;
  }

  return {
    itemIds: picked.map((item) => item.id),
    rationale:
      "Revised: kept exactly one lodging and one preference per traveler, removed vetoed items, and trimmed optional items to fit the protected buffer."
  };
}
