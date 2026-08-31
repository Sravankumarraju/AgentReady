# Test plan: winning-readiness P0

## Golden path

- [x] AC-3: Run the refined strategy for every evaluation scenario/order and confirm every refined trial succeeds.
- [x] AC-4: Inspect `get_trip_context` and confirm `planningRules.lodging` says exactly one is required.
- [x] AC-5: Start a simulated run and confirm it pauses on a valid proposal with the real Approve button visible.
- [x] AC-6: Click Approve and confirm the agent simulation then locks the allocation.

## Edge cases

- [x] AC-1: Validate a proposal with no lodging and confirm `missing_lodging`.
- [x] AC-2: Validate a proposal with two lodgings and confirm `multiple_lodgings` plus both IDs.
- [x] AC-5: Reject the waiting simulated proposal and confirm the run cancels without locking.
- [x] AC-7: Confirm schemas reject overlong item IDs and oversized item arrays.

## Access-role / nav-visibility matrix

| Role | Nav item visible? | Page behavior |
|---|---|---|
| Public human | N/A — single public route | Can set constraints, review, approve/reject, and use the page without WebMCP. |
| Browser agent | N/A — tool discovery | Can propose/revise; cannot approve; lock appears only after human approval. |

## Sign-off

- [x] Every item above checked off by Codex verification, date: 2026-08-31

