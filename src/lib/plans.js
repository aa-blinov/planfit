// Pure pricing model: plans, cheapest-fit estimation, shareable URL state
// and the Slack-ready summary. No DOM in here, so plain Node runs the tests.

export const PLANS = [
  { id: 'starter', name: 'Starter', monthly: 29, included: 100_000, overagePer1k: 0.9, blurb: 'Side projects and prototypes' },
  { id: 'growth', name: 'Growth', monthly: 99, included: 1_000_000, overagePer1k: 0.4, blurb: 'Products with real traffic' },
  { id: 'scale', name: 'Scale', monthly: 249, included: 5_000_000, overagePer1k: 0.15, blurb: 'High-volume APIs' },
  { id: 'enterprise', name: 'Enterprise', monthly: 999, included: 25_000_000, overagePer1k: 0.06, blurb: 'Platforms and partners' },
];

export const ANNUAL_FACTOR = 0.8;
export const DEFAULT_REQUESTS = 250_000;
export const MIN_REQUESTS = 1_000;
export const MAX_REQUESTS = 50_000_000;

// The slider moves on a log scale: linear steps would spend most of the
// track below 100k while the interesting crossovers live between 100k and
// 20M. Exponents keep every doubling the same distance apart.
export const SLIDER_MIN_EXP = Math.log10(10_000);
export const SLIDER_MAX_EXP = Math.log10(20_000_000);

export function requestsFromExponent(exp) {
  const clamped = Math.min(SLIDER_MAX_EXP, Math.max(SLIDER_MIN_EXP, exp));
  return Math.round(10 ** clamped / 1000) * 1000;
}

export function exponentFromRequests(requests) {
  const clamped = Math.min(MAX_REQUESTS, Math.max(MIN_REQUESTS, requests));
  return Math.log10(clamped);
}

export function requestsPerDay(requests) {
  return Math.round(requests / 30);
}

// Monthly-equivalent price. Annual billing is sold as 20% off, shown per
// month so the two modes stay comparable on one screen.
export function priceFor(plan, billing = 'monthly') {
  return billing === 'annual' ? Math.round(plan.monthly * ANNUAL_FACTOR) : plan.monthly;
}

export function estimatePlan(plan, requests, billing = 'monthly') {
  const base = priceFor(plan, billing);
  const overageRequests = Math.max(0, requests - plan.included);
  const overageCost = Math.round((overageRequests / 1000) * plan.overagePer1k * 100) / 100;
  return {
    plan,
    base,
    overageRequests,
    overageCost,
    total: Math.round(base + overageCost),
    fits: requests <= plan.included,
    headroomRequests: Math.max(0, plan.included - requests),
  };
}

export function estimateAll(requests, billing = 'monthly') {
  return PLANS.map((plan) => estimatePlan(plan, requests, billing));
}

// Cheapest total wins, overage included. A bigger plan with a small base
// can lose to a smaller plan paying overage, which is exactly the trade
// teams get wrong by eye.
export function recommend(requests, billing = 'monthly') {
  return estimateAll(requests, billing).reduce((best, current) =>
    current.total < best.total ? current : best,
  );
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const plain = new Intl.NumberFormat('en-US');

export function formatRequests(requests) {
  return compact.format(requests);
}

export function formatNumber(n) {
  return plain.format(Math.round(n));
}

export function formatMoney(n) {
  return `$${formatNumber(n)}`;
}

export function buildShareUrl(origin, { requests, billing = 'monthly', workspace = '' }) {
  const base = String(origin).replace(/\/$/, '');
  const params = new URLSearchParams();
  params.set('r', String(Math.round(requests)));
  if (billing === 'annual') params.set('billing', 'annual');
  const name = workspace.trim();
  if (name) params.set('ws', name.slice(0, 60));
  return `${base}/?${params.toString()}`;
}

export function parseShareParams(search) {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const raw = Number.parseInt(params.get('r') ?? '', 10);
  const requests = Number.isFinite(raw)
    ? Math.min(MAX_REQUESTS, Math.max(MIN_REQUESTS, raw))
    : DEFAULT_REQUESTS;
  return {
    requests,
    billing: params.get('billing') === 'annual' ? 'annual' : 'monthly',
    workspace: (params.get('ws') ?? '').slice(0, 60),
  };
}

// The one-click artifact for async threads: everything a teammate needs to
// judge the number without opening anything, plus the link that reopens
// this exact estimate. Slack mrkdwn, plain text otherwise.
export function buildSummary({ requests, billing = 'monthly', workspace = '', origin = '' }) {
  const best = recommend(requests, billing);
  const per = billing === 'annual' ? '/mo, billed annually' : '/mo';
  const lines = [
    '*PlanFit estimate*',
    `Usage: ${formatNumber(requests)} requests/month (~${formatNumber(requestsPerDay(requests))}/day)`,
    `Best fit: ${best.plan.name} at ${formatMoney(best.base)}${per} (${formatNumber(best.plan.included)} included, then $${best.plan.overagePer1k.toFixed(2)} per extra 1k)`,
    `Estimated total: ${formatMoney(best.total)}${per}`,
  ];
  const name = workspace.trim();
  if (name) lines.push(`Workspace: ${name}`);
  if (origin) lines.push(`Details: ${buildShareUrl(origin, { requests, billing, workspace })}`);
  return lines.join('\n');
}
