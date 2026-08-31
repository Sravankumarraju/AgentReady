# SplitTrip — final narrated demo script

Target runtime: **2 minutes 40 seconds**. Record the deployed app at 1440×900 or higher. Use the
simulated run unless a real WebMCP-capable agent client becomes available; if simulated, keep the
on-screen `SIMULATED — NO LIVE AGENT` badge visible and use the exact disclosure below.

## 0:00–0:15 — The real problem

**Screen:** App hero, travelers, and pooled budget.

**Say:** “Group trips fail before booking: different budgets, vetoes, schedules, and priorities get
lost in chat. SplitTrip coordinates that decision. It is not an expense-settlement app.”

## 0:15–0:35 — Human rules, agent-readable context

**Screen:** Scroll through the three travelers, constraints, catalog schedule/capacity metadata,
and registered tools.

**Say:** “The group sets the rules: budget buffer, must-haves, vetoes, and each traveler’s
preferences. The agent reads the same state through WebMCP, including time, location, capacity, and
transport requirements.”

## 0:35–1:00 — Produce a feasible proposal

**Screen:** Click **Watch a simulated run**. Let the proposal and fairness breakdown appear.

**Say:** “This is the clearly labeled simulated fallback, using the same store actions as the
WebMCP tools. The proposal is checked by deterministic code—not by model opinion—for budget,
fairness, schedule conflicts, capacity, transport compatibility, and location feasibility.”

## 1:00–1:35 — The differentiator: consent-bound finalization

**Screen:** Approve Maya and Alex. Hold on `2 / 3 approved` and the tool inspector. Then approve Sam
and capture the toast plus newly listed `lock_allocation`.

**Say:** “Now watch the tool registry. At two of three approvals, `lock_allocation` does not exist.
After Sam gives the third approval, it appears. The agent can propose and revise, but unanimous
human consent is what creates its ability to finalize. A prompt cannot call a tool that is absent.”

## 1:35–1:57 — Lock, persist, and share

**Screen:** Let the simulated agent lock. Show the final summary, **Copy review link**, and
**Export JSON**.

**Say:** “The final plan is immutable, survives reload in this browser, and can be exported or
shared as a read-only review snapshot. The app clearly labels that snapshot as unauthenticated demo
data—not a booking or payment record.”

## 1:57–2:23 — Measured evidence

**Screen:** Evaluation panel with both cards visible.

**Say:** “The built-in scripted harness compares an under-specified baseline with the refined tool
context across fifteen trials each, using the production validator. Baseline first-pass success is
zero of fifteen, with eighty-one violations, fifteen corrections, and seventy-five interactions.
Refined is fifteen of fifteen first-pass, with zero violations, zero corrections, and sixty
interactions. These are scripted results, not a live-agent claim.”

## 2:23–2:40 — Close

**Screen:** Return to the final locked plan; keep the live URL visible.

**Say:** “SplitTrip lets an agent do the coordination work while the represented group keeps the
final decision. Built with React, Cloudflare Workers, and reactive WebMCP tools. Try the live demo
and review the source below.”

## Recording and publishing checklist

- [ ] Reset the plan and clear old toasts immediately before recording.
- [ ] Keep browser zoom at 100%; confirm all tool names are readable in the capture.
- [ ] Record one dry run and confirm the finished edit is **under 3:00**.
- [ ] Keep the simulated disclosure visible unless a genuine agent client made the calls.
- [ ] Upload as a public or unlisted narrated YouTube video.
- [ ] Replace the placeholder in `docs/submission.md` and add the same URL to Devpost.
- [ ] Recheck the public live URL after the final deployment.
