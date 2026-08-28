# Spec: SplitTrip modern UI

## Summary

Rebuild the SplitTrip workspace as a warm premium travel-planning dashboard with strong hierarchy, compact constraints, polished traveler/candidate cards, and a focused review rail. Developer evidence remains available but visually secondary. Existing fixtures, validators, WebMCP tools, state transitions, human approval, and lock behavior remain unchanged.

## Acceptance criteria (sharpened)

### AC-1 — Premium planning hierarchy

Given the root workspace is in setup, when it loads on desktop, then the hero, scenario choice, progress, traveler budget, planning controls, and review rail form a clear hierarchy without a long undifferentiated stack of equal cards.

### AC-2 — Compact constraints

Given the group constraints are editable, when the human reviews or changes them, then buffer, must-haves, vetoes, and preferences remain keyboard-accessible and labeled while avoiding full-page checkbox walls.

### AC-3 — Visual candidate discovery

Given catalog items exist, when the human searches or filters them, then modern compact cards expose category, price, tags, and must-have/preferred/vetoed state; the no-results state remains actionable.

### AC-4 — State-aware review rail

Given the plan moves through setup, review, approved, and locked, when state changes, then proposal, budget, validation, human actions, and progress remain visible and accurate without changing tool-registration behavior.

### AC-5 — Secondary developer evidence

Given technical proof is required for the challenge, when the human opens the evidence section, then registered tools, tool trace, and schema evaluation remain available without dominating the primary planning experience.

### AC-6 — Responsive and accessible

Given desktop and 375px mobile widths, when the workspace is used with mouse, touch, or keyboard, then it has no page-level horizontal overflow, uses semantic headings/landmarks and labeled controls, and preserves visible focus/state indicators.

### AC-7 — Functional preservation

Given the existing automated and WebMCP flows, when the redesign is complete, then all current tests pass and the real propose → human approve → lock journey still works.

## High-risk assumptions carried forward

- Resolved: the owner explicitly chose the recommended warm premium travel-dashboard direction on 2026-08-28.
- Accepted with owner direction: developer evidence stays available but becomes secondary to the travel workflow.
- Existing data and state contracts remain unchanged; no backend or persistence work is included.

## Files touched

Only LIVE files recorded in `docs/impact/splittrip-modern-ui.md`: the workspace composition, its existing planner/review/evidence components, shared styles, and direct workspace tests.

## Nav wiring

No new navigation or access-control wiring is required; the public root route remains the product.

## Shared-state blast radius

The redesign continues to consume `usePlanStore`, `PlanStatus`, WebMCP registration, and `localStorage.theme` exactly as recorded in `docs/impact/splittrip-modern-ui.md`.

## Tooling reality

Tier 1. The project has real `test` and `build` scripts plus TypeScript configuration. Verification gates on Vitest, `tsc --noEmit`, the production build, and real browser checks.

## Backend contracts relied on

None. The app uses local typed fixtures/state and deterministic validators.

## Sign-off

Status: **APPROVED**

Approved by the project owner in Codex on 2026-08-28 by selecting the recommended warm premium travel-dashboard proposal and instructing the redesign to proceed.
