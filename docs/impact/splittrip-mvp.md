# Impact analysis: SplitTrip MVP

## Target feature

Net-new public SplitTrip planning workspace with state-aware WebMCP tools and a human approval gate.

## File candidates

| File | Status | Evidence |
|---|---|---|
| Existing application source | DEAD | No application source, package manifest, route entrypoint, or runtime configuration exists in the repository. |
| `CONTEXT.md` | LIVE | Root project knowledge base used by every downstream SDLC stage; updated for the approved product pivot. |
| `.Codex/rules/frontend-conventions.md` | LIVE | Existing project rule file referenced by the SDLC workflow; updated for the approved product pivot. |

## Nav wiring needed

- [ ] New nav entry required? No. The root route is the product workspace.
- [ ] Access-control key required/reused? No. The MVP is public and has no authentication.

## Shared state / handoff blast radius

| Key or param | Other readers/writers | Risk if this feature changes it |
|---|---|---|
| Typed in-memory plan store | Human controls, allocation UI, WebMCP handlers, tool registration, trace panel, eval panel | All consumers must use the same validation and state transitions or the visible UI and registered tool set can diverge. |
| WebMCP tool lifecycle | Tool registration hooks and plan status transitions | Stale registration could expose locking before approval or leave invalid tools callable. |

## Open questions

- Project initialization will create the application files; there are no existing source candidates whose liveness can be traced.
