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

### Day 1 — typed state, deterministic validators, data fixtures, responsive UI shell (2026-08-27)

- Design decision (fills the "no specific editing matrix was confirmed" HIGH-RISK-ASSUMPTION in `docs/grilled/splittrip-mvp.md`): constraints are group-level, not per-traveler, matching CONTEXT.md's "a human sets group constraints." Must-haves and preferences are specific item IDs; vetoes support both specific item IDs and tags (so "vetoes intense activities" from the demo story works without picking every intense-tagged item by hand).
- Design decision: "fairness" (the plan's fifth deterministic check, alongside cap/buffer/must-have/veto) is defined as preference coverage — at least `FAIRNESS_MIN_COVERAGE` (50%) of the group's stated `preferredItemIds` must appear in the allocation. Zero stated preferences trivially satisfies fairness. This is a concrete, testable interpretation filling a gap the spec left open; see `src/fixtures.ts` and `src/validation.ts`.
- Design decision: "cap" and "buffer" are two distinct violation codes (`over_cap` when the total exceeds the entire pooled budget; `buffer_violated` when it stays under the pooled budget but eats into the protected buffer), so the plan's five named checks map to five distinct, independently testable codes.
- Per `CONTEXT.md`'s API convention ("WebMCP tools call the same typed application actions used by the human UI"), `src/usePlanStore.ts` implements the complete state machine now (`proposeAllocation`, `reviseAllocation`, `approveProposal`, `rejectProposal`, `lockAllocation`, `updateConstraints`) even though Day 2 is what exposes `proposeAllocation`/`reviseAllocation`/`lockAllocation` as registered WebMCP tools. Per the spec, only constraint edits and Approve/Reject are legitimate human-UI actions — there is deliberately no UI affordance to submit a proposal by hand, so the store's propose/revise/lock paths are exercised by `src/usePlanStore.test.ts` rather than through the UI, and the Day 1 UI shell correctly shows the AC-3 "no proposal" state until Day 2 wires an agent to it.
- Replaced the Day 0 starter's todo demo (`src/App.tsx`, `useTodos.ts`, `schemas.ts`, `useWebMCPTools.ts`) with SplitTrip's domain model and UI shell; see `docs/impact/splittrip-mvp.md` for the full file-liveness update.
- `pnpm run build`, `pnpm exec tsc --noEmit`, and `pnpm run test` (28/28 across `validation.test.ts`, `usePlanStore.test.ts`, `pages/SplitTripWorkspace.test.tsx`) all pass. Verified interactively in-browser via the dev server: default constraint checkbox counts match the fixtures exactly (1 must-have, 1 vetoed tag, 3 preferences), toggling a checkbox and editing the buffer both update the visible budget summary live with no console errors, and the AC-10 compatibility notice renders correctly.
- `useWebMCPSupport` (inlined in `SplitTripWorkspace.tsx`) only detects `document.modelContext` presence for the AC-10 notice; it registers zero tools. Day 2 adds the real `propose_allocation`/`revise_allocation`/`get_trip_context`/`get_allocation_status`/`lock_allocation` WebMCP tool registrations, reactive to `state.status`, calling the store actions built in this ticket.

### Day 2 — tool handlers, reactive registration lifecycle, visible tool trace and inspector (2026-08-27)

- Implements all five WebMCP tools from `docs/splittrip-webmcp-plan.md`'s table in `src/useWebMCPTools.ts`: `get_trip_context` and `get_allocation_status` (always registered, read-only), `propose_allocation` (only when `status === "setup"`), `revise_allocation` (when `status === "review"` **or** `"approved"` — the plan table gates it on "not locked", not "review only"; confirmed against the plan and journey docs during code review and kept as specified), and `lock_allocation` (only when `status === "approved"`, i.e. after the human's Approve click — never itself grantable by a tool call). Every handler calls the exact same `usePlanStore` actions Day 1 built; `updateConstraints` and `approveProposal`/`rejectProposal` are deliberately never exposed as tools, keeping constraint edits and the approval gate human-only per the spec.
- The registration effect depends only on `state.status` (not the whole state object), so it re-runs — aborting the previous tool set and registering the new one — exactly on status transitions (AC-9), not on every constraint edit or catalog read. This required memoizing `usePlanStore`'s returned `actions` object (`useMemo`) and adding a stable `getState()` accessor, so the effect's dependencies don't spuriously change every render.
- Added `trace: ToolTraceEntry[]` and `registeredTools: string[]` to `PlanState`, and `appendTrace`/`setRegisteredTools` to `PlanActions`, per `.Codex/rules/frontend-conventions.md`'s "one shared typed client store for setup, proposal, approval, tool registration, and the visible trace" — both the tool trace panel and the registered-tool inspector read this shared state rather than local component state.
- Each tool's `execute()` calls the matching store action inside a try/catch, appends a trace entry (args plus result or error message) either way, and re-throws on error — since `execute()`'s contract is `Promise<unknown>`, a synchronous throw from the store action becomes a rejected promise automatically, which is the WebMCP tool contract's actual error channel. This resolves the design risk flagged (and deliberately left open) in the Day 1 code-review addendum without needing a `Result<T,E>` rewrite.
- Recreated `src/schemas.ts` (deleted in Day 1 along with the rest of the todo demo) with zod/mini schemas for the five tools' input args, following the same `parseArgs`/`toJSONSchema` pattern the Day 0 starter used.
- New tests in `src/useWebMCPTools.test.tsx` exercise the full lifecycle against a mocked `document.modelContext` (the same pattern the deleted starter test used): AC-3's initial tool set, AC-4/AC-5's structured valid/invalid results, AC-6's revise-replaces-the-proposal behavior, AC-7's human-only approval gate (`lock_allocation` never appears before an Approve click, even for an already-valid proposal), AC-8's safe lock and post-lock tool narrowing, and unregistration on unmount. One test-writing lesson recorded here: assertions read directly off the tools map right after a `waitFor` on a *different* condition are racy against React's effect flush — assertions that must hold simultaneously were combined into one `waitFor` callback rather than chained as separate synchronous `expect`s.
- `pnpm run build`, `pnpm exec tsc --noEmit`, and `pnpm run test` (41/41, including 12 WebMCP integration tests after the code-review fixes below) all pass. Verified interactively in-browser: the header's WebMCP status indicator, the "no proposal yet" tool trace, and the registered-tool inspector all render correctly with zero console errors. No WebMCP-capable browser (Chrome 149+ with the flag, or ChatGPT's in-app browser) is available in this environment — the `chrome-devtools` MCP server configured in `.mcp.json` specifically for live WebMCP testing could not attach (no Chrome instance running here) — so live tool registration against a real WebMCP client remains unverified by this session and should be checked by the owner before relying on it for the submission demo.
- A code-review pass fixed 5 real issues before this landed: `parseArgs` moved inside the try/catch so schema-validation failures are traced too; `ToolInspector.tsx`'s hand-maintained tool list replaced with a shared `toolNamesForStatus(status)` also used by `buildTools()`; the registration catch path now reports zero registered tools on partial failure instead of leaving stale/inconsistent state; the compatibility banner no longer flickers on every status transition; and a mislabeled test (named for a constraint edit, actually only testing Reject) was renamed and given real coverage. Full detail in `docs/verify/splittrip-mvp-2026-08-27.md`'s Day 2 code review addendum.

### Day 3 — human review/reject/constraint-change/approve/lock flow (2026-08-27)

- The full state machine and its WebMCP wiring were already built in Day 1/Day 2 (a deliberate front-loading decision recorded in the Day 1 notes), so Day 3's remaining work was closing one real gap against `docs/journeys/splittrip-allocation.md`'s "Reject and revise" scenario: "the UI explains why revision is required" after a reject. Before this, the post-reject state (`status: "setup"`, `proposal: null`) rendered the identical generic "No proposal yet" banner as the pristine, never-proposed state — no explanation of *why* there was nothing to show.
- Added `proposalCount: number` to `PlanState` (incremented in `usePlanStore.ts`'s `setProposal`, used by both `proposeAllocation` and `reviseAllocation`), so `AllocationSummary.tsx` can distinguish "nothing proposed yet" (`proposalCount === 0`) from "a proposal existed and was rejected" (`proposalCount > 0`, `validation === null`) and show a distinct "Revision required" banner in the latter case, naming `propose_allocation` as the next step. A new assertion in the existing reject test covers this; `pnpm run test` still 41/41, build/typecheck clean.
- Verified in-browser that the pristine state still shows the plain "No proposal yet" message (not the new "Revision required" one) — confirming `proposalCount` correctly starts at 0 and the two messages don't cross-contaminate.
- **Known limitation, unchanged from Day 0/2**: the actual reject→"Revision required" render (and the rest of the agent-driven flow) is verified via `src/useWebMCPTools.test.tsx`'s mocked `document.modelContext` — real React reconciliation and real Kumo/Tailwind class application, but not a real Chromium paint. A true live-browser walkthrough needs `document.modelContext` present *before* the app's first mount, which isn't achievable with the tools available in this session (no init-script-on-navigate capability, and injecting it after mount doesn't retroactively trigger the mount-time registration effect). This remains open for the owner's real-browser check alongside Day 2's.

### Day 4 — automated coverage plus a recorded evaluation harness (2026-08-28)

- AC-11 asks for a panel identifying "schema version, scenario, trial count, task success, hard-constraint violations, invalid calls, human interventions, and total interactions," with results coming "from recorded runs and deterministic validators, not fabricated constants presented as live evidence." Built `src/eval/{scenarios,strategies,runEvaluation}.ts`: 5 constraint scenarios (`EVAL_SCENARIOS`, each stressing one of the five hard-constraint checks) × 3 catalog orderings, run through two scripted strategies — `baselineStrategy` (constraint-blind, greedily fills the budget) and `refinedStrategy` (constraint-aware: includes must-haves, excludes vetoes, prioritizes preferences) — each scored by the app's **real** `validateAllocation()`, not a re-implementation. A `correctionStrategy` stands in for the one revision either strategy gets after a rejected first attempt.
- Explicit design decision, called out in the panel's own copy: these are **scripted trials, not real agent runs**. `docs/splittrip-webmcp-plan.md`'s Day 4/Day 5 split intends Day 4 to build the harness and Day 5 to replace scripted data with real recorded ChatGPT/Chrome metrics — this ticket delivers the former honestly labeled as such, per CONTEXT.md's explicit warning against unsupported claims of self-improvement. The results are real (computed from real code, not typed-in numbers) even though the trials themselves are deterministic scripts, not live LLM calls.
- Results are genuinely credible, not cherry-picked: across 15 trials each, baseline succeeds 8/15 (53%) with 33 total hard-constraint violations and 12 human interventions needed; refined succeeds 15/15 with 0 violations and 0 interventions. Verified via `src/eval/runEvaluation.test.ts` and a manual console-table dump during development (not committed).
- `EvaluationPanel.tsx` is a pure presentational component (`outcomes: TrialOutcome[]`, `methodologyNote: string` props) — `SplitTripWorkspace.tsx` is the one place that calls `runAllTrials()`, so Day 5 can swap in a loader over real recorded data without touching the panel itself. This shape came out of a code-review finding (the panel originally called `runAllTrials()` itself) rather than the first draft.
- A code-review pass also fixed: `countInvalidCalls` incorrectly treating an empty proposal as invalid when the real `resolveItems()` doesn't throw on one; a hardcoded "5 scenarios × 3 orderings" string in the panel that could drift from the actual array sizes (now derived); and `isVetoed()` in the eval harness duplicating `validation.ts`'s veto logic (extracted to a shared exported `isItemVetoed()` both now call, so the harness can never silently drift from the real validator it's scoring against).
- `pnpm run build`, `pnpm exec tsc --noEmit`, and `pnpm run test` (46/46) all pass. Verified interactively in-browser: the panel renders with zero console errors, numbers match the test suite exactly, and the per-scenario breakdown table expands correctly.

### Closing the remaining coverable test-plan gaps (2026-08-28)

> Update after the original closing note: the 2026-08-28 enhancement pass gained access to a real WebMCP-capable in-app browser and closed AC-12's primary deployed-origin golden-path gap. Full evidence is recorded in `docs/verify/splittrip-mvp-2026-08-28-ui-enhancements.md`.

#### Submission UI and functionality enhancement pass

- Reframed the long form as a demo command center with a concise value proposition, four-step progress, three trip presets, a copyable agent prompt, and an explicit start-over action.
- Added preset-backed authoritative constraints, reset-after-lock semantics, candidate text/category filtering, relationship badges, contribution shares, a sticky review column, and collapsible constraint/trace sections.
- Fixed measured desktop overflow from long structured tool results with bounded, wrapping trace output.
- Verified the deployed HTTPS golden path with real WebMCP: propose, human Approve, state-aware `lock_allocation` registration, and successful lock.
- Rechecked desktop and 375px mobile behavior with page width equal to viewport width.
- TypeScript, the production build, and all 51 tests pass. The build has a non-blocking 505.25 kB minified client-chunk warning; code splitting remains a post-challenge optimization.

- AC-8's "stale lock after rejection" edge case: added a test capturing a `lock_allocation` reference before a rejection and calling it afterward — the store's own status/validity guard (not just tool unregistration) rejects it, leaving status at `setup`.
- AC-9's "in-flight execution during a state change" edge case: added a test calling `propose_allocation` (which itself triggers the setup→review transition that invalidates its own registration) and confirming the call still resolves successfully — aborting a registration never touches an already-dispatched `execute()`. React flushes the actual abort/re-register effect on its own schedule (not synchronously within the awaited call), confirmed via a follow-up `waitFor`.
- "Empty/error presentation" and "Reload" test-plan items: verified directly. The catalog has no search/filter so "no matching items" doesn't arise; every actual empty/invalid state in the app (no proposal, revision required, no tool calls, per-violation banners, per-tool inspector badges) already carries explicit, actionable text. Reload was tested in-browser: changing the buffer to 777 then reloading resets it to the default 100, with no "saved"/"synced" language anywhere.
- Accessibility fix: `ToolTracePanel`'s empty state used Kumo's `Empty` component, whose `title` prop always renders as a literal `<h2>` with no override — this put a second `<h2>` ("No tool calls yet") directly after the "Tool trace" section heading, an orphaned/duplicate heading a screen-reader user navigating by headings would find confusing. Replaced it with a plain non-heading block (icon + `Text` elements) carrying the same visual content. Re-verified the full page's heading sequence is now a clean single H1 followed by sequential H2s with no duplicates.
- Re-verified mobile responsiveness (375px) with the full Day 1-4 feature set, including the Evaluation panel's expandable table: no page-level horizontal overflow, the table scrolls within its own container.
- `pnpm run test` (48/48), `pnpm exec tsc --noEmit`, and `pnpm run build` all pass.
- **What remains genuinely open, not coverable from this environment**: AC-12's real-browser/real-agent golden path (no WebMCP-capable Chrome or ChatGPT in-app browser available here — same disclosed limitation as every prior day), and Day 6's narrated demo video (requires actually recording and narrating, which this session cannot do). Everything else in the test plan is checked off with dated evidence.

### Judge-facing differentiation pass (2026-08-28)

Assessed against the four public judging criteria (WebMCP Leverage, Execution, Potential Impact,
Creativity & Ambition) at hackathon scale — the concept itself (group budget splitting) is common,
so the mechanism has to do the differentiating. Three targeted additions, not a redesign:

- **Live tool-permission toasts** (`src/useToolRegistrationToasts.ts`): the single most important
  thing about this submission's WebMCP usage — that `lock_allocation` doesn't exist as a callable
  tool until a human clicks Approve, and that this is enforced by the browser's own live tool
  registry rather than a server-side check — was previously provable only by reading the tool
  inspector or a test file. It now surfaces as a visible toast ("🔓 lock_allocation is now
  available" / "🔒 ... is no longer available") the instant `document.modelContext`'s registered set
  actually changes. Filtered to the three status-gated tools only (`propose_allocation`,
  `revise_allocation`, `lock_allocation`) — `get_trip_context`/`get_allocation_status` get torn down
  and rebuilt as an implementation detail on every transition, so toasting their churn would be
  noisy and misleading rather than informative.
- **Locked-trip summary** (`src/components/LockedTripSummary.tsx`): the demo's climax previously
  ended in a small sidebar note ("This allocation is final"). It now gets a full-width payoff card —
  the final plan grouped by category, total spent / buffer preserved / preference coverage as
  headline numbers, the agent's rationale as a pull-quote, and a "Copy trip summary" button (reusing
  the same clipboard pattern `DemoCommandCenter`'s prompt-copy button already established) — giving
  judges a concrete finished artifact rather than a status message, and giving the demo video an
  actual "then this happens" ending.
- **Sharper on-page differentiation copy**: added one explanatory paragraph above the evidence
  disclosure stating explicitly what a fast-skimming judge might otherwise miss — that this isn't a
  permission check the agent could route around, since the tool itself isn't there.
- Both new components required wrapping the app in Kumo's `<Toasty>` provider (`src/App.tsx`); all
  test files rendering `<SplitTripWorkspace />` directly needed the same wrapper, since
  `useKumoToastManager()` throws outside a `Toast.Provider` ancestor — caught immediately by the full
  test suite failing (23/52), not silently.
- `pnpm run test` (52/52, including new assertions that the toast text and locked-summary content
  actually render — not just that the underlying tools map changes), `pnpm exec tsc --noEmit`, and
  `pnpm run build` all pass. Verified live in-browser with zero console errors.
- **Considered and deliberately not built this round** (documented so they're not silently
  forgotten, not because they're bad ideas): a visual day-by-day itinerary timeline for the locked
  plan (grouping is already there via category; a true calendar layout is a bigger UI investment for
  incremental payoff), and real multi-user collaboration (explicitly cut from MVP scope in
  `docs/splittrip-webmcp-plan.md` from Day 0 — reversing that now this close to the deadline would be
  scope creep against an explicit prior decision, not a judge-facing improvement).
