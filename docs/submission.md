# SplitTrip — WebMCP Challenge submission text

Ready to paste into Devpost. Sections map to the official rules' required content (use case fit,
UX improvements, human-agent collaboration possibilities, WebMCP implementation approach) plus the
standard Devpost fields. Add the demo-video URL before submitting; everything else is accurate to
the shipped build.

**Live URL:** https://splittrip.splittrip.workers.dev
**Repo:** https://github.com/Sravankumarraju/AgentReady (public — confirmed)
**License:** MIT (`LICENSE` in the repo root)
**Demo video:** `[ ] YouTube link — not recorded yet`

---

## Elevator pitch (one sentence, ~140 characters)

An agent proposes a fair, feasible group-trip plan through five reactive WebMCP tools; every
traveler must be represented, and unanimous human consent is the only way to finalize it.

## Inspiration

Agreeing on a group trip is a genuinely common source of friction — someone wants the nicer
cabin, someone has a hard budget ceiling, someone vetoes anything "intense." Usually this gets
resolved (badly) over a group chat with fifteen back-and-forth messages. SplitTrip is decision
coordination, not expense settlement: it asks what happens when an agent does the tedious constraint
arithmetic — checking budget, must-haves, vetoes, and fairness simultaneously — while the group kept
the decision that actually matters, the final yes?

The more interesting question underneath that: how do you let an agent *act* on a plan without
letting it *finalize* one? WebMCP's answer — a tool that simply doesn't exist as a callable
function until a precondition is met — turned out to be a genuinely good fit for that problem, and
became the real focus of the build once we started.

## What it does

Three named travelers pool a fixed budget. A human sets the actual constraints that make a trip
*theirs* — a protected spending buffer, must-have items, vetoed tags or items, and soft
shared preferences — while every named traveler also has individual preferences over a 14-item catalog spanning lodging, activities, food, and transport.

An agent (or, in the simulated demo mode built into the page, a scripted stand-in using the exact
same code path) reads that context and proposes a complete allocation. The app validates it
deterministically against budget cap, protected buffer, must-haves, vetoes, shared preference coverage,
exactly one lodging, per-traveler representation, schedule conflicts, capacity, transport compatibility,
and location feasibility — and returns structured, specific violations if it fails any of them.

The proposal, its rationale, every constraint violation, and a named fairness breakdown render live.
Humans either reject it or record Maya, Alex, and Sam’s approvals. **Only after all three approvals** does a fifth tool — `lock_allocation` — come into
existence for the agent to call. Once locked, the plan is immutable, and the page shows a
shareable final summary: total spent, buffer preserved, traveler representation, and the agent's
own rationale. The locked snapshot survives reload, can be exported as JSON, and can be shared as a
bounded read-only URL snapshot. The snapshot is explicitly unauthenticated demo data, not a booking.

## How I built it — WebMCP implementation approach

Five tools, registered imperatively via `document.modelContext.registerTool()` with
`AbortController`-based lifecycle management, reactive to a single typed state machine
(`setup → review → approved → locked`):

| Tool | Registered when | Purpose |
|---|---|---|
| `get_trip_context` | Always | Travelers, individual preferences, budget, constraints, planning rules, catalog |
| `get_allocation_status` | Always | Current proposal, named fairness and approval progress, status |
| `propose_allocation` | Status is `setup` | Submit a complete initial allocation |
| `revise_allocation` | A proposal exists and isn't locked | Replace it entirely |
| `lock_allocation` | Status is `approved` | Finalize — **only reachable after all traveler approvals are recorded in the UI** |

The registration effect depends only on plan status, so it re-runs — aborting the previous tool set
and registering the new one — exactly on state transitions, not on every keystroke. Every tool
handler calls the identical store actions the human UI itself uses (`usePlanStore.ts`); there is no
separate backend and no parallel code path an agent and a human could disagree about. `updateConstraints`
and the approve/reject actions are deliberately *never* exposed as tools — constraint edits and the
approval gate are human-only, by construction, not by convention. The checklist is explicitly labeled as unauthenticated demo consent.

The mechanism is made visible, not just provable in a test file: live toasts fire the instant a
tool's registration actually changes ("🔓 `lock_allocation` is now available" / "🔒 ... is no longer
available"), and a `ToolInspector` panel shows the exact tool set the browser is currently offering.

## UX improvements / human-agent collaboration possibilities

The core design bet is that **the agent's freedom and the group's authority are enforced by the
same mechanism** — the browser's live tool registry — rather than by a server-side permission
check an agent could route around or a UI convention it could ignore. That reframes "human in the
loop" from a UX pattern into an architectural guarantee: there is no code path, no matter how the
agent is prompted, in which `lock_allocation` exists before unanimous approval.

On the human side: every agent action is visible immediately — the proposal, the rationale, the
violations, a full tool-call trace — so approving or rejecting is never a leap of faith. On the
agent side: five tools with rich descriptions and Zod-validated input schemas mean it always knows
exactly what it can and can't currently do, and gets a structured, actionable reason (not a generic
failure) whenever a proposal doesn't work.

## Measured evidence

A built-in evaluation panel compares a scripted constraint-aware strategy (standing in for this
app's actual tool descriptions) against a scripted constraint-blind one (standing in for an
under-specified schema that only tells an agent the total budget), across 5 constraint scenarios ×
3 catalog orderings — 15 trials each, scored by the app's own real `validateAllocation()`, not a
separate re-implementation:

| | First-pass success | Final success | Violations | Human corrections | Interactions |
|---|---:|---:|---:|---:|---:|
| Constraint-blind ("baseline") | 0 / 15 | 15 / 15 | 81 | 15 | 75 |
| Constraint-aware ("refined", shipped) | 15 / 15 | 15 / 15 | 0 | 0 | 60 |

These are honestly labeled as scripted trials exercising the real validator, not captured
live-agent runs. Live invocation was attempted in Codex's in-app browser and connected Chrome, but
neither client exposed callable WebMCP capability in this environment; no live-agent result is
claimed. The blocked attempt is recorded in `docs/evidence/real-agent-evaluation-2026-08-31.md`.

## Challenges I ran into

Making the WebMCP mechanism *legible* was harder than building it. The security property — a tool
that doesn't exist until a precondition holds — is real and enforced, but invisible unless you go
looking for it in the tool inspector or a test file. Most of the later build time went into making
that visible: live toasts on registration changes, an explanatory paragraph stating the mechanism
in plain language, and a simulated demo mode so the full propose → approve → lock loop is watchable
even without a live WebMCP-capable browser or agent client on hand.

The other real challenge was validating an experimental browser integration consistently. The DOM
reported a populated `document.modelContext` registry, but the available Codex and connected-Chrome
automation clients did not expose a callable WebMCP capability. The state-aware registry lifecycle
is therefore covered by automated integration tests and captured UI evidence, while live-agent
trial results remain explicitly unclaimed.

## Accomplishments I'm proud of

- A unanimous human-approval gate that's an architectural property, not a UI convention — `lock_allocation`
  is provably absent from the tool registry until every required traveler acts, checked by an automated test that
  calls a captured stale tool reference *after* a rejection and confirms it still fails.
- Automated tests cover the full state machine, hard-constraint violations, persistence validation,
  the reactive tool lifecycle across every transition, and an in-flight-call edge case.
- Real, non-cherry-picked evaluation numbers, not fabricated constants — the constraint-blind
  strategy genuinely succeeds sometimes (when a scenario happens to be easy), which is more
  credible than a rigged 0% vs 100%.

## What's next

Authenticated multi-user collaboration (today one person records a clearly disclosed demo consent
checklist), editable traveler profiles, booking integrations, and a live-agent compatibility pass
when a client exposes callable WebMCP automation.

## Built with

React, TypeScript, Vite, Cloudflare Workers, Zod, Tailwind CSS, Vitest, WebMCP
(`document.modelContext`).
