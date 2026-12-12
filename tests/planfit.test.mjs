// Unit tests for the pricing model, share URLs and the Slack summary.
// Run with plain Node: node tests/planfit.test.mjs

import assert from 'node:assert/strict';
import {
  PLANS,
  estimatePlan,
  estimateAll,
  recommend,
  priceFor,
  requestsFromExponent,
  exponentFromRequests,
  requestsPerDay,
  formatRequests,
  buildShareUrl,
  parseShareParams,
  buildSummary,
} from '../src/lib/plans.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

const plan = (id) => PLANS.find((p) => p.id === id);

check('the included quota is the cheapest way to cover small usage', () => {
  const est = estimatePlan(plan('starter'), 80_000);
  assert.equal(est.base, 29);
  assert.equal(est.overageRequests, 0);
  assert.equal(est.total, 29);
  assert.equal(est.fits, true);
  assert.equal(recommend(80_000).plan.id, 'starter');
});

check('overage makes the next tier cheaper than staying put past quota', () => {
  // 250k on Starter costs 29 + 150k * $0.90/1k = $164, more than Growth at $99.
  assert.equal(estimatePlan(plan('starter'), 250_000).total, 164);
  const best = recommend(250_000);
  assert.equal(best.plan.id, 'growth');
  assert.equal(best.total, 99);
});

check('crossovers follow total cost, not quota', () => {
  assert.equal(recommend(2_000_000).plan.id, 'scale');
  assert.equal(recommend(2_000_000).total, 249);

  // 8M still fits Scale cheaper via overage (249 + 3000 * 0.15 = 699) than
  // Enterprise flat (999), even though it exceeds the Scale quota.
  const at8m = recommend(8_000_000);
  assert.equal(at8m.plan.id, 'scale');
  assert.equal(at8m.total, 699);
  assert.equal(at8m.fits, false);

  assert.equal(recommend(12_000_000).plan.id, 'enterprise');
  assert.equal(recommend(12_000_000).total, 999);
});

check('annual billing lowers the monthly equivalent by 20 percent', () => {
  assert.equal(priceFor(plan('growth'), 'annual'), 79);
  assert.equal(recommend(250_000, 'annual').total, 79);
  assert.equal(priceFor(plan('growth'), 'monthly'), 99);
});

check('estimateAll keeps plan order and computes headroom', () => {
  const all = estimateAll(400_000);
  assert.deepEqual(all.map((e) => e.plan.id), ['starter', 'growth', 'scale', 'enterprise']);
  assert.equal(all[1].headroomRequests, 600_000);
  assert.equal(all[0].fits, false);
});

check('the log slider round-trips through exponents', () => {
  for (const exp of [4, 5, 6, 7]) {
    const requests = requestsFromExponent(exp);
    assert.ok(Math.abs(exponentFromRequests(requests) - exp) < 0.01, `${exp} -> ${requests}`);
  }
  assert.equal(requestsFromExponent(2), 10_000); // clamped at the slider floor
  assert.equal(requestsPerDay(30_000), 1000);
});

check('share URLs round-trip requests, billing and workspace', () => {
  const url = buildShareUrl('https://aa-blinov.github.io/planfit', {
    requests: 1_200_000,
    billing: 'annual',
    workspace: 'Acme',
  });
  const parsed = parseShareParams(new URL(url).search);
  assert.deepEqual(parsed, { requests: 1_200_000, billing: 'annual', workspace: 'Acme' });

  assert.deepEqual(parseShareParams(''), { requests: 250_000, billing: 'monthly', workspace: '' });
  assert.equal(parseShareParams('?r=999999999').requests, 50_000_000);
  assert.equal(parseShareParams('?r=nope').requests, 250_000);
});

check('the Slack summary carries usage, best fit, total and the link', () => {
  const summary = buildSummary({
    requests: 1_200_000,
    billing: 'monthly',
    workspace: 'Acme',
    origin: 'https://aa-blinov.github.io/planfit',
  });
  assert.match(summary, /\*PlanFit estimate\*/);
  assert.match(summary, /Usage: 1,200,000 requests\/month \(~40,000\/day\)/);
  assert.match(summary, /Best fit: Growth at \$99\/mo \(1,000,000 included, then \$0\.40 per extra 1k\)/);
  assert.match(summary, /Estimated total: \$179\/mo/);
  assert.match(summary, /Workspace: Acme/);
  assert.match(summary, /Details: https:\/\/aa-blinov\.github\.io\/planfit\/\?r=1200000/);

  const bare = buildSummary({ requests: 50_000 });
  assert.doesNotMatch(bare, /Workspace:/);
  assert.doesNotMatch(bare, /Details:/);
});

check('compact formatting stays short for the slider readout', () => {
  assert.equal(formatRequests(1_200_000), '1.2M');
  assert.equal(formatRequests(85_000), '85K');
});

console.log(`\nAll ${passed} checks passed.`);
