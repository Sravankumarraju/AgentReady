# Specification: SplitTrip MVP

## Summary

Build a complete, public, single-page WebMCP challenge experience where a human defines group-trip constraints and an agent proposes and revises a fair allocation. The app validates hard constraints deterministically, updates visibly whenever tools execute, changes its registered tool set with state, and requires explicit human approval before final locking. A compact evaluation panel supplies credible supporting evidence without claiming autonomous schema self-improvement.

## Acceptance criteria (sharpened)

### AC-1 — Planning context

Given the workspace loads, when the user views the plan, then it shows three named demo travelers with fixed contributions, a pooled budget, an editable buffer, editable must-haves/preferences/vetoes, and a catalog of priced tagged items.

### AC-2 — Shared human-agent state

Given the human changes a constraint, when application state updates, then the visible budget/fairness summary and subsequent WebMCP tool results use the same current typed state.

### AC-3 — Initial tool availability

Given no proposal exists, when WebMCP is available, then `get_trip_context`, `get_allocation_status`, and `propose_allocation` are registered; `revise_allocation` and `lock_allocation` are not.

### AC-4 — Valid proposal

Given the agent submits item IDs and reasoning, when `propose_allocation` executes, then the app rejects unknown or duplicate IDs, calculates totals itself, checks cap/buffer/must-have/veto/fairness constraints, returns a structured result, and visibly renders the proposal and tool trace.

### AC-5 — Invalid proposal

Given a proposed allocation violates one or more hard constraints, when validation runs, then the tool returns specific machine-readable violations, the UI displays them, and `lock_allocation` remains unavailable.

### AC-6 — Human review and revision

Given a proposal exists, when it enters human review, then `propose_allocation` is unavailable and `revise_allocation` is available; when the human rejects it or changes a hard constraint, any prior approval is cleared and the agent can submit a complete replacement allocation.

### AC-7 — Explicit approval gate

Given a valid proposal is awaiting review, when the human clicks Approve, then status becomes `approved` and `lock_allocation` is registered. No annotation is treated as a substitute for this UI action.

### AC-8 — Safe locking

Given and only given a currently valid approved proposal, when the agent calls `lock_allocation`, then status becomes `locked`, the final plan is visibly immutable, and proposal/revision/lock tools are unregistered.

### AC-9 — Reactive tool lifecycle

Given plan state changes, when a tool becomes invalid for that state, then its registration is aborted and the visible tool inspector reflects the current available set without breaking an in-flight execution.

### AC-10 — Compatibility fallback

Given `document.modelContext` is unavailable, when the page loads, then the human UI remains functional and displays a concise WebMCP compatibility notice without throwing runtime errors.

### AC-11 — Evaluation evidence

Given baseline and refined schemas are evaluated, when results are displayed, then the panel identifies schema version, scenario, trial count, task success, hard-constraint violations, invalid calls, human interventions, and total interactions. Results must come from recorded runs and deterministic validators, not fabricated constants presented as live evidence.

### AC-12 — Submission readiness

Given a production build, when deployed to Cloudflare, then the public root URL loads over HTTPS, WebMCP tools work in ChatGPT's in-app browser and supported Chrome, the repository includes a visible open-source license and setup instructions, and the planned demo can be completed in under three minutes.

## High-risk assumptions carried forward

- Three fixed traveler identities and contributions are sufficient; this is accepted for the scope-safe MVP but remains unvalidated with users.
- Reload persistence is excluded; this must be disclosed in the README.
- No supplied visual design exists; responsive and visual quality require browser review before sign-off.
- Cloudflare compatibility with the current WebMCP implementation must be proven early on the deployed origin.

## Files touched

- Existing live knowledge-base files are identified in `docs/impact/splittrip-mvp.md`.
- There are no existing live application files. Project initialization will add the implementation files defined during ticketing.

## Nav wiring

Per `docs/impact/splittrip-mvp.md`, no separate navigation entry or access-control key is required; the public root route is the workspace.

## Shared-state blast radius

The typed plan store, human controls, WebMCP handlers, tool registration, visible trace, and evaluation UI must all share the same state and validator. See `docs/impact/splittrip-mvp.md`.

## Tooling reality

Tier 3 before implementation: no automated tooling exists. Project initialization must add build, lint, unit-test, and browser-test scripts, after which verification should treat the project as Tier 1 and gate on their exit codes.

## Backend contracts relied on

None. The MVP uses local typed state and deterministic validators; no external backend contract is required.

## Sign-off

Status: **APPROVED**

Approved by the project owner on 2026-08-27. Implementation may proceed.

## Implementation notes

### Day 0 — starter scaffold, license, README, WebMCP proof-of-life (2026-08-27)

- No `docs/breakdown/splittrip-mvp.md` (Part C file-liveness table) exists for this project; `docs/impact/splittrip-mvp.md` is the equivalent artifact this project produced instead and was used for the pre-edit liveness check. It confirmed no existing application source exists to conflict with a net-new build.
- No Jira ticket or `## Tickets` section exists (per `docs/grilled/splittrip-mvp.md`, "No Jira issue"). Day 0 of the seven-day sequence in `docs/splittrip-webmcp-plan.md` was treated as the implementation unit in place of a formal ticket.
- Scaffolded from Cloudflare's official WebMCP React starter (`cloudflare/agents`, `examples/webmcp-react`), which already implements the exact imperative `document.modelContext.registerTool` + `AbortController` cleanup lifecycle this spec's AC-9 requires. Kept the starter's demo todo tools functionally intact for Day 0 (proof that WebMCP registration and the compatibility fallback work) rather than building the real domain logic yet; that starts Day 1 and will replace `src/App.tsx`, `src/useTodos.ts`, `src/useWebMCPTools.ts`, `src/schemas.ts`.
- Renamed the package/worker to `splittrip`, replaced the starter's own MIT license file with a fresh one for this project, and wrote a SplitTrip-specific README with setup/dev/test/build/deploy instructions.
- `pnpm install`, `pnpm run build`, and `pnpm run test` (9/9) all pass locally; `pnpm run start` was verified in-browser with no console errors, and the WebMCP-unavailable compatibility notice renders correctly (AC-10) since this dev environment's browser doesn't expose `document.modelContext`.
- Cloudflare deployment completed using an owner-supplied `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` (used only as session environment variables, never written to disk or committed). Live at `https://splittrip.splittrip.workers.dev`, confirmed HTTP 200 and rendering correctly (todo starter UI, WebMCP-unavailable compatibility notice) with no console errors. This confirms the deployed origin serves correctly and falls back gracefully per AC-10, but does **not** yet confirm live tool registration in a WebMCP-capable browser (Chrome 149+ with the WebMCP flag, or ChatGPT's in-app browser) — this environment has no such browser available. The owner should verify actual tool registration on the live URL from a flagged Chrome or ChatGPT's in-app browser before treating Day 0's WebMCP proof-of-life as fully closed.
- Added `.gitignore` (no repository commit previously existed) and `.claude/launch.json` for local Browser-pane preview.
