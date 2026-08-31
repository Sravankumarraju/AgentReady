# Impact analysis: winning-readiness P0

## Target feature

Prevent impossible lodging selections and make the simulated flow respect the real human approval boundary.

## File candidates

| File | Status | Evidence |
|---|---|---|
| `src/pages/SplitTripWorkspace.tsx` | LIVE | `src/App.tsx` imports and renders it at the public root. |
| `src/useSimulatedRun.ts` | LIVE | Imported and invoked by the live workspace. |
| `src/components/DemoCommandCenter.tsx` | LIVE | Imported and rendered by the live workspace. |
| `src/components/ConstraintsEditor.tsx` | LIVE | Imported and rendered by the live workspace. |
| `src/validation.ts` | LIVE | Called by the shared store and evaluation harness. |
| `src/eval/strategies.ts` | LIVE | Called by the live simulation and evaluation harness. |
| `src/usePlanStore.ts` | LIVE | Instantiated by the live workspace and supplies WebMCP tool handlers. |
| `src/useWebMCPTools.ts` | LIVE | Instantiated by the live workspace. |
| `src/schemas.ts` | LIVE | Imported by the live WebMCP registration hook. |
| `src/types.ts` | LIVE | Shared by the validator, store, tools, and UI. |
| Corresponding `*.test.ts(x)` files | LIVE | Discovered and executed by the Vitest script. |

No backup, old, copy, or versioned candidates were found repo-wide.

## Nav wiring needed

- [x] New nav entry required? No; this changes the existing public root workspace.
- [x] Access-control key required/reused? No; the MVP has no authentication or role gating.

## Shared state / handoff blast radius

| Key or param | Other readers/writers | Risk |
|---|---|---|
| Shared `PlanState.status` | workspace, store, tool registry, proposal panel, simulation | Approval and tool availability must remain synchronized. |
| `localStorage.theme` | `SplitTripWorkspace` only | Unrelated; unchanged. |

## Open questions

None for this P0 slice.

