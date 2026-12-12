# PlanFit

Slide your monthly API request volume and see which plan tier fits cheapest, overage included - then copy a summary formatted for Slack in one click and drop it into the thread where the decision happens.

[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Live site](https://img.shields.io/badge/live_site-GitHub_Pages-blue)](https://aa-blinov.github.io/planfit/)

---

## Quick start

Hosted version: <https://aa-blinov.github.io/planfit/> — nothing to install, it runs in the browser. Open it with a shared estimate already in the URL, for example `?r=1200000&billing=annual&ws=Acme`, and you land on exactly the numbers someone pasted.

From a clean machine, with Node 20 or newer:

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173). The production build is `npm run build` into `dist/`, and `npm run preview` serves that build locally.

## What it does

- **Slide the volume.** A logarithmic slider covers 10K to 20M monthly requests, so the full range from a side project to a platform sits under one thumb, with a big readout plus the requests-per-day figure teammates reason in.
- **Price every tier honestly.** Each plan card shows its base price, included quota and per-1k overage rate, then estimates your total on that tier: base plus overage past the quota. The cheapest total wins, which is not always the smallest tier that fits, and the cards say why ("Over by 200,000 ($80 overage)").
- **Name the saving.** The recommendation banner spells out the monthly saving versus staying one tier below, the number an async thread argues about.
- **Switch billing.** Monthly or annual (-20%, shown as its monthly equivalent) reprices every card and the summary at once.
- **Copy a Slack summary in one click.** Usage, best fit, estimated total, optional workspace name and the share link, formatted in Slack mrkdwn. One button copies it; a second copies the bare link.
- **Share by URL.** The address bar always reflects the estimate on screen (`r`, `billing`, `ws` parameters). Anyone who opens the link sees the same figures, so a distributed team discusses one shared set of numbers instead of screenshots.
- **Light and dark themes.** Built from the house `@monos/ui` kit (gruvbox theme), remembered across visits.

## Screenshots

| Estimator |
| :---: |
| ![PlanFit estimator at 1.2M monthly requests with Growth as cheapest fit](docs/screenshots/main.png) |

## Configuration

There is no config file; the knobs live in `src/lib/plans.js` and in the URL.

| Option | Default | What it does |
| --- | --- | --- |
| Slider range | 10K to 20M requests | Logarithmic; the tick labels sit at their true log positions. |
| Tiers | Starter $29/100K, Growth $99/1M, Scale $249/5M, Enterprise $999/25M | Base price and included quota per tier. |
| Overage | $0.90 / $0.40 / $0.15 / $0.06 per 1k past quota | Charged per plan, so totals cross over between tiers. |
| Annual billing | -20% | Shown as the monthly equivalent (`priceFor` in `src/lib/plans.js`). |
| URL parameters | `r`, `billing`, `ws` | Requests, billing period and optional workspace name in shared links and the summary. |

## How it works

All pricing logic is a pure module, `src/lib/plans.js`: the plan table, `estimatePlan` (base plus overage for one tier), `recommend` (lowest total wins), the log-scale slider math, URL state encoding/decoding, and `buildSummary`, which renders the Slack text from the same numbers the cards show. Because the summary and the cards share one computation, they cannot disagree. `src/App.svelte` is only the interface, built from `@monos/ui` components: it seeds its state from the URL once, derives everything else reactively, mirrors changes back into the address bar with `history.replaceState`, and copies through the clipboard API with a textarea fallback.

## Development

```bash
npm ci              # bootstrap, from the committed lockfile
npm test            # unit tests for plans, estimates, URLs and the summary
npm run check       # svelte-check over the Svelte sources
npm run build       # production build into dist/
npm run dev         # local development server
```

Before opening a pull request, also run the house-standard check from the `golden-repo` checkout (see `AGENTS.md`). CI runs the tests, the check and the build on every push and pull request; GitHub Pages deploys `dist/` from `main`.

## License

[MIT](LICENSE), © Alexander Blinov.
