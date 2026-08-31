# Spec: traveler fairness and group consent

## Summary

Strengthen SplitTrip’s central claim by showing whose preferences a proposal represents and by requiring a visible, unanimous human consent checklist before `lock_allocation` exists. Shared nice-to-haves remain supported, while a plan is fair only when every traveler with preferences receives at least one selected choice.

## Sign-off reference

Approved by the repository owner in this Codex task on 2026-08-31: “Yes and start working next tasks,” immediately after receiving the ordered next-task list containing per-traveler fairness and an individual/group approval model. The exact thresholds below remain explicitly accepted high-risk assumptions rather than being mislabeled as owner-confirmed.

## Tickets

- P1-1: Add traveler preference profiles, per-traveler fairness calculation, agent context, strategy support, and tests.
- P1-2: Add the visible fairness breakdown to the crew/health/final-summary UI.
- P1-3: Replace generic approval with a three-traveler consent checklist, status-aware lock registration, and tests.
- P1-4: Update the journey, help copy, winning backlog, and verification evidence.

## Acceptance criteria (sharpened)

- AC-1: Given travelers with stated preferences, when an allocation is validated, then the result reports each traveler’s included/total preferences and whether that traveler is represented.
- AC-2: Given any traveler with stated preferences has zero selected preferences, when validation runs, then the proposal is invalid with an `unrepresented_traveler` violation naming that traveler.
- AC-3: Given feasible constraints, when the refined strategy proposes a plan, then it prioritizes at least one non-vetoed preference per traveler before shared preferences and optional items.
- AC-4: Given the workspace or agent reads trip context, then each traveler’s preference IDs and the per-traveler representation rule are visible.
- AC-5: Given a valid proposal, when fewer than all travelers have recorded approval, then status remains `review` and `lock_allocation` is absent.
- AC-6: Given a valid proposal, when each traveler’s approval is recorded through the human UI, then status becomes `approved` and `lock_allocation` appears.
- AC-7: Given a proposal is revised, rejected, or its constraints change, then every recorded traveler approval is cleared immediately.
- AC-8: Given the approval checklist is displayed, then the UI states that it is a demo consent record and not authenticated identity verification.
- AC-9: Given the simulated run reaches review, then it waits until all three human approval controls are used before locking.

## High-risk assumptions carried forward

- Individual representation threshold is one selected preference per traveler.
- Approval threshold is unanimous.
- Traveler preferences are fixed fixture data for the demo.

These are intentionally visible and accepted for this challenge slice; later product work can make thresholds and profiles configurable.

## Files touched

See the LIVE rows in `docs/impact/traveler-fairness-consent.md`.

## Nav wiring

No navigation or access-control changes.

## Shared-state blast radius

`approvedTravelerIds` becomes part of the shared state returned by allocation status. Proposal/revision/constraint transitions clear it; status and WebMCP registration continue deriving from the same store.

## Tooling reality

Tier 1. The repository has Vitest and production build scripts plus the installed TypeScript compiler. No lint script exists.

## Backend contracts relied on

None. This is local deterministic state with no backend.

## Implementation notes

- Fairness preserves the existing 50% shared-preference threshold and additionally requires at least one included stated preference for every traveler.
- The fairness card names each traveler's included and omitted choices, making compromises inspectable rather than reducing them to a score.
- Approval is unanimous across Maya, Alex, and Sam. `lock_allocation` remains unregistered until all three named demo approvals exist.
- Any revision, rejection, or constraint edit clears the approval set.
- The approval panel explicitly states that this is an unauthenticated demo consent record, not identity verification.
