import { z } from "zod";
import { DEFAULT_CONSTRAINTS, DEMO_ITEMS, DEMO_TRAVELERS } from "./fixtures";
import type { PlanState, SnapshotSource } from "./types";
import { validateAllocation } from "./validation";

export const LOCKED_PLAN_STORAGE_KEY = "splittrip.locked-plan.v1";
export const MAX_SHARE_PAYLOAD_LENGTH = 6000;

const itemIdSchema = z.string().min(1).max(80);
const itemIdsSchema = z.array(itemIdSchema).max(50);
const snapshotSchema = z.object({
  version: z.literal(1),
  constraints: z.object({
    buffer: z.number().int().min(0).max(100_000),
    mustHaveItemIds: itemIdsSchema,
    vetoedItemIds: itemIdsSchema,
    vetoedTags: z.array(z.string().min(1).max(80)).max(50),
    preferredItemIds: itemIdsSchema
  }),
  proposal: z.object({
    itemIds: itemIdsSchema.min(1),
    rationale: z.string().min(1).max(2000)
  }),
  approvedTravelerIds: z.array(z.string().min(1).max(80)).max(20)
});

export type LockedPlanSnapshot = z.infer<typeof snapshotSchema>;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export function createLockedPlanSnapshot(state: PlanState): LockedPlanSnapshot {
  if (state.status !== "locked" || !state.proposal || !state.validation?.valid) {
    throw new Error("Only a valid locked plan can be saved or shared.");
  }
  return {
    version: 1,
    constraints: {
      buffer: state.constraints.buffer,
      mustHaveItemIds: [...state.constraints.mustHaveItemIds],
      vetoedItemIds: [...state.constraints.vetoedItemIds],
      vetoedTags: [...state.constraints.vetoedTags],
      preferredItemIds: [...state.constraints.preferredItemIds]
    },
    proposal: {
      itemIds: [...state.proposal.itemIds],
      rationale: state.proposal.rationale
    },
    approvedTravelerIds: [...state.approvedTravelerIds]
  };
}

export function encodeSharePayload(snapshot: LockedPlanSnapshot): string {
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(snapshot)));
  if (payload.length > MAX_SHARE_PAYLOAD_LENGTH) {
    throw new Error("The locked plan is too large to share in a URL.");
  }
  return payload;
}

export function decodeSharePayload(payload: string): LockedPlanSnapshot | null {
  if (!payload || payload.length > MAX_SHARE_PAYLOAD_LENGTH) return null;
  try {
    const json = new TextDecoder().decode(base64UrlToBytes(payload));
    return snapshotSchema.parse(JSON.parse(json));
  } catch {
    return null;
  }
}

function restoreSnapshot(
  candidate: unknown,
  snapshotSource: SnapshotSource
): PlanState | null {
  const parsed = snapshotSchema.safeParse(candidate);
  if (!parsed.success) return null;

  const snapshot = parsed.data;
  const catalogIds = new Set(DEMO_ITEMS.map((item) => item.id));
  const everyCatalogId = [
    ...snapshot.constraints.mustHaveItemIds,
    ...snapshot.constraints.vetoedItemIds,
    ...snapshot.constraints.preferredItemIds,
    ...snapshot.proposal.itemIds
  ].every((id) => catalogIds.has(id));
  if (!everyCatalogId) return null;

  const requiredTravelerIds = DEMO_TRAVELERS.map((traveler) => traveler.id);
  if (
    snapshot.approvedTravelerIds.length !== requiredTravelerIds.length ||
    !requiredTravelerIds.every((id) => snapshot.approvedTravelerIds.includes(id))
  ) {
    return null;
  }

  try {
    const validation = validateAllocation(
      DEMO_TRAVELERS,
      DEMO_ITEMS,
      snapshot.constraints,
      snapshot.proposal.itemIds
    );
    if (!validation.valid) return null;
    return {
      travelers: DEMO_TRAVELERS,
      items: DEMO_ITEMS,
      constraints: snapshot.constraints,
      status: "locked",
      proposal: snapshot.proposal,
      validation,
      proposalCount: 1,
      approvedTravelerIds: snapshot.approvedTravelerIds,
      snapshotSource,
      trace: [],
      registeredTools: []
    };
  } catch {
    return null;
  }
}

export function restoreInitialPlanState(): PlanState | null {
  if (typeof window === "undefined") return null;

  const hash = window.location.hash;
  if (hash.startsWith("#plan=")) {
    const shared = decodeSharePayload(hash.slice("#plan=".length));
    if (shared) return restoreSnapshot(shared, "shared");
  }

  try {
    const stored = localStorage.getItem(LOCKED_PLAN_STORAGE_KEY);
    if (!stored || stored.length > MAX_SHARE_PAYLOAD_LENGTH) return null;
    return restoreSnapshot(JSON.parse(stored), "local");
  } catch {
    return null;
  }
}

export function persistLockedPlan(state: PlanState): void {
  localStorage.setItem(
    LOCKED_PLAN_STORAGE_KEY,
    JSON.stringify(createLockedPlanSnapshot(state))
  );
}

export function clearPersistedPlan(): void {
  localStorage.removeItem(LOCKED_PLAN_STORAGE_KEY);
  if (typeof window !== "undefined" && window.location.hash.startsWith("#plan=")) {
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  }
}

export function createShareUrl(state: PlanState): string {
  const snapshot = createLockedPlanSnapshot(state);
  const base = `${window.location.origin}${window.location.pathname}${window.location.search}`;
  return `${base}#plan=${encodeSharePayload(snapshot)}`;
}

export function createSnapshotJson(state: PlanState): string {
  return JSON.stringify(createLockedPlanSnapshot(state), null, 2);
}

export function createFreshPlanState(): PlanState {
  return {
    travelers: DEMO_TRAVELERS,
    items: DEMO_ITEMS,
    constraints: { ...DEFAULT_CONSTRAINTS },
    status: "setup",
    proposal: null,
    validation: null,
    proposalCount: 0,
    approvedTravelerIds: [],
    snapshotSource: "fresh",
    trace: [],
    registeredTools: []
  };
}
