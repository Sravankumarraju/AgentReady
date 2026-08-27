export type ItemCategory = "lodging" | "activities" | "food" | "transport";

export type Item = {
  readonly id: string;
  readonly name: string;
  readonly category: ItemCategory;
  readonly price: number;
  readonly tags: readonly string[];
};

export type Traveler = {
  readonly id: string;
  readonly name: string;
  readonly contribution: number;
};

export type TripConstraints = {
  buffer: number;
  mustHaveItemIds: string[];
  vetoedItemIds: string[];
  vetoedTags: string[];
  preferredItemIds: string[];
};

export type PlanStatus = "setup" | "review" | "approved" | "locked";

export type Proposal = {
  itemIds: string[];
  rationale: string;
};

export type ConstraintViolationCode =
  | "over_cap"
  | "buffer_violated"
  | "missing_must_have"
  | "contains_veto"
  | "unfair_preferences";

export type ConstraintViolation = {
  code: ConstraintViolationCode;
  message: string;
  itemIds: string[];
};

export type AllocationTotals = {
  pooledBudget: number;
  buffer: number;
  spendable: number;
  itemsTotal: number;
  remaining: number;
};

export type FairnessSummary = {
  preferencesTotal: number;
  preferencesIncluded: number;
  coverage: number;
  meetsThreshold: boolean;
};

export type ValidationResult = {
  valid: boolean;
  totals: AllocationTotals;
  fairness: FairnessSummary;
  violations: ConstraintViolation[];
};

export type PlanState = {
  travelers: Traveler[];
  items: Item[];
  constraints: TripConstraints;
  status: PlanStatus;
  proposal: Proposal | null;
  validation: ValidationResult | null;
};
