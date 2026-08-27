# Grilled requirements: SplitTrip MVP

## Story reference

No Jira issue. Source is the owner-provided `splittrip-webmcp-plan.md`, reviewed in this task on 2026-08-27.

## Visual reference analysis

No exported mockup or inspectable design file was provided. The source contains text and code only, so layout, responsive behavior, loading presentation, and visual hierarchy remain design decisions to verify in-browser.

## Journey reference

This feature is the complete multi-state group allocation flow documented in `docs/journeys/splittrip-allocation.md`.

## Interview log

| Question / decision | Answer | Grounding |
|---|---|---|
| Should the repository pivot from AgentReady to SplitTrip and incorporate the review recommendations? | Yes; proceed. | OWNER-CONFIRMED by the requester in this task, 2026-08-27. |
| Should the concept emphasize human-agent trip negotiation rather than claim autonomous schema self-improvement? | Yes; apply the recommended enhancement. | OWNER-CONFIRMED by the requester in this task, 2026-08-27. |
| What participant scope should be used after the requester asked to proceed without further clarification? | Three fixed demo travelers; editable trip constraints/preferences; no auth or multi-user persistence. | Explicit implementation assumption announced before proceeding. |
| How is finalization authorized? | A human approves in the visible UI; only then is `lock_allocation` registered. | Owner-approved review recommendation. |
| What is the schema-evaluation feature's role? | Supporting technical evidence, not the product's primary promise. | Owner-approved review recommendation. |

## High-risk assumptions

- HIGH-RISK-ASSUMPTION: The three traveler identities and contributions are fixed demo data while must-haves, preferences, vetoes, budget buffer, and candidate selections can change — no specific editing matrix was confirmed.
- HIGH-RISK-ASSUMPTION: Local in-memory state is sufficient for the challenge demo; reload persistence is not required.
- HIGH-RISK-ASSUMPTION: A polished single-page desktop-first workspace with a usable mobile stack is acceptable without a supplied visual design.
- HIGH-RISK-ASSUMPTION: The deployed Cloudflare starter supports the current WebMCP API and required origin isolation without additional infrastructure.
