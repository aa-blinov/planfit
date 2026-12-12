# Changelog

All notable changes to PlanFit. Versions are ordered newest first.

## [Unreleased]

## 0.1.0 (2026-12-12)

### Added

- Usage slider over a logarithmic 10K to 20M monthly request range, with compact and per-day readouts and tick labels at true log positions.
- Four plan tiers (Starter, Growth, Scale, Enterprise) each priced at the current volume: base price, included quota, per-1k overage and estimated total, with fits/headroom or over-by status per card.
- Cheapest-fit recommendation by total cost including overage, with the saving versus staying one tier below.
- Monthly/annual billing toggle (annual shown as its monthly equivalent at -20%).
- One-click Slack summary in mrkdwn (usage, best fit, total, optional workspace, details link) and one-click share link; the estimate lives in the URL (`r`, `billing`, `ws`) so async teammates open identical numbers.
- Unit tests for the pricing model, crossovers, share URLs and the summary. Built on the house `@monos/ui` kit with light/dark themes, GitHub Pages deployment, and the house-standard repository layout from day one.
