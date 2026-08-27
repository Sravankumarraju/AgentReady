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
