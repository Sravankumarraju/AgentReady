# Spec: winning-readiness P0

## Summary

Make SplitTrip judge-credible by enforcing exactly one lodging in every valid plan and by ensuring the demo simulation cannot impersonate human approval. The agent still proposes and locks through shared application actions, while the person retains the only path to approval.

## Sign-off reference

Approved by the repository owner in this Codex task on 2026-08-31: “prepare the to do list to complete all actions to get winning. and start building.” This approval follows the preceding judge report that explicitly identified multiple lodging and automated simulated approval as blockers.

## Tickets

- P0-1: Add the exactly-one-lodging rule to validation, strategies, agent context, UI copy, and tests.
- P0-2: Remove simulated approval, pause at review, resume lock only after actual approved state, and test the sequence.
- P0-3: Harden allocation inputs with bounded item IDs and list length.

## Acceptance criteria (sharpened)

- AC-1: Given a proposal with no lodging, when it is validated, then it is invalid with a `missing_lodging` violation.
- AC-2: Given a proposal with multiple lodgings, when it is validated, then it is invalid with a `multiple_lodgings` violation naming the conflicting IDs.
- AC-3: Given current constraints and available catalog items, when the refined strategy creates a proposal, then it selects exactly one non-vetoed lodging and satisfies the existing constraints when feasible.
- AC-4: Given an agent reads trip context, then it receives the exactly-one-lodging rule before proposing.
- AC-5: Given a simulated run reaches a valid proposal, then it remains in human review and never invokes `approveProposal`.
- AC-6: Given the person clicks Approve during that run, when status becomes approved, then the simulation invokes `lockAllocation` and completes.
- AC-7: Given allocation tool input, then item IDs and the item list are length-bounded.

## High-risk assumptions carried forward

None for P0. Deferred judging enhancements are explicitly tracked in `docs/winning-readiness-plan.md`.

## Files touched

See the LIVE rows in `docs/impact/winning-readiness-p0.md`.

## Nav wiring

No navigation or access-control changes.

## Shared-state blast radius

The status transition remains `setup → review → approved → locked`; only the scripted bypass of `review → approved` is removed.

## Tooling reality

Tier 1. `package.json` provides `test` and `build`; TypeScript checking is available through the installed compiler. The repository has no lint script.

## Backend contracts relied on

None. State and validation are local and deterministic.

## Implementation notes

- The simulation observes the shared `PlanStatus` and records whether a proposal reached review, so both normal rejection and a fast rejection before the waiting caption cancel safely.
- Input bounds were included in this P0 because they are a small, directly related WebMCP hardening change.
