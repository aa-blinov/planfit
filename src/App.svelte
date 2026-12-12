<script>
  import { Badge, Button, SegmentedControl, Slider, TextField, Toaster, toast } from '@monos/ui';
  import { Check, Copy, Link2, Moon, Sun } from 'lucide-svelte';
  import {
    PLANS,
    SLIDER_MAX_EXP,
    SLIDER_MIN_EXP,
    buildShareUrl,
    buildSummary,
    estimateAll,
    exponentFromRequests,
    formatMoney,
    formatNumber,
    formatRequests,
    parseShareParams,
    priceFor,
    recommend,
    requestsFromExponent,
    requestsPerDay,
  } from './lib/plans.js';

  const MODE_KEY = 'planfit:mode';

  // The estimate lives in the URL, so a link pasted into a thread reopens
  // the exact numbers being discussed.
  const initial =
    typeof window !== 'undefined'
      ? parseShareParams(window.location.search)
      : { requests: 250_000, billing: 'monthly', workspace: '' };
  const origin =
    typeof window !== 'undefined' ? window.location.origin + window.location.pathname.replace(/\/$/, '') : '';

  let mode = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-mode') || 'dark' : 'dark';
  let billing = initial.billing;
  let workspace = initial.workspace;
  let exponent = exponentFromRequests(initial.requests);
  let copiedSummary = false;
  let copiedLink = false;

  const billingOptions = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'annual', label: 'Annual -20%' },
  ];

  $: requests = requestsFromExponent(exponent);
  $: estimates = estimateAll(requests, billing);
  $: best = recommend(requests, billing);
  $: shareUrl = buildShareUrl(origin, { requests, billing, workspace });
  $: summary = buildSummary({ requests, billing, workspace, origin });

  // Keep the address bar in sync so copying the URL always shares the
  // estimate currently on screen.
  $: if (typeof window !== 'undefined') {
    window.history.replaceState(null, '', shareUrl);
  }

  const ticks = [
    { label: '10K', at: 10_000 },
    { label: '100K', at: 100_000 },
    { label: '1M', at: 1_000_000 },
    { label: '5M', at: 5_000_000 },
    { label: '20M', at: 20_000_000 },
  ].map((tick) => ({
    ...tick,
    pct: ((Math.log10(tick.at) - SLIDER_MIN_EXP) / (SLIDER_MAX_EXP - SLIDER_MIN_EXP)) * 100,
  }));

  // What staying one tier below the recommendation would cost instead:
  // the number a teammate actually argues about.
  $: belowIndex = PLANS.findIndex((p) => p.id === best.plan.id) - 1;
  $: belowEstimate = belowIndex >= 0 ? estimates[belowIndex] : null;
  $: savingVsBelow = belowEstimate && belowEstimate.total > best.total ? belowEstimate.total - best.total : 0;

  function toggleMode() {
    mode = mode === 'light' ? 'dark' : 'light';
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.setAttribute('data-mode', mode);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }

  async function copyText(text, kind) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      area.remove();
    }
    if (kind === 'summary') {
      copiedSummary = ok;
      if (ok) setTimeout(() => (copiedSummary = false), 1800);
      toast(ok ? { title: 'Slack summary copied', duration: 1800 } : { title: 'Clipboard blocked', tone: 'danger', duration: 2000 });
    } else {
      copiedLink = ok;
      if (ok) setTimeout(() => (copiedLink = false), 1800);
      toast(ok ? { title: 'Share link copied', duration: 1800 } : { title: 'Clipboard blocked', tone: 'danger', duration: 2000 });
    }
  }
</script>

<div class="flex min-h-screen flex-col bg-canvas font-mono text-ink">
  <header class="border-b border-line bg-canvas px-3 py-2.5 sm:px-5">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-2.5">
        <span class="text-sm font-semibold sm:text-base">planfit</span>
        <span class="hidden text-xs text-ink-faint md:inline">| Usage Tier Estimator for Remote Teams</span>
      </div>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <SegmentedControl options={billingOptions} bind:value={billing} label="Billing period" size="sm" />
        <Button variant="secondary" size="sm" class="px-2" on:click={toggleMode} aria-label="Toggle color mode" title="Toggle light / dark">
          {#if mode === 'light'}
            <Moon class="h-3.5 w-3.5" />
          {:else}
            <Sun class="h-3.5 w-3.5" />
          {/if}
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-5">
    <section class="rounded-ui border border-line bg-surface p-4 sm:p-5" aria-label="Monthly usage">
      <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h1 class="text-xs font-semibold uppercase tracking-wider text-ink-soft">Monthly API requests</h1>
          <p class="mt-1 text-4xl font-bold tabular-nums sm:text-5xl">
            {formatRequests(requests)}
            <span class="text-lg font-normal text-ink-faint">/ month</span>
          </p>
          <p class="mt-1 text-xs text-ink-faint tabular-nums">
            {formatNumber(requests)} requests, about {formatNumber(requestsPerDay(requests))} a day
          </p>
        </div>
        <div class="min-w-56 flex-1 sm:max-w-sm">
          <Slider
            label="Slide your usage"
            bind:value={exponent}
            min={SLIDER_MIN_EXP}
            max={SLIDER_MAX_EXP}
            step={0.01}
            format={(v) => formatRequests(requestsFromExponent(v))}
          />
          <div class="relative mt-1 h-4 text-[11px] text-ink-faint tabular-nums" aria-hidden="true">
            {#each ticks as tick}
              <span class="absolute -translate-x-1/2" style="left: {tick.pct}%;">{tick.label}</span>
            {/each}
          </div>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-ui bg-canvas px-3 py-2.5">
        <Badge tone="success" dot>Cheapest fit</Badge>
        <span class="text-sm">
          <strong>{best.plan.name}</strong> at
          <strong class="tabular-nums">{formatMoney(best.total)}/mo</strong>
          <span class="text-ink-soft">
            ({formatMoney(best.base)} base
            {#if best.overageRequests > 0}
              + {formatMoney(best.overageCost)} overage for {formatNumber(best.overageRequests)} extra requests
            {:else}
              , nothing extra)
            {/if}
          </span>
        </span>
        {#if savingVsBelow > 0}
          <span class="text-xs text-ink-faint">Saves {formatMoney(savingVsBelow)}/mo vs staying on {belowEstimate.plan.name}.</span>
        {/if}
      </div>
    </section>

    <section class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Plan tiers">
      {#each estimates as est}
        {@const isBest = est.plan.id === best.plan.id}
        <article
          class="rounded-ui border bg-surface p-4 {isBest ? 'border-ink' : 'border-line'}"
          aria-label="{est.plan.name} plan, estimated {formatMoney(est.total)} per month"
        >
          <div class="flex items-start justify-between gap-2">
            <h2 class="text-sm font-bold uppercase tracking-wider">{est.plan.name}</h2>
            {#if isBest}
              <Badge tone="success" dot>Cheapest fit</Badge>
            {/if}
          </div>
          <p class="mt-1 text-xs text-ink-faint">{est.plan.blurb}</p>
          <p class="mt-3">
            <span class="text-2xl font-bold tabular-nums">{formatMoney(priceFor(est.plan, billing))}</span>
            <span class="text-xs text-ink-soft">/mo{billing === 'annual' ? ', billed annually' : ''}</span>
          </p>
          <dl class="mt-3 space-y-1 text-xs text-ink-soft">
            <div class="flex justify-between gap-2">
              <dt>Included</dt>
              <dd class="tabular-nums text-ink">{formatNumber(est.plan.included)} req</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt>Overage</dt>
              <dd class="tabular-nums text-ink">${est.plan.overagePer1k.toFixed(2)} / 1k</dd>
            </div>
          </dl>
          <div class="mt-3 border-t border-line pt-3">
            <p class="text-xs text-ink-faint">Your estimate</p>
            <p class="text-xl font-bold tabular-nums">{formatMoney(est.total)}<span class="text-xs font-normal text-ink-soft">/mo</span></p>
            {#if est.fits}
              <p class="mt-1 text-xs text-success-text tabular-nums">Fits, {formatNumber(est.headroomRequests)} requests of headroom.</p>
            {:else}
              <p class="mt-1 text-xs text-ink-soft tabular-nums">
                Over by {formatNumber(est.overageRequests)} ({formatMoney(est.overageCost)} overage).
              </p>
            {/if}
          </div>
        </article>
      {/each}
    </section>

    <section class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start" aria-label="Share the estimate">
      <div class="rounded-ui border border-line bg-surface p-4">
        <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-xs font-semibold uppercase tracking-wider">Slack summary</h2>
          <span class="text-xs text-ink-faint">One click, paste into any thread</span>
        </div>
        <pre class="whitespace-pre-wrap rounded-ui bg-canvas p-3 text-xs leading-relaxed text-ink-soft">{summary}</pre>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" on:click={() => copyText(summary, 'summary')}>
            {#if copiedSummary}
              <Check class="h-3.5 w-3.5" />
            {:else}
              <Copy class="h-3.5 w-3.5" />
            {/if}
            <span>{copiedSummary ? 'Copied' : 'Copy Slack summary'}</span>
          </Button>
          <Button variant="secondary" size="sm" on:click={() => copyText(shareUrl, 'link')}>
            {#if copiedLink}
              <Check class="h-3.5 w-3.5" />
            {:else}
              <Link2 class="h-3.5 w-3.5" />
            {/if}
            <span>{copiedLink ? 'Copied' : 'Copy share link'}</span>
          </Button>
        </div>
      </div>

      <div class="rounded-ui border border-line bg-surface p-4">
        <h2 class="mb-2.5 text-xs font-semibold uppercase tracking-wider">For the thread</h2>
        <TextField label="Workspace name (optional)" variant="boxed" size="sm" placeholder="e.g. Acme" bind:value={workspace} />
        <p class="mt-3 text-xs leading-relaxed text-ink-faint">
          The link above always matches the numbers on screen. A teammate who opens it lands on this exact estimate,
          so the discussion happens over one shared set of figures instead of screenshots.
        </p>
      </div>
    </section>
  </main>

  <footer class="px-5 pb-4 text-center text-xs text-ink-faint">
    Estimates use published-style tiers with per-1k overage beyond the included quota. Annual billing is shown as its monthly equivalent.
  </footer>

  <Toaster position="bottom-right" />
</div>
