# Test plan: traveler fairness and group consent

## Golden path

- [x] AC-1/AC-4: Verify traveler preference IDs appear in context and named fairness results appear after proposal.
- [x] AC-3: Verify every refined evaluation trial succeeds under per-traveler representation.
- [x] AC-5: Record one and then two approvals; verify status remains review and lock is absent.
- [x] AC-6: Record the third approval; verify status becomes approved and lock appears.
- [x] AC-9: Run the simulation and verify it waits through all three approval controls before locking.

## Edge cases

- [x] AC-2: Submit a plan representing shared preferences but none for one traveler; verify the named violation.
- [x] AC-7: Verify revision, rejection, and constraint changes clear all approvals.
- [x] AC-8: Verify the unauthenticated-demo disclosure is visible beside the checklist.
- [x] Verify a traveler with no stated preferences is treated as represented rather than impossible to satisfy.
- [x] Verify the visible fairness breakdown names both included and omitted choices for each traveler.

## Access-role / nav-visibility matrix

| Role | Nav item visible? | Page behavior |
|---|---|---|
| Public human | N/A — single route | Can record each named demo approval; sees the no-auth disclosure. |
| Browser agent | N/A — tool discovery | Can read progress but cannot record approval; lock appears only after unanimity. |

## Sign-off

- [x] Every item above checked off by Codex verification, date: 2026-08-31
