import { DailySale, Tier, TIER_PRIORITY } from "./types";

/**
 * TRUE velocity: units sold per day the item was actually available on the
 * floor, not per calendar day. A product out of stock for half the window
 * shouldn't look half as popular as one that was always in stock.
 */
export function trueVelocity(sales: DailySale[]): number {
  const unitsSold = sales.reduce((sum, s) => sum + s.unitsSold, 0);
  const daysOnFloor = sales.filter((s) => s.onFloor).length;
  if (daysOnFloor === 0) return 0;
  return unitsSold / daysOnFloor;
}

export type ParTarget = {
  avgDailyDemand: number;
  leadTimeDays: number;
  safetyStockDays: number;
  parUnits: number;
};

/**
 * PAR target = coverage for the replenishment lead time, plus a safety
 * buffer sized in days of demand. The safety buffer is sized against total
 * system-wide demand, not the max of any single store — a store having a
 * bad week shouldn't inflate the buffer everywhere else.
 */
export function calculateParTarget(avgDailyDemandSystemWide: number, leadTimeDays: number, safetyStockDays: number): ParTarget {
  const parUnits = avgDailyDemandSystemWide * (leadTimeDays + safetyStockDays);
  return { avgDailyDemand: avgDailyDemandSystemWide, leadTimeDays, safetyStockDays, parUnits };
}

export type TierDemand = { tier: Tier; demand: number };
export type TierAllocation = { tier: Tier; demand: number; fulfilled: number; shortfall: number };

/**
 * Waterfall allocation: available supply is drained through tiers in
 * priority order (Reserve first) until either demand or supply runs out.
 * Lower tiers absorb the shortfall when supply is constrained.
 */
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

export function averageDailyDemand(sales: DailySale[]): number {
  const byDate = new Map<string, number>();
  for (const s of sales) {
    byDate.set(s.date, (byDate.get(s.date) ?? 0) + s.unitsSold);
  }
  const days = byDate.size;
  if (days === 0) return 0;
  const total = [...byDate.values()].reduce((a, b) => a + b, 0);
  return total / days;
}

export function stockHealth(onHand: number, parUnits: number): "critical" | "low" | "healthy" | "overstock" {
  if (parUnits <= 0) return "healthy";
  const ratio = onHand / parUnits;
  if (ratio < 0.25) return "critical";
  if (ratio < 0.6) return "low";
  if (ratio > 1.75) return "overstock";
  return "healthy";
}
