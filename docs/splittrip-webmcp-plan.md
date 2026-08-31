# SplitTrip — winning-scope build plan

## Product promise

SplitTrip turns a group's contributions, must-haves, preferences, and vetoes into a trip everyone can approve. An agent proposes and revises a fair allocation through state-aware WebMCP tools, while humans retain final control.

## MVP scope

- One public responsive planning workspace.
- Three fixed demo travelers with fixed contributions and individual preferences.
- Editable buffer, must-haves, preferences, and vetoes.
- Priced, tagged candidate lodging, activities, food, and transport.
- Deterministic cap, buffer, must-have, veto, shared-preference, and per-traveler representation validation.
- Visible proposal, rationale, violations, tool trace, and registered-tool inspector.
- Explicit unanimous demo-traveler approval before final lock.
- Compact recorded-evaluation comparison as supporting technical evidence.

## WebMCP tools

| Tool | Purpose | Availability |
|---|---|---|
| `get_trip_context` | Return participants, their preferences, contributions, constraints, planning rules, items, buffer, and state | Always |
| `get_allocation_status` | Return proposal, per-traveler fairness, named approval progress, and lock state | Always |
| `propose_allocation` | Submit a complete initial set of item IDs and rationale | No proposal exists or prior proposal was cleared |
| `revise_allocation` | Replace the complete proposed item set and rationale | Proposal exists and is not locked |
| `lock_allocation` | Finalize the currently valid allocation | Only after unanimous traveler approval |

`lock_allocation` does not depend on a non-standard confirmation annotation. Three human approval controls change application state; tool registration follows that state. These controls are a transparent demo checklist, not authenticated identity verification.

## Demo story

1. Show Maya, Alex, and Sam with their contributions and competing preferences.
2. Human sets a $100 buffer, keeps the cabin, and vetoes intense activities.
3. Agent reads context and proposes a plan; cards, totals, fairness, and trace update visibly.
4. Human rejects an expensive activity or changes a constraint; the lock tool remains unavailable.
5. Agent revises the complete allocation.
6. Record Maya, Alex, and Sam’s approvals; the lock tool remains absent at 2/3 and appears live at 3/3.
7. Agent locks the plan.
8. Show concise recorded baseline/refined evaluation evidence.

## Seven-day sequence

| Day | Deliverable |
|---|---|
| 0 | Initialize starter, license, README, Cloudflare deployment, and prove WebMCP on the deployed origin |
| 1 | Typed state, deterministic validators, data fixtures, responsive UI shell |
| 2 | Tool handlers, reactive registration lifecycle, visible tool trace and inspector |
| 3 | Human review/reject/constraint-change/approve/lock flow |
| 4 | Automated unit and browser coverage plus recorded evaluation harness |
| 5 | Real-agent runs in ChatGPT and Chrome; fix failures and record credible metrics |
| 6 | Visual polish, accessibility, README, and sub-three-minute narrated demo |
| 7 | Submission buffer; submit before September 3, 2026 at 1:00 p.m. PDT |

## Cut list

- Authentication and true multi-user collaboration.
- Persistence and saved trips.
- Payments, bookings, or external travel APIs.
- Autonomous schema rewriting or unsupported claims of self-improvement.
- Separate MCP server, security lab, GitHub automation, or general platform features.

## Required artifacts

- Working public HTTPS URL.
- Public source repository with a visible open-source license.
- Setup and testing instructions.
- Public narrated demo video under three minutes.
- Submission text explaining the WebMCP fit, human-agent improvement, implementation, and measured evidence.
