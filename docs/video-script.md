# SplitTrip — demo video shot list

Target runtime: **2:00–2:30** (most hackathon platforms cap submission videos at 2–3 minutes; shorter
gets watched all the way through, longer doesn't). Everything below is timed to the content already
written in [submission.md](submission.md) — read from it directly where noted so the video and the
text match.

Record screen + voice together in one take per section if you can; it's fine to cut between
sections. Show your cursor deliberately — click things, don't just narrate over a static screen.

---

## 0:00–0:15 — Hook (talking head or voiceover over the live app)

Say the elevator pitch verbatim, it's already tuned to ~140 characters:

> "An agent proposes a fair group-trip budget split through five reactive WebMCP tools — every
> traveler gets represented, and unanimous human consent is the only way to finalize it."

Cut immediately to the live app (`https://splittrip.splittrip.workers.dev`) already loaded, showing
the three travelers and the catalog. Don't linger — this is scene-setting, not the demo.

## 0:15–0:35 — The problem, fast

Show the constraints panel (buffer slider, must-haves, vetoes). One sentence:

> "Three travelers, one pooled budget, one person setting the actual rules — a spending buffer,
> must-haves, vetoes. Normally this is fifteen messages in a group chat. Here, an agent does the
> arithmetic while the group keeps the decision that matters."

## 0:35–1:20 — The loop, live (the core of the video)

This is the section judges actually came for. Do it with a **real WebMCP-capable agent** if you've
completed that verification pass; fall back to **"Watch a simulated run"** only if you haven't —
and if you use the fallback, say so on camera, don't let it pass as a live agent:

1. Click **"How SplitTrip works"** for 2 seconds max — just enough to flash the stage diagram, don't
   read it out loud, the voiceover already covers it.
2. Trigger the propose step (agent call or simulated run). While the proposal renders, narrate:
   > "The agent just called `propose_allocation`. Every hard constraint gets checked live —
   > budget, buffer, must-haves, vetoes, fairness — and it shows specific violations, not a
   > generic error, if any of them fail."
3. **Show a rejection.** If there's a violation, reject it and show the agent revise. If the first
   proposal is already clean, this is the one place worth forcing a bad constraint (e.g. drop the
   buffer to $0 or veto a must-have item) just to prove `revise_allocation` actually replaces the
   whole plan and the human can send it back.
4. **Approve it as a group.** Record Maya and Alex first and show that `lock_allocation` is still
   absent at 2/3. Then record Sam. Say the load-bearing line clearly:
   > "Watch the tool inspector — `lock_allocation` is still absent at two approvals. It only
   > appears when the group reaches three out of three. Nothing the agent says can make that happen early."
5. Point at (or zoom into) the `ToolInspector` panel and the toast that fires
   ("🔓 `lock_allocation` is now available") at the exact moment the third approval is recorded.
6. Let the agent call `lock_allocation`. Show the locked summary screen — total spent, buffer
   preserved, three-of-three traveler representation, and the agent's rationale as a pull-quote.

## 1:20–1:45 — Why this is architecture, not a UI convention

Talking head or voiceover over the `ToolInspector` / test file:

> "This isn't a permission check the agent could argue past — it's a tool that's structurally
> absent from the browser's registry until a human acts. There's no server in between to route
> around, and no prompt that can talk an agent into calling a tool that isn't there."

Optional: flash the test file showing the stale-tool-reference-after-rejection test
(`src/useWebMCPTools.test.tsx`) for one second as proof, not for the audience to read.

## 1:45–2:05 — Evidence

Show the evaluation panel. Read the numbers straight, they don't need embellishment:

> "A built-in evaluation harness compares a constraint-blind agent against the shipped
> constraint-aware one, scored by the app's own validator: 60% success and 52 violations,
> versus 100% success and zero violations."

## 2:05–2:20 — Close

> "SplitTrip: an agent that can act on a plan, and a represented, unanimous group that alone can finalize
> it. Built with React, WebMCP, and Cloudflare Workers — repo and live demo linked below."

Show the URL on screen for the last 2 seconds so it's readable on a paused frame.

---

## Recording checklist

- [ ] Screen resolution at least 1440×900 so the tool inspector and toast text are legible when
      YouTube compresses it.
- [ ] Mic audio check — a quiet room matters more than an expensive mic for this length.
- [ ] Decide **before** recording whether Section 2 uses a real WebMCP agent or the simulated
      fallback — if simulated, the on-camera line has to say so; don't let it read as live.
- [ ] Clear the browser's toast history / reset the plan (Start over) right before recording so the
      loop plays cleanly from `setup`.
- [ ] After recording, update [submission.md](submission.md) line 11 with the real YouTube link,
      and — once you've done a real-agent pass — the "Challenges" section's bracketed note about
      not having tested a live WebMCP browser yet.
