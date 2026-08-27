# SplitTrip

SplitTrip turns a group's contributions, must-haves, preferences, and vetoes into a trip everyone
can approve. An agent proposes and revises a fair allocation through state-aware [WebMCP](https://webmcp.dev)
tools, while a human retains final approval before anything locks in.

Built for the [OpenAI WebMCP Challenge](https://openai.com/webmcp-challenge/).

## Status

This repository is under active development for the challenge (deadline: September 3, 2026, 1:00 PM PDT).
Scaffolded from Cloudflare's [WebMCP React starter](https://github.com/cloudflare/agents/tree/main/examples/webmcp-react),
which proved `document.modelContext` tool registration end-to-end on a deployed Cloudflare Workers
origin (Day 0). The SplitTrip domain model — typed trip state, deterministic cap/buffer/must-have/
veto/fairness validators, demo fixtures, and the full propose/revise/approve/reject/lock state
machine — is now built, along with the responsive planning UI shell (Day 1). Registering that state
machine as agent-facing WebMCP tools is next — see [`docs/splittrip-webmcp-plan.md`](docs/splittrip-webmcp-plan.md)
and [`docs/specs/splittrip-mvp.md`](docs/specs/splittrip-mvp.md) for the full plan and approved spec.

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
