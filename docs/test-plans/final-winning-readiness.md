# Test plan: final winning readiness

## Golden path

- [x] AC-1: Confirm catalog UI and WebMCP context expose readable schedule/location/capacity/transport metadata.
- [x] AC-6: Run all scripted refined trials and confirm every feasible trial validates.
- [x] AC-7: Lock a plan, reload, and confirm the same validated locked plan is restored.
- [x] AC-8/AC-10: Confirm bounded share-link round-trip, read-only shared state, and visible copy/export controls through automated and rendered-flow evidence.
- [ ] AC-11: Record real agent trials with actual-client labels and all four requested metrics.
- [x] AC-12: Capture the four required judge screenshots.
- [ ] AC-13: Complete accessibility, keyboard, mobile, console, and performance checks against production.
- [x] AC-14: Confirm current judge copy and timed narration describe decision coordination and consent-bound finalization, not expense settlement.

## Edge cases

- [x] AC-2: Submit overlapping activities and confirm `time_conflict` names both.
- [x] AC-3: Submit an under-capacity item and confirm `insufficient_capacity`.
- [x] AC-4: Submit a transport-dependent item without compatible transport and confirm `transport_incompatible`.
- [x] AC-5: Submit consecutive cross-location items with inadequate travel time and confirm `location_infeasible`.
- [x] AC-9: Verify malformed, oversized, unknown-version, unknown-item, and invalid snapshots fail closed.
- [x] Verify reset removes persisted locked state and the share hash.
- [ ] Verify clipboard or download failure reports an error without mutating the plan.

## Access-role / nav-visibility matrix

| Role | Nav item visible? | Page behavior |
|---|---|---|
| Public planner | N/A — single route | Can configure, review, record demo approvals, lock, persist, and share. |
| Shared-link reviewer | N/A — same route | Sees a restored locked snapshot; cannot mutate it. |
| Browser agent | N/A — tool discovery | Reads feasibility context and can propose/revise; cannot approve; locks only after unanimity. |

## Sign-off

- [ ] Every item above checked off by Codex verification, date: 2026-08-31
