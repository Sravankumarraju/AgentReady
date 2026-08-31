# Design breakdown: final winning readiness

## What ran, and why

- Part A: no — no new visual reference was provided; this is an extension of the existing design system.
- Part B: no fresh derivation — the flow already exists in `docs/journeys/splittrip-allocation.md` and will be extended with reload/share branches.
- Part C: yes — mandatory live-file and shared-state trace.

## Part C — File-liveness & blast radius

### File candidates

| File | Status | Evidence |
|---|---|---|
| `src/App.tsx` | LIVE | Client root renders `SplitTripWorkspace`. |
| `src/pages/SplitTripWorkspace.tsx` | LIVE | Imported directly by `src/App.tsx`; composes every visible region. |
| `src/types.ts` | LIVE | Imported by fixtures, validation, state, WebMCP, evaluation, and UI. |
| `src/fixtures.ts` | LIVE | Imported by the store, presets, evaluation, and tests. |
| `src/validation.ts` | LIVE | Called by shared store and evaluation harness. |
| `src/eval/strategies.ts` | LIVE | Called by simulation and evaluation harness. |
| `src/usePlanStore.ts` | LIVE | Instantiated by the workspace; owns status transitions. |
| `src/useWebMCPTools.ts` | LIVE | Instantiated by the workspace; publishes authoritative context/status. |
| `src/components/ItemCatalog.tsx` | LIVE | Rendered by the workspace; appropriate catalog feasibility surface. |
| `src/components/AllocationSummary.tsx` | LIVE | Rendered by the workspace; appropriate violation/health surface. |
| `src/components/LockedTripSummary.tsx` | LIVE | Rendered after lock; appropriate persistence/share surface. |
| `src/components/EvaluationPanel.tsx` | LIVE | Rendered in challenge evidence; appropriate metrics/evidence surface. |
| Corresponding `*.test.ts(x)` files | LIVE | Discovered by the repository Vitest script. |

No backup, old, copy, or versioned implementation candidates were found repo-wide.

### Nav wiring needed

- [x] New nav entry required? No — the public root remains the only route.
- [x] Access-control key required/reused? No — shared snapshots are explicitly read-only, unauthenticated demo data.

### Shared state / handoff blast radius

| Key or param | Other readers/writers | Risk if changed |
|---|---|---|
| `localStorage.theme` | `SplitTripWorkspace` | Must remain independent of plan persistence. |
| `localStorage.splittrip.locked-plan.v1` | New persistence module and store | Malformed/stale data must fail closed to a clean setup state. |
| URL hash `#plan=` | New persistence module and locked summary | Must be versioned, bounded, and read-only on restore. |
| `PlanState` | Store, workspace, WebMCP selectors, simulation, UI | Restored state must preserve the same validation and lock invariants. |

## Referenced by

Owner-requested final winning-readiness program, 2026-08-31.
