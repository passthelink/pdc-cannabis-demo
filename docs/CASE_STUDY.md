# Case study: building a zero-infrastructure ops demo

This doc is the "why," not the "what" — the README covers screens and stack. This
covers the decisions behind them, written the way I'd walk a hiring manager through
the code.

## Why there's no database

The instinct when demoing a "data platform" is to stand up Postgres, write a schema,
and seed it. I didn't, for one reason: **this app never writes anything.** Every
screen is a read over a fixed dataset. A database earns its cost when something
needs to be created, updated, or queried ad hoc — none of that is true here. Adding
one would only add failure modes a recruiter could hit: a cold-started free-tier
instance, a expired connection string, a migration that didn't run.

Instead, [`lib/generateFixtures.ts`](../lib/generateFixtures.ts) runs **once**,
produces JSON, and commits it. Server Components in `app/*/page.tsx` import that
JSON and treat it exactly like a query result — the aggregation layer in
[`lib/data.ts`](../lib/data.ts) doesn't know or care that its "database" is a file.
If this ever needed to become a real backend, that's the seam: swap what `lib/data.ts`
reads from, and every page above it is unaffected.

## Deterministic data, on purpose

`generateFixtures.ts` seeds a [mulberry32](../lib/rng.ts) PRNG with a fixed integer
instead of using `Math.random()`. Practical reason: **regenerating the dataset
produces byte-identical JSON**, so a change to the generator shows up as a normal,
reviewable diff in `data/fixtures/*.json` instead of churning the entire dataset on
every run. It's the same instinct as fixing a random seed in a test suite — anything
downstream that depends on "does this look right" needs the input to hold still.

## TRUE velocity: why dividing by calendar days is wrong

The obvious metric for "how fast does this sell" is `units_sold ÷ days`. It's also
wrong the moment a product goes out of stock. A product that sells 4 units/day but
was out of stock for a third of the month looks — by the naive math — like it sells
slower than a mediocre product that never ran out. That's backwards: the stockout
*is* the demand signal.

```ts
// lib/metrics.ts
export function trueVelocity(sales: DailySale[]): number {
  const unitsSold = sales.reduce((sum, s) => sum + s.unitsSold, 0);
  const daysOnFloor = sales.filter((s) => s.onFloor).length;
  if (daysOnFloor === 0) return 0;
  return unitsSold / daysOnFloor;
}
```

Dividing by days *on the floor* instead of calendar days means a stockout shortens
the denominator instead of padding it with zero-sale days. The synthetic dataset
bakes in ~20% of product/store pairs having a randomized stockout window
specifically so this distinction is visible in the demo rather than theoretical.

## Safety stock: system-wide, not per-store max

[`calculateParTarget`](../lib/metrics.ts) sizes the safety buffer off total demand
across every store, not the single worst-performing store:

```ts
export function calculateParTarget(avgDailyDemandSystemWide: number, leadTimeDays: number, safetyStockDays: number): ParTarget {
  const parUnits = avgDailyDemandSystemWide * (leadTimeDays + safetyStockDays);
  ...
}
```

Sizing off the max store is the easy mistake: it feels conservative, but it means
every store carries a buffer sized for the worst store's bad week, all the time.
Demand variance across independent stores partially cancels out when pooled — one
store running hot while another runs cold is the common case, not the exception —
so a system-wide buffer covers the same risk with meaningfully less total
inventory sitting idle.

## The allocation waterfall

When produced supply can't cover total demand, *something* has to give — the
question is what, predictably. [`allocateByTierPriority`](../lib/metrics.ts) drains
available supply through tiers in a fixed priority order, and whatever's left
under-supplied absorbs the entire shortfall:

```ts
export function allocateByTierPriority(availableSupply: number, demandByTier: TierDemand[]): TierAllocation[] {
  const byTier = new Map(demandByTier.map((d) => [d.tier, d.demand]));
  let remaining = availableSupply;
  return TIER_PRIORITY.map((tier) => {
    const demand = byTier.get(tier) ?? 0;
    const fulfilled = Math.min(demand, Math.max(remaining, 0));
    remaining -= fulfilled;
    return { tier, demand, fulfilled, shortfall: demand - fulfilled };
  });
}
```

In the committed dataset this isn't hypothetical: `Reserve` and `Craft` fully clear,
and `Core` absorbs a real ~62-unit shortfall while `Value` — last in demand that
cycle — needs nothing at all. The [Production / PAR screen](../app/production/page.tsx)
renders that exact split as a stacked bar so the "who gets shorted" answer is a
glance, not a spreadsheet.

## The hand-written Sankey

[`lib/sankey.ts`](../lib/sankey.ts) doesn't use d3-sankey. The layout is short
enough to own outright, and owning it meant control over exactly how flow
conservation is enforced:

1. **Node value is derived from links, not stored.** A node's height comes from the
   sum of its incoming links, except for source-column nodes (harvest batches),
   which have no incoming links and use outgoing sum instead.
2. **One global pixel scale.** Every column's total flow is the same grand total
   (mass isn't created or destroyed between harvest and sale channel, only split),
   so a single `scale = availableHeight ÷ grandTotal` keeps a gram the same number
   of pixels tall in every column — a shortcut d3-sankey doesn't take because it
   supports layouts where that isn't true.
3. **Deterministic link stacking.** Multiple ribbons entering or leaving the same
   node are stacked by iterating the link list in a fixed order and accumulating an
   offset per node — no sorting heuristics, no overlap, and the same input always
   produces the same picture.

The trade-off, honestly: this layout assumes conservation (every column sums to the
same total) and a fixed column order. A general-purpose Sankey — arbitrary graphs,
cycles, unequal totals — is a harder problem that d3-sankey actually solves. I
didn't need that problem solved; I needed *this* one, small enough to read in one
sitting.

## Color and accessibility

The categorical palette (tier colors), status colors (stock health), and contrast
targets aren't picked by eye — they come from a validated palette system with fixed
hue ordering for colorblind-safety and a reserved, non-overlapping status palette so
a "critical" badge never gets confused with a categorical series. Both light and
dark mode are first-class, driven by CSS custom properties in
[`app/globals.css`](../app/globals.css) rather than a duplicated component tree.

## What I'd do differently with more time

- The Sankey's hover feedback is a native SVG `<title>` tooltip, not a custom
  positioned tooltip with a crosshair — a deliberate scope cut for a form that
  isn't one of the standard chart types, not an oversight.
- The retail inventory board filters by store via a query param round-trip
  (server-rendered) rather than client-side state — fine at this data size, would
  need to move client-side before this pattern scaled to a real per-second filter
  UI.
- There's no test suite. For a demo whose entire "backend" is a pure function over
  static JSON, I verified correctness by hand-checking the generated numbers
  against the formulas (documented above); a real version of this would have unit
  tests on `lib/metrics.ts` and `lib/sankey.ts` before anything else.
