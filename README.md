# SplitTrip

SplitTrip turns a group's contributions, must-haves, preferences, and vetoes into a trip everyone
can approve. An agent proposes and revises a fair allocation through state-aware [WebMCP](https://webmcp.dev)
tools, while every named traveler must be represented and unanimously approve before anything locks in.

Built for the [OpenAI WebMCP Challenge](https://openai.com/webmcp-challenge/).

## Status

This build is feature-complete for the challenge (deadline: September 3, 2026, 1:00 PM PDT).
Live at **https://splittrip.splittrip.workers.dev**.

Built so far, per [`docs/splittrip-webmcp-plan.md`](docs/splittrip-webmcp-plan.md)'s seven-day
sequence:

- **Day 0** — scaffolded from Cloudflare's [WebMCP React starter](https://github.com/cloudflare/agents/tree/main/examples/webmcp-react); proved `document.modelContext` tool registration end-to-end on the deployed Worker.
- **Day 1** — the typed trip domain model: three demo travelers, a 14-item catalog, deterministic cap/buffer/must-have/veto/per-traveler-fairness validators, the full propose/revise/group-approve/reject/lock state machine, and the responsive planning UI.
- **Day 2** — that state machine registered as the five real WebMCP tools (`get_trip_context`, `get_allocation_status`, `propose_allocation`, `revise_allocation`, `lock_allocation`), reactive to plan status, plus a visible tool trace and registered-tool inspector.
- **Day 3** — closed a UX gap against the journey doc: the UI now explains *why* revision is required after a human rejects a proposal, instead of showing the same generic "nothing proposed yet" message.
- **Day 4** — a baseline-vs-refined evaluation panel: scripted trials scored through the app's real constraint validator show a constraint-aware tool schema succeeding 15/15 times with zero violations, versus a naive schema succeeding 9/15 with 52 violations — supporting technical evidence, not a live-agent claim (see the panel's own disclosure).
- **Day 5** — verified the complete deployed WebMCP journey in Codex's in-app browser: tool discovery, agent proposal, group consent, reactive `lock_allocation` registration, and immutable locking.
- **Day 6** — completed the responsive visual and accessibility pass, added the in-app help guide and simulated demo mode, and prepared the narrated demo shot list.

The code, deployed WebMCP flow, responsive UI, accessibility pass, and submission copy are ready.
The remaining submission operation is recording/uploading the narrated demo video and placing its
YouTube URL in [`docs/submission.md`](docs/submission.md).

**No reload persistence.** All trip state (constraints, proposals, approvals) lives in memory only.
Reloading the page resets the workspace to its default demo state — there is no save/restore.

## Tech stack

- React + TypeScript, built with Vite
- Cloudflare Workers (static assets + Worker fallback), configured via `wrangler.jsonc`
- WebMCP: imperative `document.modelContext.registerTool` API with `AbortController`-based
  lifecycle management, so tools appear and disappear as the trip's state changes
- No authentication, payments, real bookings, external database, or separate backend

## Setup

```bash
pnpm install
```

## Development

```bash
pnpm run start
```

Opens the app at `http://localhost:5173`. WebMCP tools register in browsers that expose
`document.modelContext` (Chrome 149+ with the WebMCP flag enabled, or ChatGPT's in-app browser).
In unsupported browsers the human UI still works; a compatibility notice explains that agent tools
are unavailable.

## Testing

```bash
pnpm run test
```

## Build

```bash
pnpm run build
```

## Deploy

```bash
pnpm run deploy
```

Builds the app and publishes it to Cloudflare Workers via `wrangler deploy`. Requires a Cloudflare
account authenticated with `wrangler login` (or `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID`
environment variables) with permission to publish Workers.

## Project docs

- [`docs/splittrip-webmcp-plan.md`](docs/splittrip-webmcp-plan.md) — winning-scope build plan, WebMCP
  tool table, and seven-day build sequence
- [`docs/specs/splittrip-mvp.md`](docs/specs/splittrip-mvp.md) — approved acceptance criteria
- [`docs/journeys/splittrip-allocation.md`](docs/journeys/splittrip-allocation.md) — the full
  human-agent negotiation journey as Given/When/Then scenarios
- [`docs/grilled/splittrip-mvp.md`](docs/grilled/splittrip-mvp.md) — requirements interview log and
  high-risk assumptions
- [`docs/impact/splittrip-mvp.md`](docs/impact/splittrip-mvp.md) — file-liveness and shared-state
  blast-radius analysis

## License

MIT — see [`LICENSE`](LICENSE). Scaffolded from Cloudflare's
[WebMCP React starter](https://github.com/cloudflare/agents/tree/main/examples/webmcp-react) (MIT).
