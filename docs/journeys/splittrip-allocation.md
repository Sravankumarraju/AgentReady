# Journey: SplitTrip group allocation

## What this journey accomplishes

Humans and an agent turn fixed contributions, individual/shared preferences, must-haves, vetoes, and a budget buffer into a valid allocation the group unanimously approves and the agent then locks.

## Steps

| # | Screen/state | Trigger to next | Data carried forward |
|---|---|---|---|
| 1 | Setup workspace with three travelers and candidate items | Human edits constraints or asks the agent to plan | Contributions, traveler preferences, pooled cap, buffer, must-haves, shared preferences, vetoes, items |
| 2 | Agent planning / proposal | Agent calls `get_trip_context`, then `propose_allocation` | Proposed item IDs, reasoning, validation results |
| 3 | Group review | Humans record each traveler’s approval, reject, or change a constraint | Current proposal, per-traveler fairness, and named approval progress |
| 4 | Revision required | Agent calls `revise_allocation` | Replacement item IDs, reasoning, validation results |
| 5 | Unanimously approved and valid | The final traveler approval is recorded; `lock_allocation` becomes registered | Three named approvals and valid allocation |
| 6 | Locked | Agent calls `lock_allocation` | Immutable final allocation, final totals, and versioned snapshot |
| 7 | Review elsewhere | Human reloads, exports, or opens a share link | Revalidated locked plan; shared links are read-only |

## Scenarios

### Scenario: Produce and lock a fair valid allocation

Given the workspace contains three travelers, candidate items, a pooled cap, a buffer, must-haves, preferences, and vetoes
When the agent reads the trip context and proposes an allocation satisfying every hard constraint
Then the proposal and rationale appear visibly, the budget and fairness summaries update, and the plan enters human review

Given a valid proposal is in group review
When fewer than all travelers have recorded approval
Then the plan remains in review and `lock_allocation` stays unavailable

Given a valid proposal is in group review
When the final traveler’s approval is recorded
Then the plan status becomes approved and `lock_allocation` becomes available

Given a valid plan is approved
When the agent calls `lock_allocation`
Then the plan becomes locked, final totals remain visible, and proposal/revision tools are unavailable

### Scenario: Reject and revise a proposal

Given a proposal is in human review
When the human rejects it or changes a constraint
Then `lock_allocation` is unavailable and the UI explains why revision is required

Given revision is required
When the agent submits a replacement allocation satisfying the current constraints
Then the previous proposal is replaced, validation is recalculated, and the new proposal returns to human review

### Scenario: Prevent an invalid proposal

Given the agent submits an allocation over budget, inside the protected buffer, missing a must-have, or containing a vetoed item
When `propose_allocation` or `revise_allocation` validates the request
Then the action returns structured constraint violations, no approval is granted, and the UI makes each violation visible

Given selected itinerary items overlap, exceed capacity, require unavailable transport, or cannot be reached in time
When the proposal is validated
Then the action returns the corresponding structured feasibility violation and cannot be approved

### Scenario: Prevent premature lock

Given a proposal is valid but does not have every traveler approval
When the agent inspects available tools
Then `lock_allocation` is absent

Given a human rejects an approved proposal or changes a hard constraint before lock
When the state changes
Then every traveler approval is cleared and `lock_allocation` is immediately unregistered

### Scenario: WebMCP is unavailable

Given the browser does not expose `document.modelContext`
When the workspace loads
Then the human planning UI remains usable and a clear compatibility notice explains that agent tools are unavailable

### Scenario: Persist and review a locked agreement

Given a valid plan has unanimous approval and is locked
When the planner reloads the page
Then the versioned snapshot is revalidated against current fixtures and the same locked plan is restored

Given a valid locked plan
When the planner copies its review link and another browser opens it without local state
Then the locked snapshot is shown read-only with copy and JSON export controls

Given a share payload is malformed, oversized, from an unknown version, references unknown items, or no longer validates
When the application starts
Then it fails closed to a fresh plan and does not treat the payload as an agreement

## Referenced by

- SplitTrip MVP (owner-provided challenge build plan)
- Traveler fairness and group consent (owner-requested winning-readiness task, 2026-08-31)

## Open questions

- HIGH-RISK-ASSUMPTION (resolved 2026-08-31): only unanimously locked fixture plans persist; drafts remain intentionally local to the current page session.
- HIGH-RISK-ASSUMPTION: Three fixed traveler profiles are sufficient to demonstrate group fairness.
