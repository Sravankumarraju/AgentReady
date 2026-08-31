# Spec: final winning readiness

## Summary

Finish SplitTrip’s strongest judge-facing gaps by making itinerary feasibility deterministic and inspectable, making a locked agreement durable and shareable without overstating security, collecting honestly labeled live-agent evidence and screenshots, completing final browser QA, sharpening the “decision coordination, not bill splitting” positioning, and producing a timed narration script under three minutes.

## Sign-off reference

Approved for implementation by the repository owner in this Codex task on 2026-08-31: the owner pasted items 5–12 plus the external tasks and said “start this work finally create script for to create a video under 3 mins.” The detailed mechanics below are explicitly carried as high-risk assumptions where the owner did not prescribe a rule.

## Tickets

- FINAL-1: itinerary metadata, validation, strategy behavior, visible results, WebMCP context, and tests.
- FINAL-2: validated locked-plan local persistence, bounded share-link restoration, export controls, and tests.
- FINAL-3: real-agent trial records, metrics, screenshots, and final browser QA.
- FINAL-4: Devpost/GitHub positioning checklist and final timed video script.

## Acceptance criteria (sharpened)

- AC-1: Every schedulable demo item exposes day, time, duration, location, capacity, and any required transport capability through the human catalog and `get_trip_context`.
- AC-2: A proposal containing overlapping scheduled items on the same day is invalid with a structured `time_conflict` violation naming both items.
- AC-3: A selected item whose capacity is lower than the traveler count is invalid with a structured `insufficient_capacity` violation.
- AC-4: A selected item requiring a transport capability is invalid unless a selected transport item supplies it.
- AC-5: Consecutive scheduled items are invalid when their time gap is shorter than the deterministic travel time between their locations.
- AC-6: The refined strategy produces a valid plan under every feasible evaluation scenario while the UI names feasibility results.
- AC-7: Locking a valid unanimously approved plan stores a versioned snapshot; reloading restores that locked plan after revalidation.
- AC-8: Copying a share link creates a bounded versioned URL payload; opening it restores a read-only locked plan that can be reviewed without local state.
- AC-9: Malformed, unknown-version, oversized, unknown-item, or no-longer-valid snapshots are ignored without crashing or weakening lock rules.
- AC-10: The locked summary offers copy-summary, copy-share-link, and JSON export actions and discloses that sharing is an unauthenticated demo snapshot.
- AC-11: Live-agent trial artifacts record the actual client, prompt, discovered/called tools, success, violations, human corrections, and interaction count. Client names must not be generalized.
- AC-12: Judge screenshots cover setup tools, two-of-three approvals with no lock tool, three-of-three with the lock tool, and the final locked summary.
- AC-13: Final browser QA covers accessibility semantics, keyboard-reachable controls, mobile layout, console errors, and a production performance snapshot.
- AC-14: Current README, submission narrative, evaluation disclosure, and video narration clearly define SplitTrip as consent-bound group-trip decision coordination—not expense settlement—and the spoken script budgets less than three minutes.

## High-risk assumptions carried forward

All assumptions in `docs/grilled/final-winning-readiness.md` remain visible and are accepted for this implementation slice by the owner’s explicit request to start the pasted work. Most importantly, feasibility is deterministic fixture logic, sharing is unauthenticated client-side snapshot transport, and evidence names its real client.

## Files touched

Only LIVE rows in `docs/impact/final-winning-readiness.md`, plus the new imported persistence module and generated evidence/documentation artifacts.

## Nav wiring

No route or access-control change; see the checked checklist in the impact analysis.

## Shared-state blast radius

See `docs/impact/final-winning-readiness.md`. Serialized validation is never trusted; snapshots are decoded, bounded, resolved against fixture IDs, and revalidated.

## Tooling reality

Tier 1: Vitest, TypeScript, and production Vite build tooling are present. No lint script is configured. Browser QA supplements the automated gates.

## Backend contracts relied on

None. There is no backend, booking provider, mapping API, identity system, or database in this MVP.
