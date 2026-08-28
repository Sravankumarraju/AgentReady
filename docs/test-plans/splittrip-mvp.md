# Test plan: SplitTrip MVP

## Golden path

- [x] AC-1: Load the root route and verify three travelers, contributions, pooled cap, buffer, constraint controls, and candidate items are visible. — Verified 2026-08-27 (Day 1): Maya/Alex/Sam with contributions, $1700 pooled budget, buffer input, must-have/veto/preference checkbox groups, and the 14-item catalog all render.
- [x] AC-2: Change a preference or buffer and verify summaries and `get_trip_context` reflect the same value. — Verified 2026-08-27 (Day 1) for the visible summary; Day 2 closes this out: `get_trip_context` (called directly against a mocked `document.modelContext` in `src/useWebMCPTools.test.tsx`) returns `pooledBudget: 1700` and `constraints.buffer: 100` matching the seeded state.
- [x] AC-3: With no proposal, inspect tools and verify only context/status/proposal tools are available. — Verified 2026-08-27 (Day 2) via `src/useWebMCPTools.test.tsx` against a mocked `document.modelContext`: exactly `get_trip_context`, `get_allocation_status`, `propose_allocation` register. Not yet verified against a real WebMCP-capable browser/agent — see AC-12.
- [x] AC-4: Submit a valid proposal and verify calculated totals, validation result, rationale, UI state, and tool trace. — Verified 2026-08-27 (Day 2, mocked): `propose_allocation` returns a structured `{message, validation}` result, the proposal/rationale render in the Proposal panel, and the call appears in the tool trace.
- [x] AC-6: Reject the proposal, submit a complete revision, and verify the previous allocation is replaced. — Verified 2026-08-27 (Day 2, mocked): `revise_allocation` replaces the prior item set and rationale, recomputes validation, and returns the plan to review.
- [x] AC-7: Approve a valid revision and verify `lock_allocation` appears only after the click. — Verified 2026-08-27 (Day 2, mocked): `lock_allocation` is absent even for an already-valid, revised proposal until the UI's Approve button is clicked.
- [x] AC-8: Lock the approved plan and verify it becomes immutable and mutation tools disappear. — Verified 2026-08-27 (Day 2, mocked): after `lock_allocation`, the plan shows "final and cannot change" and only `get_trip_context`/`get_allocation_status` remain registered.
- [x] AC-9 (partial): Observe the tool inspector through every state transition and verify it matches the expected lifecycle. — Verified 2026-08-27 (Day 2, mocked) for setup→review→approved→locked and reject-back-to-setup. The in-flight-execution-during-a-state-change edge case below is not yet covered.
- [x] AC-11: Load recorded evaluation results and verify every number is linked to a scenario, schema version, and trial count. — Verified 2026-08-28 (Day 4): the Evaluation panel shows both a per-schema-version summary and an expandable per-scenario table, each row identifying schema version, scenario, trial count, task success, hard-constraint violations, invalid calls, human interventions, and total interactions — computed from `src/eval/runEvaluation.ts` (46/46 tests pass) against the real `validateAllocation()`, not fabricated constants. These are scripted trials, not real agent runs — the panel says so explicitly; real-agent (ChatGPT/Chrome) evaluation data is Day 5 scope, not yet done.
- [ ] AC-12: Complete the golden path on the deployed HTTPS URL in ChatGPT's in-app browser and supported Chrome.

## Edge cases

- [x] AC-4: Unknown item IDs reject with an error without corrupting current state. — Verified 2026-08-27 (Day 2, mocked): `propose_allocation` with a bogus item ID rejects (via `resolveItems`' throw becoming a rejected promise) and `get_allocation_status` afterward still shows `status: "setup"`. Duplicate-ID rejection is covered at the validator level by `src/validation.test.ts`, not re-tested at the tool layer.
- [x] AC-5: Test over-budget, buffer breach, missing must-have, vetoed item, and unmet fairness constraints separately and together. — Verified 2026-08-27 (Day 1) at the validator level (`src/validation.test.ts`, all five violation codes individually) and 2026-08-27 (Day 2) at the tool layer (`propose_allocation` with a missing must-have returns the violation and leaves the plan in review, not approved).
- [x] AC-6: Change a hard constraint after approval and verify approval clears and lock disappears. — Verified 2026-08-27 (Day 2, mocked): after Approve, editing a constraint (via the UI, the only legitimate path per the spec) returns status to review and unregisters `lock_allocation`.
- [x] AC-8: Attempt to call a stale lock tool after rejection and verify finalization cannot occur. — Verified 2026-08-28 (Day 4): a `lock_allocation` reference captured before a rejection, then invoked after, rejects with "currently valid approved" and leaves status at `setup` — the store's own guard, not just unregistration, is what makes this safe.
- [ ] AC-9: Trigger a state change while a tool is in flight and verify the execution completes or cancels cleanly. — Not yet covered; deferred, see Day 2 implementation notes in the spec.
- [x] AC-10: Run with `document.modelContext` absent and verify no uncaught errors and a usable human UI. — Verified 2026-08-27 (Day 1): the dev browser has no `document.modelContext`; the compatibility notice renders, and the rest of the workspace (travelers, constraints, catalog) is fully interactive with zero console errors.
- [x] Responsive (partial): Verify the desktop workspace and narrow mobile stack remain readable and operable. — Verified 2026-08-27 (Day 1) at 375px: no horizontal overflow (`document.body.scrollWidth === innerWidth`), full content still renders, zero console errors. Only checked programmatically (no screenshot capability in this environment) — a visual pass is still worth a human glance before submission.
- [ ] Empty/error presentation: Verify no matching items and invalid allocation states have explicit, actionable messages.
- [ ] Reload: Verify reset behavior is clear and does not imply persistence.

## Access-role / nav-visibility matrix

| Role | Nav item visible? | Page content behaves as? |
|---|---|---|
| Public visitor | Root workspace is directly visible | Full demo access; human approval action available |
| Authenticated role | Not applicable | Authentication is out of scope |

## Sign-off

- [ ] Every item above checked off by: __________, date: __________
