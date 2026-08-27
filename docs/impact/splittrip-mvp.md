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
| `src/types.ts`, `src/fixtures.ts`, `src/validation.ts`, `src/usePlanStore.ts` | LIVE (Day 1, new) | Typed domain model, demo data (three travelers, 14-item catalog, default constraints), deterministic cap/buffer/must-have/veto/fairness validators, and the shared typed store with the full propose/revise/approve/reject/lock state machine (AC-3, AC-6, AC-7, AC-8). Day 2's WebMCP tool handlers will call these same store actions rather than duplicating logic, per `CONTEXT.md`'s API convention. |
| `src/useTodos.ts`, `src/schemas.ts`, `src/useWebMCPTools.ts`, `src/App.test.tsx` | DEAD (removed in Day 1) | Day 0 starter's todo demo and its tests; committed `d65c749`, deleted in this ticket. Superseded by the files above and by `src/validation.test.ts`, `src/usePlanStore.test.ts`, `src/pages/SplitTripWorkspace.test.tsx`. |
| `src/client.tsx`, `src/server.ts`, `src/styles.css`, `src/webmcp.d.ts`, `src/test/setup.ts`, `wrangler.jsonc` | LIVE | Day 0 scaffold infrastructure; committed `d65c749`. Unchanged by Day 1. |
| `index.html` | LIVE | Day 0 scaffold; committed `d65c749`. Day 1 updates the `<title>`/description from the starter's todo-app copy to SplitTrip's. |

## Nav wiring needed

- [ ] New nav entry required? No. The root route is the product workspace.
- [ ] Access-control key required/reused? No. The MVP is public and has no authentication.

## Shared state / handoff blast radius

| Key or param | Other readers/writers | Risk if this feature changes it |
|---|---|---|
| Typed in-memory plan store | Human controls, allocation UI, WebMCP handlers, tool registration, trace panel, eval panel | All consumers must use the same validation and state transitions or the visible UI and registered tool set can diverge. |
| WebMCP tool lifecycle | Tool registration hooks and plan status transitions | Stale registration could expose locking before approval or leave invalid tools callable. |

## Open questions

- Project initialization will create the application files; there are no existing source candidates whose liveness can be traced.
