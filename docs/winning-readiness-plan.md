# SplitTrip winning-readiness plan

This backlog converts the 2026-08-31 judge review into concrete submission actions. The demo video is owner-managed and is intentionally tracked separately from engineering work.

## P0 — credibility blockers

- [x] Publish a live HTTPS app and public source repository.
- [x] Expose state-aware WebMCP tools from the same page and shared store as the human UI.
- [x] Enforce a realistic plan invariant: every valid allocation contains exactly one lodging.
- [x] Make the simulated run pause for a real human Approve click before the agent can lock.
- [x] Tell agents the lodging rule in `get_trip_context` and tool descriptions.
- [x] Add automated coverage for the invariant and consent gate.
- [x] Re-run tests, type checking, production build, and a real-browser golden path.
- [x] Record the new verification evidence.

## P1 — strongest judging gains

- [x] Replace group-level-only preference coverage with per-traveler preferences.
- [x] Show a fairness breakdown by traveler, including each person&apos;s represented choices.
- [x] Add a unanimous group approval model instead of one generic approval click.
- [x] Add itinerary dependencies: transport compatibility, date/time conflicts, capacity, and location feasibility.
- [ ] Record real ChatGPT/WebMCP evaluation runs rather than only scripted strategies. Attempted in two clients and blocked by unavailable callable capability; see `docs/evidence/real-agent-evaluation-2026-08-31.md`.
- [x] Compare success, constraint violations, human corrections, and interaction count across baseline and refined scripted tools.
- [x] Add a durable share/export path so the agreed plan survives reload and can be reviewed by the group.
- [x] Clarify the product name/value proposition so “SplitTrip” is not mistaken for expense settlement.

## P2 — submission polish and trust

- [x] Add maximum array/item-ID lengths and keep side effects explicit in every tool schema.
- [x] Add GitHub repository description, live website, and topics (`webmcp`, `cloudflare-workers`, `react`, `human-in-the-loop`).
- [x] Tighten the Devpost narrative around the differentiator: consent-bound agent finalization, not generic itinerary generation.
- [x] Capture screenshots showing tool discovery before and after human approval.
- [ ] Run a final accessibility, mobile-layout, console-error, and performance pass. Console and rendered-flow checks passed; true mobile viewport and Lighthouse remain blocked in the available browser client.
- [ ] Verify the public deployment immediately before submission.

## Owner-managed submission item

- [ ] Publish a public, narrated YouTube demo under three minutes and add its URL to `docs/submission.md` and Devpost.
- [ ] In the video, show: context discovery, a realistic proposal, the unavailable lock tool, the human Approve click, tool re-registration, and final agent lock.
