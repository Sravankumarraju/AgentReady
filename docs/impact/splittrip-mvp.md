# Impact analysis: SplitTrip MVP

## Target feature

Net-new public SplitTrip planning workspace with state-aware WebMCP tools and a human approval gate.

## File candidates

| File | Status | Evidence |
|---|---|---|
| `CONTEXT.md` | LIVE | Root project knowledge base used by every downstream SDLC stage; updated for the approved product pivot. |
| `.Codex/rules/frontend-conventions.md` | LIVE | Existing project rule file referenced by the SDLC workflow; updated for the approved product pivot. |
| `src/App.tsx` | LIVE | Day 1: now a thin wrapper rendering `src/pages/SplitTripWorkspace.tsx`. Replaces the Day 0 starter's todo demo. |
| `src/pages/SplitTripWorkspace.tsx` | LIVE (Day 1, new) | The SplitTrip workspace page: header, WebMCP compatibility notice (AC-10), and composition of all planner components. |
| `src/components/TripContextPanel.tsx`, `ConstraintsEditor.tsx`, `ItemCatalog.tsx`, `AllocationSummary.tsx`, `ProposalPanel.tsx` | LIVE (Day 1, new) | Reusable planner UI, per `.Codex/rules/frontend-conventions.md`'s page/component split. |
| `src/types.ts`, `src/fixtures.ts`, `src/validation.ts`, `src/usePlanStore.ts` | LIVE (Day 1, extended in Day 2) | Typed domain model, demo data, deterministic validators, and the shared typed store with the full propose/revise/approve/reject/lock state machine. Day 2 extended `PlanState` with `trace`/`registeredTools` and `PlanActions` with `appendTrace`/`setRegisteredTools`, and added the `selectTripContext`/`selectAllocationStatus`/`canApproveProposal` selectors the WebMCP tools and UI both read. |
| `src/useTodos.ts`, `src/App.test.tsx` | DEAD (removed in Day 1) | Day 0 starter's todo demo and its tests; committed `d65c749`, deleted in Day 1. Superseded by `src/validation.test.ts`, `src/usePlanStore.test.ts`, `src/pages/SplitTripWorkspace.test.tsx`, `src/useWebMCPTools.test.tsx`. |
| `src/schemas.ts` | LIVE (Day 2, recreated) | Day 1 deleted the Day 0 starter's todo-tool schemas file; Day 2 recreates the same filename with SplitTrip's own zod/mini schemas for the five WebMCP tools' input args. Unrelated content, same conventional location. |
| `src/useWebMCPTools.ts` | LIVE (Day 2, new) | Reactive WebMCP tool registration: `get_trip_context`/`get_allocation_status` always registered; `propose_allocation`/`revise_allocation`/`lock_allocation` registered per `state.status`, re-running only when status changes. Every tool handler calls the exact same `usePlanStore` actions the human UI uses, then records a trace entry via `appendTrace`. Replaces the Day 0 starter's todo-specific version of this file (deleted in Day 1). |
| `src/components/ToolInspector.tsx`, `ToolTracePanel.tsx` | LIVE (Day 2, new) | The registered-tool inspector and visible tool trace the plan's MVP scope requires, both reading `state.registeredTools`/`state.trace` from the one shared store. |
| `src/pages/SplitTripWorkspace.tsx` | LIVE (Day 2 update) | Wires `useWebMCPTools` in place of Day 1's capability-only `useWebMCPSupport`; adds the header WebMCP status indicator, `ToolInspector`, and `ToolTracePanel`. |
| `src/client.tsx`, `src/server.ts`, `src/styles.css`, `src/webmcp.d.ts`, `src/test/setup.ts`, `wrangler.jsonc` | LIVE | Day 0 scaffold infrastructure; committed `d65c749`. Unchanged by Day 1. |
| `index.html` | LIVE | Day 0 scaffold; committed `d65c749`. Day 1 updates the `<title>`/description from the starter's todo-app copy to SplitTrip's. |
| `src/types.ts`, `src/usePlanStore.ts`, `src/components/AllocationSummary.tsx` | LIVE (Day 3 update) | Added `proposalCount` to `PlanState` so the UI can distinguish "never proposed" from "proposed and rejected" per the journey doc's "explains why revision is required" requirement. |
| `src/validation.ts` | LIVE (Day 4 update) | Exported a new `isItemVetoed(item, constraints)` helper, extracted from `validateAllocation`'s inline veto check, so the evaluation harness scores against the exact same veto logic rather than a re-implementation. |
| `src/eval/scenarios.ts`, `strategies.ts`, `runEvaluation.ts` | LIVE (Day 4, new) | The evaluation harness: 5 constraint scenarios × 3 catalog orderings, scored via `validateAllocation()`, comparing a scripted constraint-blind "baseline" strategy against a scripted constraint-aware "refined" strategy. Explicitly scripted, not real agent runs — see `docs/specs/splittrip-mvp.md`'s Day 4 notes. |
| `src/components/EvaluationPanel.tsx` | LIVE (Day 4, new) | Pure presentational component (`outcomes`, `methodologyNote` props) satisfying AC-11; `src/pages/SplitTripWorkspace.tsx` is the sole call site of `runAllTrials()`, chosen so Day 5 can swap in real recorded data without touching this file. |
| `src/components/DemoCommandCenter.tsx` | LIVE (2026-08-28 UI enhancement, new) | Submission-focused hero, four-step plan progress, three demo presets, copyable agent prompt, WebMCP-ready status, and explicit start-over control. |
| `src/fixtures.ts`, `src/usePlanStore.ts`, `src/components/ConstraintsEditor.tsx`, `ItemCatalog.tsx`, `TripContextPanel.tsx`, `ToolTracePanel.tsx`, `src/styles.css`, `src/pages/SplitTripWorkspace.tsx` | LIVE (2026-08-28 UI enhancement) | Adds preset-backed constraints and reset semantics, collapsible constraint groups, candidate search/category filters and constraint badges, contribution shares, responsive command-center composition, and wrapped/collapsible trace output. All continue to use the existing authoritative store and validator. |

## Nav wiring needed

- [x] New nav entry required? No. The root route is the product workspace.
- [x] Access-control key required/reused? No. The MVP is public and has no authentication.

## Shared state / handoff blast radius

| Key or param | Other readers/writers | Risk if this feature changes it |
|---|---|---|
| Typed in-memory plan store | Human controls, allocation UI, WebMCP handlers, tool registration, trace panel, eval panel | All consumers must use the same validation and state transitions or the visible UI and registered tool set can diverge. |
| WebMCP tool lifecycle | Tool registration hooks and plan status transitions | Stale registration could expose locking before approval or leave invalid tools callable. |

## Open questions

- Project initialization will create the application files; there are no existing source candidates whose liveness can be traced.
