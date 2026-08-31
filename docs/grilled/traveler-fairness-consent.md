# Grilled requirements: traveler fairness and group consent

## Story reference

No Jira story. Owner instruction in this Codex task on 2026-08-31: “Yes and start working next tasks,” referring to the ordered winning-readiness backlog.

## Visual reference analysis

No new visual reference was supplied. The implementation extends the live travel-crew, proposal-review, and plan-health cards without introducing another page or visual system.

## Journey reference

This is part of `docs/journeys/splittrip-allocation.md`: it changes how a fair proposal is judged and how review advances to agent-lockable approval.

## Interview log

- Replace aggregate-only fairness with named traveler preferences and a visible per-traveler breakdown. **OWNER-CONFIRMED** by the owner’s approval to begin the next ordered backlog task.
- Replace one generic approval with a group approval model. **OWNER-CONFIRMED** by the same instruction.
- Preserve the current shared preference constraint as a separate group-level target instead of deleting it, so presets and existing agent instructions remain compatible.
- Keep all consent actions human-only; WebMCP tools may read approval progress but may not record an approval.
- State plainly that the checklist is a demo consent record, not authenticated identity verification, because the MVP has no authentication.

## High-risk assumptions

- HIGH-RISK-ASSUMPTION: individual fairness requires at least one selected preference for every traveler who has stated preferences.
- HIGH-RISK-ASSUMPTION: approval is unanimous (three of three) rather than majority or configurable threshold.
- HIGH-RISK-ASSUMPTION: traveler preference profiles are fixed demo data; editing those profiles is deferred.

