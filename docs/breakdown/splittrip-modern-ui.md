# Design breakdown: SplitTrip modern UI

## What ran, and why

- Part A ran because four screenshots document a substantial multi-section workspace redesign.
- Part B did not run again because `docs/journeys/splittrip-allocation.md` already defines the complete setup-to-lock sequence and remains the source of truth.
- Part C ran as required to confirm the live page, component references, navigation, and shared-state blast radius.

## Part A — Structure

### Component inventory

| Piece | Verdict | Evidence |
|---|---|---|
| App shell/header | VARIANT | `src/pages/SplitTripWorkspace.tsx` owns the only page shell and header. |
| Planning hero/progress/presets | VARIANT | `src/components/DemoCommandCenter.tsx` already owns this responsibility. |
| Traveler contributions | VARIANT | `src/components/TripContextPanel.tsx` already receives real traveler and pooled-budget data. |
| Constraint editing | VARIANT | `src/components/ConstraintsEditor.tsx` is the sole constraint editor and must retain its callbacks/labels. |
| Candidate discovery | VARIANT | `src/components/ItemCatalog.tsx` already owns filtering and constraint-state badges. |
| Proposal and budget review | VARIANT | `ProposalPanel.tsx` and `AllocationSummary.tsx` already read the authoritative proposal/validation state. |
| Developer evidence surface | NEW composition, REUSE content | A secondary evidence section is composed in `SplitTripWorkspace.tsx` while reusing `ToolInspector`, `ToolTracePanel`, and `EvaluationPanel`. |

### Design token mapping

| Observed/desired value | Matches | Note |
|---|---|---|
| Warm canvas and elevated cards | New page-level CSS variables in `src/styles.css` | Existing Kumo surface tokens remain inside controls; new variables provide the branded shell. |
| Indigo primary accent | `--color-kumo-accent` plus branded CSS fallbacks | Used for focus, progress, and primary actions. |
| Coral highlight | New `--splittrip-coral` variable | Decorative/semantic highlight only; not used for low-contrast body copy. |
| Rounded cards and soft shadow | Existing Tailwind radius/shadow utilities | No new component dependency required. |
| Display typography | System sans stack | Avoids an external font/network dependency for the challenge demo. |

### States

| State | Shown in reference? | Notes |
|---|---|---|
| Setup/empty proposal | Yes | Must become concise and action-oriented. |
| Review/invalid/revision | No | Existing components and validator messages remain visible. |
| Approved/locked | No | Progress and review rail must visibly reflect these states. |
| WebMCP unavailable/error | Partially | Preserve the current compatibility/error banner with updated styling. |
| Hover/focus/disabled | No | Add visible focus rings and state-aware card/button styling. |
| Mobile | No | Stack primary canvas, keep controls touch-sized, prevent horizontal overflow. |

### Accessibility requirements

- Preserve one H1, sequential section headings, header/main/footer landmarks, and the ordered planning-progress list.
- Preserve native labels/checkboxes/details controls and keyboard access for filters, presets, and evidence disclosure.
- Ensure indigo/coral decorative colors never become the only state indicator; retain text labels and icons.
- Keep the review rail after the primary planning controls in DOM order even when visually positioned beside them.

### Content — real vs. placeholder

- Traveler names, contributions, budgets, constraints, candidates, proposal state, and evaluation data are real fixture/state content.
- Destination language is demo framing only and must not imply bookings, persistence, or real inventory.

### Responsive breakpoints

- Desktop reference only. Implementation will use the project’s existing responsive conventions: single column below `lg`, two-column planning/review layout at `lg`, and compact card grids from `sm` upward. Browser verification is required at 375px and desktop width.

## Part C — File-liveness & blast radius

### File candidates

| File | Status | Evidence |
|---|---|---|
| `src/pages/SplitTripWorkspace.tsx` | LIVE | `src/App.tsx` imports and renders it; `src/client.tsx` mounts `App`. |
| `src/components/DemoCommandCenter.tsx` | LIVE | Imported and rendered only by the live workspace. |
| `src/components/TripContextPanel.tsx` | LIVE | Imported and rendered only by the live workspace. |
| `src/components/ConstraintsEditor.tsx` | LIVE | Imported and rendered only by the live workspace. |
| `src/components/ItemCatalog.tsx` | LIVE | Imported and rendered only by the live workspace. |
| `src/components/ProposalPanel.tsx` | LIVE | Imported and rendered only by the live workspace. |
| `src/components/AllocationSummary.tsx` | LIVE | Imported and rendered only by the live workspace. |
| `src/components/{ToolInspector,ToolTracePanel,EvaluationPanel}.tsx` | LIVE | Imported by the live workspace; moved only in composition, not behavior. |
| `src/styles.css` | LIVE | Imported by `src/client.tsx`. |
| Backup/old/copy variants | DEAD / none found | Repo-wide suspicious-variant search returned no matches. |

### Nav wiring needed

- [x] New nav entry required? No — the public root route is the product.
- [x] Access-control key required/reused? No — the MVP has no authentication.

### Shared state / handoff blast radius

| Key or param | Other readers/writers | Risk if this feature changes it |
|---|---|---|
| `usePlanStore` plan state | Human controls, proposal UI, WebMCP handlers, trace, tool inspector | Redesign must not fork or duplicate state. |
| `localStorage.theme` | `ModeToggle` only | Theme behavior must survive shell restyling. |
| Plan status | Tool-registration lifecycle and progress/review UI | Visual state must not change registration or approval guards. |

## Referenced by

- Owner-requested SplitTrip modern UI redesign, 2026-08-28.
