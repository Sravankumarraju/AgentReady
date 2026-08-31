# Impact analysis: traveler fairness and group consent

## Target feature

Add per-traveler preference representation and require every demo traveler’s recorded approval before agent lock is available.

## File candidates

| File | Status | Evidence |
|---|---|---|
| `src/pages/SplitTripWorkspace.tsx` | LIVE | `src/App.tsx` imports and renders it at the public root. |
| `src/types.ts` | LIVE | Shared by fixtures, validation, store, tools, and UI. |
| `src/fixtures.ts` | LIVE | Imported by the store, presets, strategy, and tests. |
| `src/validation.ts` | LIVE | Called by the shared store and evaluation harness. |
| `src/eval/strategies.ts` | LIVE | Called by the live simulation and evaluation harness. |
| `src/usePlanStore.ts` | LIVE | Instantiated by the live workspace; owns proposal and approval transitions. |
| `src/useWebMCPTools.ts` | LIVE | Instantiated by the live workspace; exposes context and approval status. |
| `src/components/TripContextPanel.tsx` | LIVE | Rendered by the live workspace. |
| `src/components/ProposalPanel.tsx` | LIVE | Rendered by the live workspace. |
| `src/components/AllocationSummary.tsx` | LIVE | Rendered by the live workspace. |
| `src/components/ConstraintsEditor.tsx` | LIVE | Rendered by the live workspace. |
| `src/components/LockedTripSummary.tsx` | LIVE | Rendered by the live workspace after lock. |
| `src/components/HelpGuide.tsx` | LIVE | Rendered by the live workspace and documents the consent flow. |
| Corresponding `*.test.ts(x)` files | LIVE | Discovered and executed by Vitest. |

No backup, old, copy, or versioned candidates were found repo-wide.

## Nav wiring needed

- [x] New nav entry required? No; this extends the existing public root.
- [x] Access-control key required/reused? No; identities are explicitly an unauthenticated demo checklist.

## Shared state / handoff blast radius

| Key or param | Other readers/writers | Risk |
|---|---|---|
| `PlanState.travelers` | fixtures, validator, strategy, context UI, WebMCP context | Preference shape must be reflected everywhere. |
| `PlanState.approvedTravelerIds` | store actions, proposal UI, WebMCP status, simulation | Any proposal/revision/constraint change must clear stale consent. |
| `PlanState.status` | workspace, store, tool registry, proposal panel, simulation | `approved` must occur only after every required traveler approval. |
| `localStorage.theme` | workspace only | Unrelated and unchanged. |

## Open questions

The three threshold/profile choices remain explicitly tagged as accepted implementation risks in the spec.

