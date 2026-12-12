# Architecture

PlanFit is a pure pricing model with a Svelte shell, and a URL instead of a database. The seam between them is deliberate: everything that computes a number lives in `src/lib/plans.js` with no DOM in sight, and everything that renders is disposable.

## The model

`PLANS` is the whole catalog: four tiers, each with a monthly base price, an included request quota, and an overage rate per extra 1k requests. `estimatePlan` prices one tier at a given volume (base plus overage past the quota, rounded to whole dollars), `estimateAll` prices all four, and `recommend` returns the lowest total.

Cheapest-by-total is the load-bearing decision. Picking the smallest tier whose quota fits is the obvious algorithm, and it is wrong often enough to matter: past a crossover, paying overage on a smaller tier beats the flat price of the next one (at 8M requests, Scale with overage is $699 against Enterprise at $999). The tests pin those crossovers down by name, so changing the rule fails loudly.

Annual billing is stored nowhere: `priceFor` derives the monthly equivalent at 20 percent off, and every surface (cards, banner, summary) reads prices through it.

## The URL as state

There is no persistence layer because the async use case does not need one: the estimate itself is tiny (`r` requests, `billing`, optional `ws` workspace), so it travels in the query string. `App.svelte` parses the parameters once at startup through `parseShareParams` (clamped and defaulted, so a hand-edited link degrades gracefully), then mirrors every change back with `history.replaceState` via `buildShareUrl`. Copying the address bar at any moment shares exactly what is on screen. The Slack summary from `buildSummary` draws its figures from the same `recommend` result as the cards, plus that same URL as its last line, so the message and the page cannot disagree.

## The shell

`src/App.svelte` is the interface, built from `@monos/ui` components (Button, SegmentedControl, Slider, TextField, Badge, Toaster) on the kit's Tailwind preset, the same stack as the sibling projects. The slider is logarithmic: it binds an exponent, `requestsFromExponent` converts with rounding to the nearest thousand, and tick labels are positioned by true log percentage so the axis stays honest. Copy goes through the clipboard API with a textarea fallback, and both buttons report through toast plus a persistent "Copied" label state.

## Stack: Svelte plus the house kit

Svelte owns rendering and the kit owns the look, which keeps the framework out of the model: `src/lib/plans.js` stays plain dependency-free JavaScript that Node tests directly. Vite is only the dev server and bundler for `dist/`, which GitHub Pages deploys; the relative `base` keeps that bundle working under the `/planfit/` sub-path.
