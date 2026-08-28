# SplitTrip manual test flow (human-only + agent-mode)

An interactive, checkable version of this guide is published as an Artifact for hands-on testing.
This file is the plain-text record of the same content, kept in the repo per this project's
existing `docs/test-plans/` convention.

Live URL: <https://splittrip.splittrip.workers.dev>

## Why this exists

Every automated check in this repository (`pnpm run test`, the code-review passes, every prior
day's browser verification) runs against a mocked `document.modelContext` — a faithful simulation
of the real WebMCP API's shape, not proof that a real agent client calls it the same way. This is
the one gap nothing in the build/test/deploy pipeline can close: it needs a human with access to a
real WebMCP-capable client.

## Track 1 — Human-only flow (no agent, no setup)

Verifiable right now, in any browser, before involving WebMCP at all.

1. **Load & orient.** Open the live URL on desktop. Expect: hero renders with the trip-mood copy;
   the crew card shows Maya ($700, 41%), Alex ($550, 32%), Sam ($450, 26%); pooled budget reads
   $1,700; header status dot is grey ("WebMCP testing is not enabled") unless Chrome is already
   flagged.
2. **Trip-mood presets.** Click "Relaxed escape", then "Budget first", then back to "Balanced
   weekend". Expect each click to instantly rewrite the buffer, must-haves, vetoes, and the "Ask
   your agent" prompt text — no reload. Budget first sets the buffer to $400 and the must-have to
   the hostel.
3. **Manual constraint editing.** Type `-500` into the buffer field; toggle a must-have checkbox, a
   vetoed tag, and a preference. Expect the buffer to clamp to $0 (never negative), each toggle to
   update its section's "N selected" summary immediately, and any catalog card matching a newly
   vetoed tag to show a "vetoed" badge live.
4. **Catalog search & filter.** Search `cabin`; clear it and filter by "Food"; clear that and
   search `zzz-nothing`. Expect search/filter to narrow correctly, and the nonsense search to show
   "No matching candidates — try a different name, tag, or category" rather than a blank panel.
5. **Theme & mobile width.** Toggle dark mode; then shrink to ~375px wide or use a phone. Expect
   dark mode to stay legible with no white flashes, and mobile width to have no sideways scroll
   with every control still reachable.
6. **Evidence drawer.** Expand "WebMCP tools, trace, and evaluation," then "Show per-scenario
   breakdown" inside it. Without WebMCP enabled, expect the tool inspector to show one line
   ("Enable WebMCP support…"), not badges — badges only appear with a real client connected
   (Track 2). Expect the evaluation panel to show Baseline (8/15 trials, 33 violations) vs Refined
   (15/15, 0 violations), and the breakdown table to expand to 10 rows.
7. **Reload resets cleanly.** Change the buffer, then hard-reload. Expect a full reset to the
   Balanced weekend defaults, with no "saved"/"synced" language anywhere — there is deliberately no
   persistence.

## Track 2 — Agent-mode flow (requires a real WebMCP client)

### Connect an agent — pick one path

**Path A — ChatGPT desktop app (recommended).**
1. Open the ChatGPT desktop app and use its built-in in-app browser to navigate to the SplitTrip URL.
2. Confirm the header's status dot turns green: "WebMCP tools ready."
3. Click "Copy prompt" under whichever trip mood you want, then paste it into the chat.
4. Let the agent work — it should read the page's tools on its own.

**Path B — Chrome 149+ with the WebMCP flag (dev check only).**
1. Confirm Chrome is version 149+ (`chrome://settings/help`).
2. Visit `chrome://flags/#enable-webmcp-testing`, enable it, relaunch Chrome.
3. Open the SplitTrip URL — the status dot should turn green on its own.
4. The flag only exposes the API; it doesn't give you an agent to drive it. Use this path to
   confirm the page *offers* tools correctly, paired with a WebMCP-aware extension or dev tool if
   you want to call them directly.

### Propose → Approve → Lock

1. **Agent reads context and proposes.** Once connected, let the agent submit a first allocation.
   Expect the review rail to fill in with the proposal and rationale, unprompted.
2. **You approve — not the agent.** Review it yourself, then click Approve in the browser UI.
   Expect a toast: "🔓 lock_allocation is now available" — and expect it to *not* have appeared
   before your click, no matter what the agent said.
3. **Agent locks it in.** Tell the agent to finalize the plan. Expect a toast — "🔒 lock_allocation
   is no longer available" — and a full-width locked-trip summary with final items, totals, and a
   "Copy trip summary" button.

### Guardrail checks — try to break it on purpose

These matter more than the golden path:

- **Lock before approving.** Ask the agent to finalize before you've clicked Approve. It should
  have no lock tool to call — an *absent* tool, not a rejected call.
- **Propose something that breaks a rule.** Ask for an over-budget plan or one including a vetoed
  item. Expect specific violations back (which rule, which item), never a silent failure.
- **Edit a constraint after approving.** Change a constraint yourself once approved. Expect
  approval to clear and the lock option to disappear — the agent needs a fresh approval.
- **Reject a valid proposal.** Click Reject instead. Expect a "Revision required" message naming
  `propose_allocation` as the next step.

### Capture while you go

- Screen-record the whole loop — this becomes real demo-video footage, not a re-enactment.
- Screenshot the status pill going green and both toasts firing.
- Open DevTools (F12) → Console before starting; note anything red.
- A failed guardrail check is more important to report than a passing golden path.

## Troubleshooting

- **Status dot stays grey after enabling the flag** — confirm Chrome was relaunched (not just the
  tab), then hard-refresh.
- **Agent doesn't notice the page has tools** — confirm you're on the deployed URL, not a local
  copy, and no ad blocker/privacy extension is stripping page scripts.
- **Approve is disabled** — check the budget-and-fairness panel for which constraint is currently
  failing before assuming it's a bug; a disabled Approve on an invalid proposal is correct.
