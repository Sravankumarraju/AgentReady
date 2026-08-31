# Grilled requirements: winning-readiness P0

## Source and owner confirmation

The 2026-08-31 judge audit found two credibility blockers: allocations could include multiple lodgings, and the scripted demo invoked the human approval action itself. The owner then instructed: “Video part i will do, now prepare the to do list to complete all actions to get winning. and start building.” This is the approval source for the P0 remediation below.

## Interview log

- Product problem: strengthen the submission's realism and human-agent consent boundary.
- Realistic invariant: exactly one lodging is required in every valid allocation. Transport, food, and activities may coexist. **OWNER-CONFIRMED** by the owner’s instruction to start implementing the reported judge gaps on 2026-08-31.
- Consent boundary: simulation may call agent-facing proposal and lock actions, but it must pause until a person clicks the existing Approve control. **OWNER-CONFIRMED** by `CONTEXT.md` and the owner’s instruction on 2026-08-31.
- Video production remains outside this implementation and is owned by the user.

## Visual reference analysis

No new visual reference was supplied. The change reuses the current proposal approval control, validation messages, constraint panel, and simulation status region; no new page or visual system is required.

## Acceptance direction

- A zero-lodging proposal is invalid and explains the missing lodging.
- A multiple-lodging proposal is invalid and identifies the conflicting lodging IDs.
- A one-lodging proposal can be valid when all other existing constraints pass.
- The refined strategy always selects one lodging when a non-vetoed option fits and never selects a second.
- `get_trip_context` exposes the rule to an agent before it proposes.
- The scripted run stops at human review and never calls `approveProposal`.
- After the real UI approval changes status to `approved`, the simulation calls `lockAllocation` and completes.

## High-risk assumptions

- None for P0. Per-traveler fairness, multi-user approval, persistence, and itinerary dependencies are intentionally deferred to P1 and remain visible in `docs/winning-readiness-plan.md`.

