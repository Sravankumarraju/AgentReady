# Grilled requirements: SplitTrip modern UI redesign

## Story reference

Owner request in Codex on 2026-08-28 with four screenshots of the current/earlier SplitTrip workspace. No Jira issue.

## Visual reference analysis

- The desktop experience is a single long column of large white outlined panels on a pale gray background. Nearly every section has equal visual weight, so the planning journey has no clear focal point.
- Traveler data is presented as generic bordered rows. Contribution amounts, pooled budget, and fairness have little visual storytelling despite being core to the product.
- Constraints expose every item and tag as long native checkbox lists. The controls consume multiple viewports, create large unused horizontal areas, and make selected state difficult to scan.
- Candidate items are text-only rows grouped by category. There is no travel imagery, editorial hierarchy, compact summary, or strong selected/blocked/preferred treatment.
- Budget, proposal, registered tools, tool trace, and schema evaluation are all rendered as similar cards. Developer evidence competes with the primary traveler workflow.
- The screenshots show setup and empty-proposal/tool-trace states. They do not show review, invalid, approved, locked, dark-mode, hover/focus, or mobile states.
- The wide desktop viewport suggests a two- or three-region dashboard would use space better than the current single column. Exact spacing tokens cannot be inferred from screenshots alone.

## Journey reference

`docs/journeys/splittrip-allocation.md` — redesign must preserve setup → agent proposal → human review/revision → approval → lock and the human-only approval gate.

## Design diff & decisions

| Difference | Desired redesign | Current page | Requester's decision |
|---|---|---|---|
| Product hierarchy | Travel-planning experience first | Form and technical evidence have similar weight | OWNER-CONFIRMED: current UI is unacceptable and must become modern |
| Constraint editing | Compact, scannable selection controls | Long checkbox lists | OWNER-CONFIRMED: current presentation should be replaced |
| Candidate discovery | Visual, modern cards with clear state | Text-only bordered rows | OWNER-CONFIRMED: modern web design requested |
| Technical evidence | Secondary developer/evidence surface | Inline in primary flow | HIGH-RISK-ASSUMPTION: move behind a dedicated secondary tab/drawer |
| Visual direction | Warm premium travel product or dark AI console | Neutral component-library default | OWNER-CONFIRMED 2026-08-28: warm premium travel dashboard |

## Interview log

1. Asked: choose the visual direction — warm premium travel dashboard (recommended) or dark futuristic AI console. Answer: "Yes", confirming the recommended warm premium direction in the immediately preceding question.

## High-risk assumptions

- OWNER-CONFIRMED through approval of the recommended direction: developer evidence remains available but is visually secondary to the travel-planning canvas.
- HIGH-RISK-ASSUMPTION: Existing data, WebMCP tools, validation rules, and state transitions remain unchanged; this is an experience redesign rather than a domain rewrite.
