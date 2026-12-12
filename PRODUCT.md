# Product

<!-- impeccable:product-schema 1 -->

## Platform

Web. A single-page estimator that runs entirely in the browser and is published on GitHub Pages. There is no server, no account and no analytics: the estimate lives in the URL, so sharing it needs no backend at all.

## Users

Engineering and product teammates on distributed teams who need to pick an API plan tier for a projected monthly request volume, and who make that call asynchronously in chat threads rather than in a meeting. They paste numbers at each other across timezones; screenshots of calculators are where those discussions go to die.

## Product Purpose

PlanFit answers one question fast: at this many monthly requests, which tier costs the least in total, overage included? It shows every tier priced at the same volume so the trade-off is visible, names the saving versus the tier below the recommendation, and turns the answer into a one-click Slack summary plus a link that reopens the identical estimate. Success is a thread where everyone argues over the same figures and closes the decision without a follow-up call.

## Positioning

Generic pricing calculators quote the tier whose quota fits your volume. PlanFit prices every tier at your volume, overage included, because the cheapest answer is often a smaller tier paying overage rather than the first tier that fits. Add a shareable URL state and a summary formatted for Slack, and the estimate becomes a message a distributed team can act on without opening anything else.

## Operating Context

A teammate opens the hosted page (or a link from a thread), slides to the projected volume, optionally sets the workspace name, checks the recommendation and the saving, then pastes the copied summary into Slack or copies the link for the ticket. Hours later, in another timezone, the next person opens the link and lands on the same numbers.

## Capabilities and Constraints

Confirmed capabilities:

- Logarithmic usage slider from 10K to 20M monthly requests, with per-day figures alongside.
- Four tiers (Starter, Growth, Scale, Enterprise), each priced at the current volume: base, included quota, per-1k overage, estimated total, headroom or overage amount.
- Cheapest-fit recommendation by total cost, with the saving versus one tier below.
- Monthly/annual billing toggle (annual shown as its monthly equivalent at -20%).
- One-click Slack summary (mrkdwn) and one-click share link; the URL always mirrors the on-screen estimate.
- Light/dark themes from the house kit, persisted locally.

Constraints that future work must preserve:

- The summary and the cards must come from the same computation in `src/lib/plans.js`; they can never disagree.
- Cheapest means lowest estimated total including overage, never merely the smallest tier whose quota fits.
- The estimate must survive being pasted as a URL: `r`, `billing` and `ws` parameters are the whole state.
- Honest arithmetic only: no invented discounts, no fake "limited offer" pressure, totals rounded to whole dollars and labeled estimates.

Explicitly not built, and not to be assumed: real vendor pricing data or live price fetching, seat-based pricing, accounts, saved scenarios, server persistence, telemetry, and any Slack app integration beyond copy-paste text.

## Brand Commitments

The name PlanFit, lowercase in the top bar (`planfit`) with the descriptor "Usage Tier Estimator for Remote Teams". The voice is plain and numerical: buttons say "Copy Slack summary", not "Share the love". The four tier names and prices in `src/lib/plans.js` are the product's public numbers; changing them changes every summary already pasted into threads, so treat edits there as pricing changes, not copy tweaks.

## Evidence on Hand

Real and verifiable in this repository: the running estimator (`src/App.svelte` on `@monos/ui`), the pure pricing/share module and its unit tests (`tests/planfit.test.mjs`, 9 checks), the production build into `dist/`, the screenshot in `docs/screenshots/main.png`, and the deployed site at <https://aa-blinov.github.io/planfit/>.

Not on hand, and not to be invented: any real vendor's current pricing (the tiers here are an illustrative model, stated as such in the footer), user counts, testimonials, or conversion claims. There is no telemetry in the product.

## Product Principles

1. **The pasted summary is the product.** The page exists so a thread gets correct numbers in one click; everything else is staging for that copy.
2. **Price every tier at the same volume.** Showing only the fitting tier hides the overage trade-off that decides real bills.
3. **The link is the meeting.** If the URL does not reproduce the estimate exactly, async discussion falls back to screenshots.
4. **Built on the house kit.** The interface uses `@monos/ui` components and tokens, so PlanFit looks like the rest of the collection in light and dark alike; the pure pricing module underneath stays framework-free either way.
5. **Estimates say they are estimates.** Rounded totals, stated assumptions, no dark patterns.

## Accessibility & Inclusion

The slider is a native range input with slider semantics and keyboard support (arrows move it), cards are articles with headings, status lines carry text ("Fits, N requests of headroom") instead of color alone, and copy actions give both button-state and toast feedback. Themes come from the kit with persisted light/dark choice. Known limit, stated honestly: the per-day and compact figures duplicate information intentionally for scanning speed, and screen-reader output will read both; that redundancy is accepted.
