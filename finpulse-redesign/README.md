# FinPulse — sample app (design demo)

Standalone design sample for the **redesigned FinPulse**, a personal-finance app.
**Everything shown is invented sample data** (Sam Rivera, Sample Bank, Lolita's Taqueria, etc.).
No backend, no live accounts, nothing deployed.

## Run it
```bash
cd /workspace/finpulse-demo
npm install            # only if node_modules is missing
npm run dev            # http://127.0.0.1:5173  (hot reload)
# or a static build:
npm run build && npm run preview   # http://127.0.0.1:4173
npm run shots          # with preview running: re-captures shots/*.png (uses /usr/bin/google-chrome)
```
Routes: `#/home` (For you), `#/ask` (AI copilot chat), `#/ledger` (transactions), `#/plans` (envelopes + goals).

## Design direction
1. **A money app that reads like a printed ledger**: warm paper (#f2ede3), ink black, one signal colour (persimmon #d4471f) plus cobalt for money in. Square corners, hairline rules, no shadows except a hard 4px "print offset" on focus.
2. **Editorial type with three voices**: Instrument Serif for headlines and for everything the assistant *says*; Schibsted Grotesk for UI and figures; IBM Plex Mono for kickers, footnotes and metadata.
3. **The assistant is the main surface, not a widget**: Home opens with a written brief with footnoted sources, then "Worth a look" nudges; Ask is a full chat that answers with small charts and one-tap actions; every transaction can carry a "margin note".

Motion: route changes and ledger filters use the View Transitions API (fade/rise, the active tab pill morphs between items); balance count-up; envelope bars grow in; the 21st chart draws itself, flags the peak and counts up; the Ask thread has a "reading your ledger…" state and scripted replies to the suggestion chips.

## References and what they influenced
| Reference (from /workspace/finpulse-research) | Used for |
|---|---|
| Monarch (cash-flow report, KPI row, left nav) | Desktop left rail; net-position + accounts block |
| Copilot Money (category budgets, "transaction fixes" queue) | "Worth a look" nudge queue with act / not-now actions; envelope "left/over" language |
| YNAB (envelope budgeting, spending breakdown) | Plans screen: envelopes with spent / of limit, over-limit marker |
| Rocket Money (spend-vs-goal line, payday countdown) | Payday nudge; Lisbon goal projection chart in Ask |
| Actual Budget / Firefly III (dense, widget-based home) | Home density: balance, chart, budgets and recent transactions on one screen |
| 21st Insight Cards | AI insight copy with a mini visual + CTA inside chat answers |
| 21st Data Grid Table / Skeleton | Ledger grouped-by-day table rhythm |
| 21st Number Ticker / Dot Graph Card (previews only) | Hand-built `Counter` count-up |
| Motion layout + App Store examples, Codrops View Transitions | Morphing tab pill and screen transitions via `startViewTransition` |
| 21st **summit-chart** (retrieved) | Home "Spending" chart |
| 21st Money River (preview only) | Earthy multi-colour category palette |

## 21st component retrieved (the one free retrieval)
**summit-chart** by elmehdisekrare — https://21st.dev/@elmehdisekrare/components/summit-chart
Raw code saved in `vendor-21st/`; the adapted copy is `src/components/SummitChart.tsx` (restyled to the paper/ink theme:
square tabs, mono labels, softer glow, no rounded card). Logic untouched.
Everything else is hand-built.

## Files
- `src/App.tsx` — composes the shell and screens
- `src/components/shell.tsx` — desktop rail, mobile header, bottom tab bar
- `src/hooks/useHashRoute.ts` + `src/lib/` — hash routing, view transitions, money formatting
- `src/data.ts` + `src/types.ts` + `src/tokens.ts` — sample data, types, colour tokens
- `src/screens/` — Home, Ask, Ledger, Plans (sections split into `home-sections.tsx` and `ask-parts.tsx`)
- `src/components/SummitChart.tsx` — restyled 21st summit-chart (leave `vendor-21st/` as the untouched source)
- `shots/` — current screenshots; `shots-before-refactor/` is the pre-refactor set

## Testing

| Command | What it runs |
|---|---|
| `npm test` | Vitest + React Testing Library + jsdom (116 unit/component tests) |
| `npm run test:coverage` | same, with v8 coverage (≈99.7% statements) |
| `npm run test:e2e` | builds, serves `vite preview`, runs Playwright in the system Chrome at 390×844 and 1440×900 (68 tests, incl. axe-core) |
| `npm run test:all` | both |

E2E fails on any console error, page error, failed request or HTTP ≥ 400. Set `CHROME=/path/to/chrome` to use another browser binary.

### Architecture seams
- `src/services/` — `FinanceRepository` (sample data now) and `AssistantService` (scripted + fallback now). Swap the implementation in `ServicesProvider` for a real API/AI backend.
- `src/routes.ts` — one route table drives hash parsing, desktop rail, mobile tab bar and screens. Add a screen by adding a row.
- `src/config.ts` / `src/tokens.ts` — motion timings, layout counts and colors; no magic numbers in components.

### Bugs found by the tests and fixed
1. Mobile Home scrolled sideways (document 462px wide on a 390px screen): the grid's implicit column grew to the spending chart's measured width. Fixed with `grid-cols-1`.
2. Low text contrast (axe `color-contrast`, serious) on every screen: `ink-3`/`muted-foreground` darkened to `#665e4f`; small accent text uses new `persimmon-ink` `#b03813`. Fills and big accents are unchanged.
3. `Counter` could start negative or stick at 0 (mixed rAF and `performance.now` clocks, unclamped progress). Fixed and covered.
4. `fillRatio` returned NaN for NaN input; zero/negative/over-100 now clamp safely.
5. Ask scripted lookup could hit prototype keys (`constructor`, `__proto__`): now a Map.
6. Ask reply timer/request kept running after leaving the screen: now aborted on unmount.
7. Ledger could crash if the selected row was filtered out (undefined under `noUncheckedIndexedAccess`): guarded.
8. Zero amounts rendered with a sign: `formatSignedUsd(0)` has none.
