# Verify log: splittrip-mvp — 2026-08-27 (Day 1)

## Tier used

**Tier 1.** `package.json` has `scripts.build` and `scripts.test` (no `scripts.lint` yet — no lint
config exists in the project either, so there is nothing ungated). Both scripts' exit codes are the
gate for this change.

## Checks run

- `pnpm run test` — exit 0. 28/28 tests passed across `src/validation.test.ts` (13 tests: the
  cap/buffer/must-have/veto/fairness validators, including every violation code independently and in
  combination, plus unknown/duplicate item ID rejection — this is the automated coverage for the
  test plan's AC-4/AC-5 "edge cases" scenarios, which have no UI to click through until Day 2 wires
  `propose_allocation`), `src/usePlanStore.test.ts` (9 tests: the full setup → review → approved →
  locked state machine, including reject-clears-proposal, constraint-change-clears-approval, and every
  guard rejecting an out-of-order action), and `src/pages/SplitTripWorkspace.test.tsx` (5 tests: the
  rendered shell).
- `pnpm run build` — exit 0. Both the Worker and client Vite builds succeed with no errors.
- `pnpm exec tsc --noEmit` — exit 0. No type errors (not a `package.json` script, run as a
  supplementary check since this is a TypeScript project).
- Interactive in-browser verification via the Browser pane dev server (`http://localhost:5173`):
  - Default constraint checkbox counts match `src/fixtures.ts` exactly: 1/14 must-haves checked
    (`lodge-cabin`), 1/22 vetoed tags checked (`intense`), 3/14 preferences checked (`act-spa`,
    `food-tasting`, `trans-bikes`).
  - Toggling the `intense` veto checkbox and editing the buffer input (100 → 250) both update the
    visible "$X available to spend" summary live, confirming AC-2's shared-state requirement at the
    UI layer.
  - Zero console errors before, during, or after interaction.
  - `document.modelContext` is absent in this environment; the AC-10 compatibility notice renders and
    the rest of the workspace stays fully usable.
  - At a 375px mobile viewport: `document.body.scrollWidth === window.innerWidth` (no horizontal
    overflow), full content still present, zero console errors. Checked programmatically — this
    environment has no screenshot capability, so a human visual pass is still worth doing before
    submission.

## Evidence

`docs/test-plans/splittrip-mvp.md` — AC-1, AC-2 (partial), AC-10, and Responsive (partial) checked
off with dated notes inline.

## Code review addendum

A `code-review` pass (8 finder angles, single-vote verify) found 7 confirmed issues, 6 fixed
immediately and re-verified (tests still 29/29, build and typecheck still clean):

- Negative buffer input silently defeated the `buffer_violated` check — clamped to `Math.max(0, buffer)`,
  with a regression test.
- The caught-error banner lost `role="alert"` compared to the deleted starter code — restored.
- The approve-eligibility predicate was duplicated independently in the store guard and the UI's
  disabled prop — extracted to one shared `canApproveProposal()` selector both now call.
- The fairness-threshold prose in `ConstraintsEditor` was a hardcoded "half" disconnected from
  `FAIRNESS_MIN_COVERAGE` — now derived from the constant.
- The Must-have/Preferences checkbox lists were duplicated verbatim — extracted to a shared
  `ItemCheckboxGroup`.
- `validateAllocation` resolved the same item IDs twice (once directly, once inside `computeTotals`)
  — `computeTotals` now takes the already-resolved items instead of re-deriving them.

One finding was deliberately left open rather than fixed: `usePlanStore.ts`'s actions and
`validation.ts`'s validators throw plain `Error`s with no compiler-visible error contract, which is a
real risk once Day 2 wires these same functions into WebMCP tool handlers taking arbitrary agent
input. Flagging this explicitly for Day 2 rather than redesigning the error contract now, since the
right shape depends on how Day 2's tool handlers end up structured.

## Outcome

**PASS** for everything in Day 1's scope (typed state, deterministic validators, data fixtures,
responsive UI shell).

**Explicitly out of scope, not a failure**: AC-3, AC-4, AC-6, AC-7, AC-8, AC-9, AC-11, AC-12 and the
remaining edge cases stay unchecked in the test plan because they depend on Day 2 (WebMCP tool
registration and the visible tool trace/inspector), Day 4 (the evaluation harness), or Day 5/6
(real-agent runs and the deployed-origin golden path). Nothing found here blocks proceeding to
`fe-review` for the Day 1 diff itself.

---

# Verify log: splittrip-mvp — 2026-08-27 (Day 2)

## Tier used

**Tier 1**, same as Day 1 — gated on `pnpm run build` and `pnpm run test` exit codes.

## Checks run

- `pnpm run test` — exit 0. 39/39 tests passed: the 29 from Day 1 (unchanged, still green after the
  refactor) plus 10 new tests in `src/useWebMCPTools.test.tsx` covering AC-3 (initial tool set),
  AC-4/AC-5 (structured valid/invalid `propose_allocation` results, unknown-ID rejection),
  AC-6 (`revise_allocation` replaces the proposal), AC-7 (the human-only approval gate —
  `lock_allocation` never appears before an Approve click), AC-8 (safe lock and post-lock tool
  narrowing), AC-9 (registration lifecycle through every transition, including reject-back-to-setup
  and constraint-change-after-approval clearing the lock), tool-trace recording, and unregistration on
  unmount — the same `installModelContext()` mock pattern the Day 0 starter's own tests used.
- `pnpm run build` — exit 0. Both Worker and client Vite builds succeed with no errors.
- `pnpm exec tsc --noEmit` — exit 0.
- Interactive in-browser verification via the Browser pane dev server: header WebMCP status
  indicator shows "WebMCP testing is not enabled" (correct — no `document.modelContext` here), the
  Preferences copy correctly reads "at least 50% of these" (confirms the Day 1 code-review fix is
  live), the Registered WebMCP tools panel shows its correct unsupported-state message, and the Tool
  trace panel shows "No tool calls yet". Zero console errors.
- **Not verified in this session**: live WebMCP tool registration against a real WebMCP-capable
  client. The `chrome-devtools` MCP server configured in this repo's `.mcp.json` specifically for this
  (`list_webmcp_tools`/`execute_webmcp_tool`) could not attach — no Chrome instance is running in this
  environment (`Could not connect to Chrome`). All tool-execution evidence above comes from a mocked
  `document.modelContext`, which exercises the tool logic faithfully but is not proof against a real
  agent client. The owner should run the golden path in Chrome 149+ (with the WebMCP flag) or
  ChatGPT's in-app browser before relying on this for the submission demo — this is the same
  outstanding item noted in Day 0's verify log, now also covering Day 2's actual tool calls.

## Evidence

`docs/test-plans/splittrip-mvp.md` — AC-2, AC-3, AC-4, AC-5, AC-6, AC-7, AC-8, AC-9 (partial) checked
off with dated notes inline. AC-8's "stale lock after rejection" and AC-9's "state change while a
tool is in flight" edge cases are explicitly left unchecked, not silently dropped.

## Code review addendum

A second `code-review` pass (8 finder angles, single-vote verify) found 6 issues, 5 fixed and
re-verified (41/41 tests, build/typecheck still clean):

- `propose_allocation`/`revise_allocation` called `parseArgs` *before* the try/catch, so a schema
  validation failure (empty `itemIds`, an over-length rationale) threw without ever reaching the tool
  trace — moved inside the try, with a new regression test.
- `ToolInspector.tsx` hand-maintained its own copy of "which tools exist" that already lived in
  `useWebMCPTools.ts`'s `buildTools()` — three independent review angles converged on this
  duplication. Extracted a shared `toolNamesForStatus(status)` both files now import; the inspector
  now shows exactly the tools valid for the current status (a closer match to AC-9's wording) instead
  of a fixed five-tool list with "(unavailable)" suffixes.
- `Promise.all` over the tool registrations rejects as a whole if any single tool's registration
  rejects, but the catch path never told the UI — tools that DID register stayed live while
  `ToolInspector` reported none registered. Now the catch path explicitly reports zero registered
  tools (fail-closed for the UI, since it can undercount but must never overcount what's callable).
- The compatibility banner regressed from "stable for the session" to "flickers on every status
  transition," since it kept keying off `!webMCP.registered` (which the effect resets on every
  re-run) instead of the two states that actually warrant a full banner (never supported, or a
  registration failure) — the header's small status pill already covers the transient
  "registering…" state.
- A test named for "constraint changes after approval" actually only clicked Reject, never editing a
  constraint — the docs cited it as covering AC-6's constraint-edit scenario, which was untested. Kept
  the Reject test (renamed to match what it does) and added a new test that edits the buffer through
  the UI while approved, confirming `lock_allocation` unregisters and the plan returns to review.

One finding was left open rather than fixed: agent-triggered tool failures only appear in the Tool
Trace panel, never in the human-facing error banner that human-triggered failures use. This is
arguably intentional layering (the trace panel is the transparency surface for agent activity per
AC-4/AC-9's own wording) rather than a clear bug, so it's recorded here as a judgment call rather than
forced into a fix without clearer spec guidance.

## Outcome

**PASS** for Day 2's scope (tool handlers, reactive registration lifecycle, visible tool trace and
inspector), conditional on the owner completing the real-browser/real-agent check noted above before
submission. AC-11 (evaluation evidence) and AC-12 (deployed-origin golden path in ChatGPT/Chrome) stay
open for Day 4 and Day 5/6 respectively.
