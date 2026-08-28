# Impact analysis: SplitTrip modern UI

## Target feature

Modernize the public SplitTrip workspace without changing its domain data, validators, WebMCP tool contracts, or approval/lock state machine.

## File candidates

| File | Status | Evidence |
|---|---|---|
| `src/pages/SplitTripWorkspace.tsx` | LIVE | `src/App.tsx` imports and renders it; it composes the full public root workspace. |
| `src/components/DemoCommandCenter.tsx` | LIVE | Imported by the live workspace as the hero/progress/preset surface. |
| `src/components/TripContextPanel.tsx` | LIVE | Imported by the live workspace for traveler contributions. |
| `src/components/ConstraintsEditor.tsx` | LIVE | Imported by the live workspace as the sole constraint editor. |
| `src/components/ItemCatalog.tsx` | LIVE | Imported by the live workspace as the candidate browser. |
| `src/components/ProposalPanel.tsx` | LIVE | Imported by the live workspace as the human proposal review surface. |
| `src/components/AllocationSummary.tsx` | LIVE | Imported by the live workspace as the budget/validation summary. |
| `src/components/ToolInspector.tsx`, `ToolTracePanel.tsx`, `EvaluationPanel.tsx` | LIVE | Imported by the live workspace as technical evidence; their composition becomes visually secondary. |
| `src/styles.css` | LIVE | Imported directly by `src/client.tsx`. |
| `src/pages/SplitTripWorkspace.test.tsx` | LIVE | Directly imports and tests the live workspace. |

No stale/backup/copy candidates were found repo-wide.

## Nav wiring needed

- [x] New nav entry required? No — the root route is the workspace.
- [x] Access-control key required/reused? No — the MVP is public.

## Shared-state blast radius

| Key or param | Other readers/writers | Risk |
|---|---|---|
| `usePlanStore` state/actions | UI, WebMCP handlers, validators, trace and tool inspector | Presentation must continue reading one authoritative state and calling the same actions. |
| `PlanStatus` | WebMCP registration and approval/lock guards | Styling must not alter lifecycle semantics. |
| `localStorage.theme` | Header theme toggle | Branded variables must work in light and dark modes. |

## Open questions

None. The owner approved the warm premium travel-dashboard direction on 2026-08-28.
