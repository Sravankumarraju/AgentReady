# Test plan: SplitTrip MVP

## Golden path

- [x] AC-1: Load the root route and verify three travelers, contributions, pooled cap, buffer, constraint controls, and candidate items are visible. — Verified 2026-08-27 (Day 1): Maya/Alex/Sam with contributions, $1700 pooled budget, buffer input, must-have/veto/preference checkbox groups, and the 14-item catalog all render.
- [x] AC-2 (partial): Change a preference or buffer and verify summaries reflect the same value. — Verified 2026-08-27 (Day 1): editing the buffer input and toggling a constraint checkbox both update the visible "available to spend" summary live. `get_trip_context` itself doesn't exist yet — it's a Day 2 WebMCP tool; this item stays open until that tool is wired and can be inspected directly.
- [ ] AC-3: With no proposal, inspect tools and verify only context/status/proposal tools are available.
- [ ] AC-4: Submit a valid proposal and verify calculated totals, validation result, rationale, UI state, and tool trace.
- [ ] AC-6: Reject the proposal, submit a complete revision, and verify the previous allocation is replaced.
- [ ] AC-7: Approve a valid revision and verify `lock_allocation` appears only after the click.
- [ ] AC-8: Lock the approved plan and verify it becomes immutable and mutation tools disappear.
- [ ] AC-9: Observe the tool inspector through every state transition and verify it matches the expected lifecycle.
- [ ] AC-11: Load recorded evaluation results and verify every number is linked to a scenario, schema version, and trial count.
- [ ] AC-12: Complete the golden path on the deployed HTTPS URL in ChatGPT's in-app browser and supported Chrome.

## Edge cases

- [ ] AC-4: Unknown and duplicate item IDs return structured validation errors without corrupting current state.
- [ ] AC-5: Test over-budget, buffer breach, missing must-have, vetoed item, and unmet fairness constraints separately and together.
- [ ] AC-6: Change a hard constraint after approval and verify approval clears and lock disappears.
- [ ] AC-8: Attempt to call a stale lock tool after rejection and verify finalization cannot occur.
- [ ] AC-9: Trigger a state change while a tool is in flight and verify the execution completes or cancels cleanly.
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
