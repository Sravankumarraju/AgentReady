export type ItemCategory = "lodging" | "activities" | "food" | "transport";

export type TripLocation =
  | "airport"
  | "downtown"
  | "lakeside"
  | "riverside"
  | "trailhead";

export type ItinerarySlot = {
  readonly day: 1 | 2 | 3;
  readonly startMinutes: number;
  readonly durationMinutes: number;
  readonly location: TripLocation;
  readonly capacity: number;
  readonly requiredTransportTags: readonly string[];
};

export type Item = {
  readonly id: string;
  readonly name: string;
  readonly category: ItemCategory;
  readonly price: number;
  readonly tags: readonly string[];
  readonly itinerary?: ItinerarySlot;
  readonly providesTransportTags?: readonly string[];
};

export type Traveler = {
  readonly id: string;
  readonly name: string;
  readonly contribution: number;
  readonly preferredItemIds: readonly string[];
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
  | "missing_lodging"
  | "multiple_lodgings"
  | "missing_must_have"
  | "contains_veto"
  | "unfair_preferences"
  | "unrepresented_traveler"
  | "time_conflict"
  | "insufficient_capacity"
  | "transport_incompatible"
  | "location_infeasible";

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
  meetsSharedThreshold: boolean;
  travelerBreakdown: TravelerFairnessSummary[];
  allTravelersRepresented: boolean;
  meetsThreshold: boolean;
};

export type TravelerFairnessSummary = {
  travelerId: string;
  travelerName: string;
  preferencesTotal: number;
  preferencesIncluded: number;
  includedItemIds: string[];
  missingItemIds: string[];
  coverage: number;
  represented: boolean;
};

export type ValidationResult = {
  valid: boolean;
  totals: AllocationTotals;
  fairness: FairnessSummary;
  violations: ConstraintViolation[];
};

export type SnapshotSource = "fresh" | "local" | "shared";

export type ToolTraceEntry = {
  id: string;
  tool: string;
  args: unknown;
  result?: unknown;
  error?: string;
  timestamp: string;
};

export type PlanState = {
  travelers: Traveler[];
  items: Item[];
  constraints: TripConstraints;
  status: PlanStatus;
  proposal: Proposal | null;
  validation: ValidationResult | null;
  // Counts every propose_allocation/revise_allocation call. Lets the UI tell
  // "nothing proposed yet" apart from "a proposal was rejected" when
  // status is back to "setup" with no current proposal — the journey doc
  // requires explaining why revision is required, not just that none exists.
  proposalCount: number;
  approvedTravelerIds: string[];
  snapshotSource: SnapshotSource;
  trace: ToolTraceEntry[];
  registeredTools: string[];
};
