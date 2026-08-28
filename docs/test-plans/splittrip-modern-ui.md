# Test plan: SplitTrip modern UI

## Golden path

- [x] AC-1: Load desktop setup and visually confirm hero, scenarios, progress, travelers, planning canvas, and review rail have distinct hierarchy.
- [x] AC-2: Expand/edit buffer, must-haves, vetoes, and preferences by keyboard and confirm authoritative state updates.
- [x] AC-3: Search/filter candidates, inspect state badges and prices, and trigger the actionable no-results state.
- [x] AC-4: Run setup → proposal → approve → lock and confirm progress/review/budget visuals match every state.
- [x] AC-5: Open developer evidence and confirm tools, trace, and evaluation are present but secondary.
- [x] AC-6: Verify desktop and 375px widths have no page overflow and maintain readable, touch-friendly controls.
- [x] AC-7: Run tests, typecheck, production build, and real WebMCP golden path.

## Edge cases

- [x] WebMCP-unavailable and registration-error notices remain legible without breaking the branded shell.
- [x] Invalid/revision-required proposal states retain actionable violation messages.
- [x] Dark mode keeps text, cards, badges, and focus states legible.
- [x] Locked state disables editing while keeping the final allocation readable.

## Access-role / nav-visibility matrix

| Role | Nav item visible? | Page content behaves as? |
|---|---|---|
| Public visitor | Root workspace is directly visible | Full demo access with human-only approval action |
| Authenticated role | Not applicable | Authentication is out of scope |

## Sign-off

- [x] Every item above checked off by: Codex verification pass, 2026-08-28
