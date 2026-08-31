# Real-agent WebMCP evaluation attempt — 2026-08-31

## Result

**BLOCKED — no live-agent metric is claimed.** The application exposed a populated
`document.modelContext` registry, but neither available automation client exposed WebMCP as a
callable capability. It would be misleading to present scripted strategy trials as ChatGPT trials.

## Environments attempted

| Client | Target | Observed | Outcome |
|---|---|---|---|
| Codex in-app browser | Local app, baseline and refined query modes | DOM reported registered model-context tools; client capability lookup for `webmcp` returned unavailable | Blocked before first tool invocation |
| Connected Chrome | Local app | Page DOM reported tools ready; automation capability list exposed only page assets | Blocked before first tool invocation |
| Codex in-app browser (retry) | Deployed app | UI reported `WebMCP tools ready`; client capability list exposed only `pageAssets` | Blocked before first tool invocation |
| Connected Chrome (retry) | Deployed app | UI reported `WebMCP tools ready`; client capability list exposed only `pageAssets` | Blocked before first tool invocation |

The attempted baseline URL used `?agentSchema=baseline`, which intentionally withholds constraints,
traveler preferences, itinerary metadata, and approval rules from agent context while keeping the
human UI and deterministic validator unchanged. The refined URL uses the shipped schema.

## Available comparison evidence

The in-app evaluation harness runs 5 scenarios × 3 catalog orderings per schema against the real
`validateAllocation()` implementation:

| Schema | First-pass success | Final success | Violations | Human corrections | Interactions |
|---|---:|---:|---:|---:|---:|
| Baseline | 0 / 15 | 15 / 15 | 81 | 15 | 75 |
| Refined | 15 / 15 | 15 / 15 | 0 | 0 | 60 |

These numbers are deterministic scripted evidence only. The baseline's final success occurs after a
scripted human correction; first-pass success is the meaningful agent-readiness signal.

## How to complete the live trial

1. Open the deployed app in a client that exposes callable WebMCP tools to the agent.
2. Run the same task prompt three times with `?agentSchema=baseline`, resetting between trials.
3. Repeat with the default refined schema and identical catalog/state.
4. Save the tool transcript and count first-pass/final success, validator violations, human
   corrections, and tool calls.
5. Append the raw run table here; do not replace or blend it with the scripted table.
