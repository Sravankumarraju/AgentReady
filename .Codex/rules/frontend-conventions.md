# SplitTrip — Frontend conventions

## Page/module convention

Use page-level composition under `src/pages/` and reusable planner UI under `src/components/`. The public root route opens the SplitTrip workspace. Source: `CONTEXT.md`.

## Nav / access-control pattern

The MVP has one public route and no role gating. Finalization still requires a distinct human approval control. Source: `CONTEXT.md`.

## Cross-page / state handoff

Use one shared typed client store for setup, proposal, approval, tool registration, and the visible trace. Source: `CONTEXT.md`.
