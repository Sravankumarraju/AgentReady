# SplitTrip project context

## What this is

SplitTrip is a challenge-focused WebMCP application for negotiating a fair group-trip allocation under a fixed pooled budget. Humans set group constraints, inspect named traveler representation, and record unanimous demo consent; an agent proposes, revises, and locks through state-aware WebMCP tools.

Source: owner-provided SplitTrip plan plus owner approval to apply the review recommendations on 2026-08-27.

## Tech stack

- Frontend: React and TypeScript using the Cloudflare React WebMCP starter.
- Hosting/runtime: Cloudflare Workers.
- WebMCP: imperative `document.modelContext.registerTool` API.
- Verification: deterministic constraint checks plus browser-based agent evaluations.
- No authentication, payments, real bookings, external database, or separate backend in the MVP.

Source: owner-provided plan and approved review scope.

## Tooling reality

Tier 3 at specification time: the repository has no `package.json`, framework configuration, lint configuration, test configuration, or build script. Project initialization must establish Tier 1 build, lint, and test scripts.

Observed in repository on 2026-08-27.

## Deploy mechanism (concrete)

The target is the `splittrip` Cloudflare Worker. Run `pnpm run deploy`, which performs a production Vite build and then `wrangler deploy` from the current working tree. The public URL is `https://splittrip.splittrip.workers.dev`. This is a direct production deployment with no staging tier; verify the public root and WebMCP tool discovery immediately afterward.

## Page/module convention

The MVP is one responsive planning workspace. Page-level composition belongs under `src/pages/`; reusable planner, participant, allocation, tool-trace, and evaluation UI belongs under `src/components/`.

## Nav / access-control pattern

No authentication or role gating. The public root route opens the SplitTrip workspace. Finalization requires a separate approval control for each demo traveler; the UI explicitly says these records are not authenticated identities.

## API convention

MVP state and validation are local and deterministic. WebMCP tools call the same typed application actions used by the human UI. There is no external backend contract.

## Cross-page/state handoff

The MVP is a single-page state machine: setup → agent proposal → group review → revision → unanimous approval → lock. Tool registration follows the current state, and all visible state updates through one shared client store.
