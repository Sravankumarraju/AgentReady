# Grilled requirements: final winning readiness

## Story reference

Owner request in this Codex task on 2026-08-31: complete the remaining judging work and product improvements, then create a final narrated video script under three minutes. No Jira issue is attached.

## Visual reference analysis

No new design reference was supplied. The existing live production workspace is the behavior and visual baseline. New controls must reuse its cards, buttons, banners, typography, responsive grid, and disclosure patterns.

## Journey reference

This extends the existing `docs/journeys/splittrip-allocation.md` flow: constraints → proposal → group review → unanimous approval → lock → durable review/share. Reload and shared-link entry are real additional branches, so that journey must be updated.

## Interview log

- Q: Which remaining work should start? A: The owner pasted the complete high-value judging, product-improvement, QA, external-task, and video-script backlog and said “start this work finally create script for to create a video under 3 mins.” OWNER-CONFIRMED scope.
- Q: Is SplitTrip an expense-settlement product? A: The requested positioning explicitly says to clarify that it is group-trip decision-making, not expense settlement. OWNER-CONFIRMED.
- Q: Must the resulting video fit the challenge limit? A: Yes, under three minutes. OWNER-CONFIRMED.

## High-risk assumptions

- HIGH-RISK-ASSUMPTION: feasibility uses deterministic fixture metadata rather than live booking, mapping, or transport APIs; the MVP has no backend and the owner did not specify providers.
- HIGH-RISK-ASSUMPTION: a time conflict means overlapping scheduled intervals on the same trip day.
- HIGH-RISK-ASSUMPTION: capacity must accommodate all three demo travelers.
- HIGH-RISK-ASSUMPTION: transport compatibility is expressed as required catalog transport tags; location feasibility uses a small documented travel-time matrix.
- HIGH-RISK-ASSUMPTION: only locked plans persist; a versioned, bounded URL payload provides read-only sharing without accounts or a database.
- HIGH-RISK-ASSUMPTION: local persistence and share links contain only public demo fixture data and therefore do not require encryption.
- HIGH-RISK-ASSUMPTION: real-agent evidence will name the actual client used. Codex/browser trials are not labeled ChatGPT trials; ChatGPT-specific evidence remains pending unless ChatGPT is actually exercised.
- HIGH-RISK-ASSUMPTION: the existing visual system remains unchanged apart from compact feasibility/share evidence additions.
