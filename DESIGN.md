---
name: PlanFit
description: Visual system for the PlanFit usage tier estimator, built on the @monos/ui kit with the gruvbox theme in light and dark modes.
colors:
  canvas: "#282828"
  surface: "#3c3836"
  ink: "#ebdbb2"
  ink-soft: "#b1a491"
  line: "#504945"
  accent: "#83a598"
  danger: "#fb4934"
typography:
  body:
    fontFamily: "\"Medeo Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  title:
    fontFamily: "\"Medeo Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
rounded:
  md: "8px"
spacing:
  sm: "8px"
  md: "16px"
---

# Design system: PlanFit

## Overview

**Creative North Star: "The number, then the receipt"**

PlanFit is a one-question page built entirely from the owner's `@monos/ui` kit, in the gruvbox theme, dark by default with a persisted light mode, exactly like its sibling projects. One huge readout owns the top of the page: the monthly volume being priced. Below it, four plan cards price that same volume four ways, and the share panel turns the winner into a message. The kit chrome stays quiet; the only loud elements are the numbers themselves.

Key characteristics:

- Built from kit components: Button, SegmentedControl, Slider, TextField, Badge and Toaster.
- Bordered `bg-surface` panels on the `bg-canvas` ground; the recommendation strip and the summary well drop back to `bg-canvas`.
- One highlighted card at a time (the cheapest fit), marked by border and a success badge, never by color alone.
- Flat: no shadows. Depth is surface contrast plus borders.

## Colors

The kit's gruvbox tokens carry the values (frontmatter shows the dark set; light mode swaps to the warm paper ramp).

### Semantic tokens

- **Canvas** (`#282828` dark): the page ground and the wells behind the recommendation strip and the summary text.
- **Surface** (`#3c3836` dark): panels and plan cards.
- **Ink scale** (`#ebdbb2`, `#b1a491` dark): text, soft text, faint hints.
- **Line** (`#504945` dark): every 1px border. The recommended card swaps it for ink.
- **Success** (kit token): the "Cheapest fit" badge, the fits-with-headroom status line. It is the only status color in the product; overage reads in plain soft ink, because overage on a bigger tier is information, not an error.

### Named rules

**The kit rule.** If a control exists in `@monos/ui`, PlanFit uses it instead of hand-rolling a lookalike.

**The ground rule.** The recommendation strip and the summary sit on `bg-canvas`, inside their panels, so output reads as a well next to the controls that produced it.

## Typography

**Display Font:** Medeo Mono (the kit's monospace), bold for the wordmark and the usage readout
**Body Font:** Medeo Mono, ui-monospace fallback stack from the kit preset

Hierarchy, real values:

- **Usage readout:** 36-48px bold tabular — the compact figure (`1.2M`) with a faint `/ month` suffix.
- **Panel heading:** 12px semibold uppercase, tracked — Monthly API requests, Slack summary.
- **Plan name:** 14px bold uppercase — Starter, Growth, Scale, Enterprise.
- **Price:** 24px bold tabular for the tier price, 20px for your estimate on the card.
- **Body and controls:** kit sizes via components (sm 12px, md 14px), tabular numbers everywhere a figure appears.
- **Summary text:** 12px relaxed leading in a `bg-canvas` well, wrapping (it is prose for a chat thread, unlike code).

## Layout

One column, reading top to bottom in the order a decision is made: hero panel (readout left, slider right on wide screens), the recommendation strip inside it, the four plan cards in a 1/2/4-column responsive grid, then the share split (summary well beside the workspace field). Container is `max-w-7xl`, page padding 12-20px by breakpoint. The hero slider column takes the remaining width beside the readout and collapses under it on narrow screens. Tick labels under the slider sit at their true logarithmic positions (10K at 0 percent, 20M at 100 percent), not evenly spaced: the axis is honest about scale.

## Elevation & Depth

Flat, per the kit. No shadows anywhere. Separation is border plus surface contrast; emphasis is the ink border on the recommended card and the success badge. The hero readout wins attention by size and weight alone.

## Shapes

One radius strategy, the kit's: `rounded-ui` (8px) on panels, cards and controls, 6px nowhere else needed. Borders are 1px `border-line` except the recommended card's ink border. No pills, no gradients.

## Components

### Buttons

Kit `Button`: `variant="primary" size="sm"` for Copy Slack summary (the one primary action, the point of the page), `variant="secondary"` for Copy share link and the theme toggle. Successful copies flip the label to "Copied" with a check icon and fire a kit toast; the label change is the persistent signal, the toast is transient.

### Slider and segmented controls

The usage slider is the kit `Slider` on a log scale, formatted through the compact number formatter, with tick labels positioned by true log percentage. Billing is a kit `SegmentedControl` (Monthly / Annual -20%) in the header; repricing is instantaneous and total, there is no apply step.

### Plan cards

Kit-token panels, not the kit Card component: a hand-built card keeps the estimate block legible. Each card is name plus blurb, price, included quota and overage rate rows, then a ruled estimate block ("Your estimate", total, fits-or-over-by line). The recommended card gets the ink border and the success "Cheapest fit" badge in its header row.

### Share panel

The summary renders in a `bg-canvas` well in Slack mrkdwn (`*PlanFit estimate*` bold header, plain lines). It wraps like prose. Beside it, the optional workspace `TextField` (boxed) and one explanatory paragraph in faint ink. The well never shows a stale figure: it is derived from the same estimate objects as the cards.

## Do's and Don'ts

### Do:

- **Do** keep every figure tabular; a column of prices must not jitter as the slider moves.
- **Do** state status in words ("Fits, 3,800,000 requests of headroom", "Over by 200,000") in addition to any color.
- **Do** keep the recommendation strip inside the hero panel, directly under the slider that produced it.

### Don't:

- **Don't** color overage red; it is a normal cost on the cheaper paths this page exists to reveal.
- **Don't** evenly space the slider ticks; their positions are the logarithm, drawn honestly.
- **Don't** add a second primary-colored action beside Copy Slack summary.
- **Don't** add shadows, gradients or celebration animation when the recommendation changes; the number changing is the event.
