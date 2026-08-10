// Deterministic synthetic dataset generator. Run with:
//   npx tsx lib/generateFixtures.ts
// Writes committed JSON fixtures under data/fixtures/ — the app has no
// database and no runtime data generation; this script is the only place
// randomness happens, and it's seeded so the output is reproducible.
import fs from "node:fs";
import path from "node:path";
import { CRM_ACCOUNTS, PRODUCTS, RETAIL_LOCATIONS } from "./catalog";
import { mulberry32, pick, randInt, randFloat, addDays } from "./rng";
import { CrmAccount, DailySale, DealStage, HarvestBatch, InventorySnapshot, PROCESSING_STAGES, ProcessingStage, ProductionSettings, SALE_CHANNELS, Tier, TraceFlow } from "./types";
import { averageDailyDemand, calculateParTarget, stockHealth } from "./metrics";

const rand = mulberry32(20260701);
const OUT_DIR = path.join(__dirname, "..", "data", "fixtures");
const START_DATE = "2026-06-20";
const NUM_DAYS = 45;
const DATES = Array.from({ length: NUM_DAYS }, (_, i) => addDays(START_DATE, i));

const TIER_BASE_RATE: Record<Tier, number> = { Reserve: 1.4, Craft: 2.4, Core: 4.0, Value: 6.0 };
const STORE_MULTIPLIER: Record<string, number> = { "loc-riverside": 1.2, "loc-harborview": 0.9, "loc-millbrook": 1.0 };

function weekendBoost(date: string): number {
  const day = new Date(date + "T00:00:00Z").getUTCDay();
  return day === 5 || day === 6 ? 1.3 : 1.0;
}

// ---------- Daily sales (with occasional stockout windows) ----------
const dailySales: DailySale[] = [];
for (const loc of RETAIL_LOCATIONS) {
  for (const product of PRODUCTS) {
    const baseRate = TIER_BASE_RATE[product.tier] * STORE_MULTIPLIER[loc.id];
    const hasStockout = rand() < 0.2;
    const stockoutStart = hasStockout ? randInt(rand, 5, NUM_DAYS - 10) : -1;
    const stockoutLen = hasStockout ? randInt(rand, 3, 8) : 0;

    DATES.forEach((date, dayIndex) => {
      const inStockoutWindow = hasStockout && dayIndex >= stockoutStart && dayIndex < stockoutStart + stockoutLen;
      const onFloor = !inStockoutWindow;
      const rate = onFloor ? baseRate * weekendBoost(date) * randFloat(rand, 0.6, 1.4) : 0;
      const unitsSold = onFloor ? Math.max(0, Math.round(rate)) : 0;
      dailySales.push({ date, locationId: loc.id, productId: product.id, unitsSold, onFloor });
    });
  }
}

// ---------- Inventory snapshots (as of the last date in the window) ----------
const asOf = DATES[DATES.length - 1];
const settings: ProductionSettings = { parSafetyStockDays: 21, leadTimeDays: 7 };
const inventory: InventorySnapshot[] = [];
for (const loc of RETAIL_LOCATIONS) {
  for (const product of PRODUCTS) {
    const salesForProductSystemWide = dailySales.filter((s) => s.productId === product.id);
    const avgDailyDemand = averageDailyDemand(salesForProductSystemWide);
    const par = calculateParTarget(avgDailyDemand, settings.leadTimeDays, settings.parSafetyStockDays);
    // Randomize where each store lands relative to its share of system par,
    // so the stock-health view shows a realistic mix of critical/low/healthy/overstock.
    const storeShareOfPar = par.parUnits / RETAIL_LOCATIONS.length;
    const quantity = Math.max(0, Math.round(storeShareOfPar * randFloat(rand, 0.15, 2.1)));
    const room = rand() < 0.85 ? `Sales Floor - ${loc.name}` : `Overflow Room - ${loc.name}`;
    inventory.push({ locationId: loc.id, productId: product.id, room, quantity, asOf });
  }
}

// ---------- Harvest batches + traceability flow ----------
const STRAINS = ["Sunset Sherbet", "Nova Haze", "Velvet OG", "Ember Diesel", "Frostbite", "Golden Ratio", "Solstice Sour", "Low Tide"];
const harvestBatches: HarvestBatch[] = STRAINS.map((strain, i) => {
  const wetWeightG = randInt(rand, 18000, 42000);
  const dryWeightG = Math.round(wetWeightG * randFloat(rand, 0.22, 0.27));
  return {
    id: `H-2026-${String(100 + i)}`,
    strain,
    harvestDate: addDays(START_DATE, -randInt(rand, 10, 40)),
    wetWeightG,
    dryWeightG,
  };
});

const CHANNELS = SALE_CHANNELS;

function splitAmong<T extends string>(total: number, buckets: readonly T[], weights: number[]): Record<T, number> {
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const result = {} as Record<T, number>;
  let remaining = total;
  buckets.forEach((b, i) => {
    const isLast = i === buckets.length - 1;
    const amount = isLast ? remaining : Math.round((total * weights[i]) / weightSum);
    result[b] = amount;
    remaining -= amount;
  });
  return result;
}

const traceLinks: TraceFlow["links"] = [];
const stageTotals: Record<ProcessingStage, number> = { "Flower Packaging": 0, "Pre-Roll Conversion": 0, "Vape Extraction": 0, "Edible Infusion": 0 };

for (const batch of harvestBatches) {
  const weights = PROCESSING_STAGES.map(() => randFloat(rand, 0.5, 1.5));
  const split = splitAmong(batch.dryWeightG, PROCESSING_STAGES, weights);
  for (const stage of PROCESSING_STAGES) {
    if (split[stage] > 0) {
      traceLinks.push({ source: batch.id, target: stage, valueG: split[stage] });
      stageTotals[stage] += split[stage];
    }
  }
}

const TIERS: Tier[] = ["Reserve", "Craft", "Core", "Value"];
const tierTotals: Record<Tier, number> = { Reserve: 0, Craft: 0, Core: 0, Value: 0 };
for (const stage of PROCESSING_STAGES) {
  const weights = TIERS.map(() => randFloat(rand, 0.4, 1.6));
  const split = splitAmong(stageTotals[stage], TIERS, weights);
  for (const tier of TIERS) {
    if (split[tier] > 0) {
      traceLinks.push({ source: stage, target: tier, valueG: split[tier] });
      tierTotals[tier] += split[tier];
    }
  }
}

for (const tier of TIERS) {
  const weights = CHANNELS.map((c) => (c === "Wholesale Sale" ? 1.4 : c === "Retail Sale" ? 1.6 : 0.6));
  const split = splitAmong(tierTotals[tier], CHANNELS, weights);
  for (const channel of CHANNELS) {
    if (split[channel] > 0) {
      traceLinks.push({ source: tier, target: channel, valueG: split[channel] });
    }
  }
}

const traceFlow: TraceFlow = {
  nodes: [...harvestBatches.map((b) => b.id), ...PROCESSING_STAGES, ...TIERS, ...CHANNELS],
  links: traceLinks,
};

// ---------- CRM accounts ----------
function pickDealStage(): DealStage {
  const r = rand();
  if (r < 0.2) return "Prospect";
  if (r < 0.45) return "Sampling";
  if (r < 0.7) return "Ordering";
  return "Repeat";
}
const crmAccounts: CrmAccount[] = CRM_ACCOUNTS.map((acct) => {
  const dealStage = pickDealStage();
  const hasOrder = dealStage === "Ordering" || dealStage === "Repeat";
  const lastOrderDate = hasOrder ? addDays(asOf, -randInt(rand, 1, 28)) : dealStage === "Sampling" ? addDays(asOf, -randInt(rand, 1, 10)) : null;
  const pricePerLb = randFloat(rand, 1500, 2200, 0);
  const lastOrderValue = hasOrder ? Math.round(acct.monthlyPotentialLbs * randFloat(rand, 0.3, 1.1) * pricePerLb) : dealStage === "Sampling" ? Math.round(randFloat(rand, 200, 600)) : null;
  return { ...acct, dealStage, lastOrderDate, lastOrderValue };
});

// ---------- Write fixtures ----------
fs.mkdirSync(OUT_DIR, { recursive: true });
const write = (name: string, data: unknown) => fs.writeFileSync(path.join(OUT_DIR, `${name}.json`), JSON.stringify(data, null, 2));

write("locations", RETAIL_LOCATIONS.concat([{ id: "loc-cultivation", name: "Cultivation Campus", city: "Millbrook", state: "MA", kind: "production" }]));
write("products", PRODUCTS);
write("dailySales", dailySales);
write("inventory", inventory);
write("settings", settings);
write("harvestBatches", harvestBatches);
write("traceFlow", traceFlow);
write("crmAccounts", crmAccounts);

console.log(`Wrote fixtures to ${OUT_DIR}`);
console.log(`  dailySales: ${dailySales.length} rows`);
console.log(`  inventory: ${inventory.length} rows`);
console.log(`  crmAccounts: ${crmAccounts.length} rows`);
console.log(`  traceFlow: ${traceFlow.nodes.length} nodes, ${traceFlow.links.length} links`);
