# Verify log: splittrip-mvp — 2026-08-28 (Day 4)

## Tier used

**Tier 1**, unchanged — gated on `pnpm run build` and `pnpm run test` exit codes.

## Checks run

- `pnpm run test` — exit 0. 46/46 tests passed: the 41 from Day 1-3 (unchanged, still green) plus
  5 new tests in `src/eval/runEvaluation.test.ts` covering the evaluation harness's trial count
  (2 schema versions × 5 scenarios × 3 orderings = 30 trials), metric non-negativity, the refined
  schema succeeding at least as often as baseline with strictly fewer violations, and the
  per-scenario/per-schema-version summary shapes.
- `pnpm run build` — exit 0. Both Worker and client Vite builds succeed with no errors.
- `pnpm exec tsc --noEmit` — exit 0, including after fixing a real type-narrowing bug in
  `src/eval/strategies.ts` (`Boolean(item) && ...` doesn't narrow `item`'s type the way a bare
  truthy check does — changed to `item !== undefined && ...`).
- A manual (uncommitted) console-table dump during development confirmed the harness produces
  credible, non-cherry-picked numbers: baseline succeeds 8/15 trials (53%) with 33 total
  hard-constraint violations and 12 human interventions; refined succeeds 15/15 with 0 violations
  and 0 interventions. Re-confirmed identical after the code-review fixes below.
- Interactive in-browser verification via the Browser pane dev server: the Evaluation panel renders
  with zero console errors, the per-schema-version cards show the exact numbers above, the derived
  methodology note text matches `EVAL_SCENARIOS.length`/`CATALOG_ORDERINGS.length`, and the
  expandable per-scenario table (10 rows) renders correct data on click.

## Evidence

`docs/test-plans/splittrip-mvp.md` — AC-11 checked off with a dated note. AC-12 (deployed-origin
golden path) and the real-agent-run portion of AC-11's "recorded runs" (Day 5 scope) stay open.

## Code review addendum

A `code-review` pass (4 finder angles) found 4 issues, all fixed and re-verified (46/46 tests,
build/typecheck clean):

- `countInvalidCalls` treated an empty item-ID list as an invalid call, but the real `resolveItems()`
  doesn't throw on one — fixed to match `resolveItems()`'s actual throw conditions (duplicate/unknown
  IDs only). Currently unreachable given the fixture data, but a real logic/documentation mismatch.
- The Evaluation panel's methodology copy hardcoded "5 scenarios × 3 orderings" instead of deriving it
  from the scenario/ordering array lengths — now derived, so it can't drift from the actual numbers.
- `src/eval/strategies.ts` reimplemented `validation.ts`'s veto-by-id-or-tag check as its own
  `isVetoed()` — extracted a shared `isItemVetoed()` export from `validation.ts` that both now call,
  so the harness can't silently score against a stale veto rule.
- `EvaluationPanel.tsx` called `runAllTrials()` itself instead of receiving `outcomes` as a prop —
  changed to a pure presentational component, with `SplitTripWorkspace.tsx` as the sole call site, so
  Day 5's real-recorded-data swap touches one call site instead of the component itself.

## Outcome

**PASS** for Day 4's scope (automated coverage plus the recorded evaluation harness). AC-11 is
satisfied for its "deterministic validators, not fabricated constants" requirement; the real-agent
half of AC-11/Day 5 and AC-12's deployed-origin ChatGPT/Chrome golden path remain open, same as
noted in the Day 0 and Day 2 verify logs.
