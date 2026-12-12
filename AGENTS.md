# AGENTS.md — agent context for `planfit`

PlanFit is a usage tier estimator for remote teams: slide monthly API requests, see every plan tier priced at that volume (base plus overage), find the cheapest total, and copy a summary formatted for Slack or a shareable link in one click. The estimate lives in the URL, so async teammates open the exact same numbers.

## Run / build / test

```bash
npm ci                            # install from the committed lockfile (Node >= 20)
npm run dev                       # Vite dev server
npm test                          # node tests/planfit.test.mjs
npm run check                     # svelte-check over src/**/*.svelte
npm run build                     # production build into dist/
npm run preview                   # serve the production build locally
python ../golden-repo/scripts/housecheck.py --strict .   # house standard check
```

On this machine the sibling `golden-repo` directory is empty and the standard lives in `../_ref/golden-repo`, so the local command is `python ../_ref/golden-repo/scripts/housecheck.py --strict .`. In CI the pinned `house-style` workflow runs the same checker from `aa-blinov/golden-repo`.

## Where things live

| Path | What it is |
| --- | --- |
| `src/lib/plans.js` | Pure pricing model: plan table, per-tier estimates, cheapest-fit, log slider math, share URL encode/decode, Slack summary builder. No DOM. |
| `src/App.svelte` | The whole interface, built from `@monos/ui` components: hero slider, recommendation strip, plan cards, share panel, theme toggle. |
| `src/app.css` | Kit styles import plus Tailwind directives and the theme-switch guard. The visual system comes from the kit preset (see `DESIGN.md`). |
| `src/main.js` | Mounts `App.svelte`. Nothing else. |
| `tests/planfit.test.mjs` | Plain-Node unit tests for the pricing model and share formats. |
| `index.html` | The Vite entry page, with the pre-paint color-mode script. |

## Commands

- `npm run dev` starts the Vite dev server.
- `npm test` runs the unit tests directly with Node, no bundling.
- `npm run check` runs `svelte-check`.
- `npm run build` produces the production bundle in `dist/` for GitHub Pages.

## Traps

- **Cheapest means lowest total, not smallest fitting quota.** At 8M requests the recommendation is Scale ($699 with overage) over Enterprise ($999 flat). A "fix" that picks the first tier whose quota fits breaks the product's one insight and several tests.
- **The URL is the saved state.** `App.svelte` seeds from `location.search` once, then mirrors every change with `history.replaceState`. There is no localStorage draft and no server: if a change does not reach `buildShareUrl`, a pasted link will not reproduce it.
- **Cards and summary share one computation.** Both read the `estimates`/`best` derived from `estimateAll`/`recommend`. Formatting a total inline in the component instead of through `src/lib/plans.js` will eventually make the well and the cards disagree.
- **Annual prices are monthly equivalents**, rounded in `priceFor` (Growth $99 becomes $79). Totals in annual mode are monthly equivalents too; the summary says "billed annually" so nobody mistakes them for yearly charges.
- **`@monos/ui` comes from GitHub**, as in `pixel-font-lab`: `"@monos/ui": "github:aa-blinov/monos-ui"`. `npm ci` fetches it in CI without credentials (the sibling projects prove the workflow), but a local npm configured with `allow-git: none` refuses git dependencies; install with `npm install --allow-git all` there.
- **Tier prices are public numbers.** Editing `PLANS` reprices every pasted summary's meaning; treat it like a pricing change and update the tests' crossover expectations in the same commit.
- **Reach for a kit component before hand-rolling.** Custom markup stays for plan cards, ticks and the summary well; a second lookalike slider next to the kit one is a defect.

## Style / safety rails

- **Comments explain *why*, never *what*.**
- **No emojis**, in any file. The house style bans them and the checker fails the build. (The Slack summary is plain mrkdwn text for the same reason.)
- **Keep `src/lib/plans.js` DOM-free and dependency-free** so `npm test` runs under plain Node.
- **No invented pricing pressure.** Estimates are labeled estimates with stated assumptions; never add fake discounts, urgency or fake competitor prices.
