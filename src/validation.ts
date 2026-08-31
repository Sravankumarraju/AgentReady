import { FAIRNESS_MIN_COVERAGE } from "./fixtures";
import type {
  AllocationTotals,
  ConstraintViolation,
  FairnessSummary,
  Item,
  Traveler,
  TripConstraints,
  ValidationResult
} from "./types";

function itemName(items: Item[], id: string): string {
  return items.find((item) => item.id === id)?.name ?? id;
}

// Shared by validateAllocation below and the evaluation harness (src/eval/),
// so both ever check exactly one veto rule against the real catalog.
export function isItemVetoed(item: Item, constraints: TripConstraints): boolean {
  return (
    constraints.vetoedItemIds.includes(item.id) ||
    item.tags.some((tag) => constraints.vetoedTags.includes(tag))
  );
}

// The single place that turns a raw agent- or UI-supplied list of item IDs
// into real catalog items. Both the proposal/revision path and any future
// WebMCP tool handler call this, so unknown/duplicate IDs are rejected the
// same way everywhere (AC-4).
export function resolveItems(items: Item[], itemIds: string[]): Item[] {
  const seen = new Set<string>();
  const resolved: Item[] = [];
  for (const id of itemIds) {
    if (seen.has(id)) {
      throw new Error(`Item ID "${id}" was submitted more than once.`);
    }
    seen.add(id);
    const item = items.find((candidate) => candidate.id === id);
    if (!item) {
      throw new Error(`Item ID "${id}" does not exist in the catalog.`);
    }
    resolved.push(item);
  }
  return resolved;
}

export function computeTotals(
  travelers: Traveler[],
  resolvedItems: Item[],
  buffer: number
): AllocationTotals {
  const pooledBudget = travelers.reduce((sum, t) => sum + t.contribution, 0);
  const itemsTotal = resolvedItems.reduce((sum, item) => sum + item.price, 0);
  const spendable = pooledBudget - buffer;
  return {
    pooledBudget,
    buffer,
    spendable,
    itemsTotal,
    remaining: pooledBudget - itemsTotal
  };
}

export function computeFairness(
  travelers: Traveler[],
  constraints: TripConstraints,
  itemIds: string[]
): FairnessSummary {
  const preferencesTotal = constraints.preferredItemIds.length;
  const preferencesIncluded = constraints.preferredItemIds.filter((id) =>
    itemIds.includes(id)
  ).length;
  const coverage =
    preferencesTotal === 0 ? 1 : preferencesIncluded / preferencesTotal;
  const meetsSharedThreshold = coverage >= FAIRNESS_MIN_COVERAGE;
  const travelerBreakdown = travelers.map((traveler) => {
    const travelerPreferencesTotal = traveler.preferredItemIds.length;
    const includedItemIds = traveler.preferredItemIds.filter((id) =>
      itemIds.includes(id)
    );
    const missingItemIds = traveler.preferredItemIds.filter(
      (id) => !itemIds.includes(id)
    );
    const travelerPreferencesIncluded = includedItemIds.length;
    const travelerCoverage =
      travelerPreferencesTotal === 0
        ? 1
        : travelerPreferencesIncluded / travelerPreferencesTotal;
    return {
      travelerId: traveler.id,
      travelerName: traveler.name,
      preferencesTotal: travelerPreferencesTotal,
      preferencesIncluded: travelerPreferencesIncluded,
      includedItemIds: [...includedItemIds],
      missingItemIds: [...missingItemIds],
      coverage: travelerCoverage,
      represented:
        travelerPreferencesTotal === 0 || travelerPreferencesIncluded > 0
    };
  });
  const allTravelersRepresented = travelerBreakdown.every(
    (traveler) => traveler.represented
  );
  return {
    preferencesTotal,
    preferencesIncluded,
    coverage,
    meetsSharedThreshold,
    travelerBreakdown,
    allTravelersRepresented,
    meetsThreshold: meetsSharedThreshold && allTravelersRepresented
  };
}

export function validateAllocation(
  travelers: Traveler[],
  items: Item[],
  constraints: TripConstraints,
  itemIds: string[]
): ValidationResult {
  const resolved = resolveItems(items, itemIds);
  const totals = computeTotals(travelers, resolved, constraints.buffer);
  const fairness = computeFairness(travelers, constraints, itemIds);
  const violations: ConstraintViolation[] = [];

  if (totals.itemsTotal > totals.pooledBudget) {
    violations.push({
      code: "over_cap",
      message: `The allocation totals $${totals.itemsTotal}, which exceeds the $${totals.pooledBudget} pooled budget.`,
      itemIds: []
    });
  } else if (totals.itemsTotal > totals.spendable) {
    violations.push({
      code: "buffer_violated",
      message: `The allocation totals $${totals.itemsTotal}, which eats into the $${constraints.buffer} protected buffer (only $${totals.spendable} is available to spend).`,
      itemIds: []
    });
  }

  const lodgingIds = resolved
    .filter((item) => item.category === "lodging")
    .map((item) => item.id);
  if (lodgingIds.length === 0) {
    violations.push({
      code: "missing_lodging",
      message: "A complete trip plan must include exactly one lodging option.",
      itemIds: []
    });
  } else if (lodgingIds.length > 1) {
    violations.push({
      code: "multiple_lodgings",
      message: `Choose exactly one lodging option, not ${lodgingIds.length}: ${lodgingIds.map((id) => itemName(items, id)).join(", ")}.`,
      itemIds: lodgingIds
    });
  }

  const missingMustHaves = constraints.mustHaveItemIds.filter(
    (id) => !itemIds.includes(id)
  );
  if (missingMustHaves.length > 0) {
    violations.push({
      code: "missing_must_have",
      message: `Missing required item(s): ${missingMustHaves.map((id) => itemName(items, id)).join(", ")}.`,
      itemIds: missingMustHaves
    });
  }

  const vetoedIds = resolved
    .filter((item) => isItemVetoed(item, constraints))
    .map((item) => item.id);
  if (vetoedIds.length > 0) {
    violations.push({
      code: "contains_veto",
      message: `Contains vetoed item(s): ${vetoedIds.map((id) => itemName(items, id)).join(", ")}.`,
      itemIds: vetoedIds
    });
  }

  if (!fairness.meetsSharedThreshold) {
    violations.push({
      code: "unfair_preferences",
      message: `Only ${fairness.preferencesIncluded} of ${fairness.preferencesTotal} stated preferences are included (${Math.round(fairness.coverage * 100)}%); at least ${Math.round(FAIRNESS_MIN_COVERAGE * 100)}% is required for a fair allocation.`,
      itemIds: []
    });
  }

  const unrepresentedTravelers = fairness.travelerBreakdown.filter(
    (traveler) => !traveler.represented
  );
  if (unrepresentedTravelers.length > 0) {
    violations.push({
      code: "unrepresented_traveler",
      message: `No stated preference is included for: ${unrepresentedTravelers.map((traveler) => traveler.travelerName).join(", ")}. Include at least one preference for every traveler.`,
      itemIds: unrepresentedTravelers.flatMap((traveler) =>
        travelers.find((candidate) => candidate.id === traveler.travelerId)?.preferredItemIds ?? []
      )
    });
  }

  return {
    valid: violations.length === 0,
    totals,
    fairness,
    violations
  };
}
