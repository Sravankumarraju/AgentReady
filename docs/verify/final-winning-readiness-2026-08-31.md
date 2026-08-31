# Final winning-readiness verification — 2026-08-31

## Product verification

- PASS: deterministic checks cover date/time conflicts, capacity, transport compatibility, and
  location feasibility and are surfaced through the UI and WebMCP context.
- PASS: a unanimously locked plan is versioned, schema-validated, persisted locally, exportable as
  JSON, and shareable as a bounded read-only URL snapshot.
- PASS: malformed, oversized, stale-version, unknown-item, and no-longer-valid snapshots fail
  closed to a fresh plan.
- PASS: baseline/refined scripted metrics expose first-pass success, final success, violations,
  corrections, and interaction count with an explicit non-live-agent disclosure.
- PASS: judge copy says SplitTrip coordinates decisions rather than settling expenses.
- PASS: the four requested approval/tool-registry screenshots exist in `docs/screenshots`.

## Automated verification

- PASS: `npx tsc --noEmit`.
- PASS: `npm test` — 9 files, 78 tests.
- PASS: `npm run build` — client JS 685.09 kB / 204.60 kB gzip; client CSS 173.36 kB /
  26.80 kB gzip. Vite reports a non-blocking chunk-size warning for the client bundle.
- PASS: `git diff --check` (line-ending conversion notices only; no whitespace errors).

## Browser observations

- PASS: the local final flow rendered itinerary metadata, a zero-violation allocation, unanimous
  approval, reactive `lock_allocation`, locked summary, share/export actions, and no console errors.
- PARTIAL: an HTTP request to the currently deployed app returned 200, but the new local changes
  have not been deployed and therefore require a post-deploy smoke test.
- BLOCKED: the connected browser viewport override continued reporting a desktop-width viewport, so
  a genuine 390 px mobile-browser pass is not claimed. Responsive component tests still run.
- PARTIAL: no Lighthouse/browser performance trace was available. Production build size and HTTP
  responsiveness are used as limited evidence, not a Lighthouse claim.
- BLOCKED: real agent WebMCP invocation; see
  `docs/evidence/real-agent-evaluation-2026-08-31.md`.

## Remaining actions

- Deploy commit `5ab5151` and smoke-test the public URL after the failed QA gate is resolved or the
  owner explicitly accepts those documented gaps outside the strict release workflow.
- Run the live-agent trial when a callable WebMCP client is available.
- Perform a true narrow-viewport device/browser pass and Lighthouse pass.
- Record/upload the narrated video and add its URL to Devpost and `docs/submission.md`.

## Repository metadata

- PASS: GitHub description set to “Consent-bound WebMCP decision coordination for fair, feasible
  group-trip plans.”
- PASS: GitHub website set to `https://splittrip.splittrip.workers.dev`.
- PASS: topics set to `webmcp`, `cloudflare-workers`, `react`, and `human-in-the-loop`.
