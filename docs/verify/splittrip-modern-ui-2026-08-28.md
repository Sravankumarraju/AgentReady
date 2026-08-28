# Verify log: splittrip-modern-ui — 2026-08-28

## Tier used

Tier 1 — real TypeScript, Vitest, production-build, and browser/WebMCP verification.

## Checks run

- `tsc --noEmit` — exit 0.
- `pnpm run build` — exit 0 for Worker and client bundles. Vite retains the known non-blocking large-client-chunk warning.
- Full Vitest suite in one worker — exit 0, 52/52 tests across 5 files.
- New workspace regression confirms the premium hero is primary and the technical evidence disclosure is closed by default.
- Real in-app browser at desktop width: page width equals viewport width; warm premium hero, compact constraints, visual catalog, sticky crew/review rail, and collapsed evidence render correctly.
- Real in-app browser at 375px: page width equals viewport width; compact header and 2×2 progress grid render without horizontal overflow.
- Real local WebMCP golden path: discovered setup tools, called `propose_allocation`, observed review UI, clicked human Approve, observed `lock_allocation`, called it, and confirmed locked immutable state.
- Dark-mode browser pass: branded shell, hero, planning cards, candidate states, and locked review rail remain legible with no overflow.

## Evidence

- Checked test plan: `docs/test-plans/splittrip-modern-ui.md`.
- Browser screenshots captured during the verification session for desktop setup, planning controls/catalog, mobile setup, desktop review, and dark locked state.

## Outcome

**PASS.** The redesign satisfies its visual, responsive, accessibility, and functional-preservation scope and may proceed to deployment.

## Addendum (Claude Code, 2026-08-28): font loading was never actually verified

The owner reported the shipped UI still didn't read as modern. Investigating in-browser
(`document.fonts` inspection) found the actual root cause: `styles.css` declares
`font-family: Inter, ui-sans-serif, system-ui, ...`, but `index.html` never loads an `Inter` font
file or stylesheet — `document.fonts` was empty, so every browser silently fell back to
`ui-sans-serif`/`system-ui` (Segoe UI on Windows). All of the redesign's gradients, blur, spacing,
and color work were rendering correctly, but the typography — arguably the single biggest visible
signal of "modern" vs "generic" — was never actually the intended font. This was not caught by the
original verify pass above (screenshots don't reveal *which* font is rendering unless compared
pixel-for-pixel against a reference).

Fixed by adding a Google Fonts `<link>` for Inter (weights 400/500/600/700/800) to `index.html`.
Confirmed via `document.fonts.ready` that Inter now loads (35 font-face entries) and
`document.fonts.check('600 16px Inter')` returns `true`. Also replaced a raw Unicode `⌄` chevron
in `ConstraintsEditor.tsx`'s collapsible sections with a Phosphor `CaretDownIcon` in a circular
badge, matching the icon treatment used everywhere else in the redesign (the evidence-section
disclosure already used `CaretDownIcon`; this was the one leftover inconsistency).

Re-verified after the fix: `pnpm run test` (52/52), `pnpm exec tsc --noEmit`, `pnpm run build` all
pass; no console errors at desktop or 375px mobile width; dark mode toggle still applies correct
computed colors (`rgb(17,18,31)` background, `rgb(247,245,255)` text) with Inter still applied.
