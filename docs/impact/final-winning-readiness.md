# Impact analysis: final winning readiness

## Target feature

Add deterministic itinerary feasibility, durable locked-plan sharing, real-agent evidence, final QA artifacts, judge-facing positioning, screenshots, and a sub-three-minute video script.

## File candidates

| File | Status | Evidence |
|---|---|---|
| `src/pages/SplitTripWorkspace.tsx` | LIVE | `src/App.tsx` imports and renders it at the public root. |
| `src/types.ts` | LIVE | Shared domain types consumed across the app. |
| `src/fixtures.ts` | LIVE | Authoritative demo catalog and travelers. |
| `src/validation.ts` | LIVE | Shared validator for store and evaluations. |
| `src/eval/strategies.ts` | LIVE | Used by the live simulation and scripted evaluation. |
| `src/eval/runEvaluation.ts` | LIVE | Supplies the visible evaluation panel. |
| `src/usePlanStore.ts` | LIVE | Owns all plan state and transitions. |
| `src/useWebMCPTools.ts` | LIVE | Supplies agent context/status and write tools. |
| `src/components/ItemCatalog.tsx` | LIVE | Live catalog display. |
| `src/components/AllocationSummary.tsx` | LIVE | Live validation display. |
| `src/components/LockedTripSummary.tsx` | LIVE | Live locked-plan payoff and sharing controls. |
| `src/components/EvaluationPanel.tsx` | LIVE | Live judging evidence surface. |
| New `src/persistence.ts` | LIVE when imported | Versioned encode/decode/storage boundary for locked snapshots. |
| Corresponding tests | LIVE | Vitest discovers the repository test files. |

No stale variants were found.

## Nav wiring needed

- [x] New nav entry required? No; retain the single public workspace.
- [x] Access-control key required/reused? No; no authenticated data is introduced.

## Shared-state blast radius

| Key or param | Other readers/writers | Risk |
|---|---|---|
| `PlanState` | workspace, store, tools, simulation, summaries | Snapshot restoration must revalidate instead of trusting serialized validation. |
| `localStorage.splittrip.locked-plan.v1` | persistence/store | Schema/version/size bounds prevent corrupt state. |
| URL hash `#plan=` | persistence/locked summary | Shared links must restore only a validated locked snapshot. |

## Open questions

ChatGPT-specific live trials require an actual ChatGPT client capable of discovering the deployed page’s WebMCP tools. Until exercised, evidence must be labeled Codex/browser or scripted—not ChatGPT.
