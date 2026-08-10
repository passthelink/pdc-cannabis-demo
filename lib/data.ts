import locationsJson from "@/data/fixtures/locations.json";
import productsJson from "@/data/fixtures/products.json";
import dailySalesJson from "@/data/fixtures/dailySales.json";
import inventoryJson from "@/data/fixtures/inventory.json";
import settingsJson from "@/data/fixtures/settings.json";
import harvestBatchesJson from "@/data/fixtures/harvestBatches.json";
import traceFlowJson from "@/data/fixtures/traceFlow.json";
import crmAccountsJson from "@/data/fixtures/crmAccounts.json";
import { CrmAccount, DailySale, HarvestBatch, InventorySnapshot, Location, Product, ProductionSettings, Tier, TIER_PRIORITY, TraceFlow } from "./types";
import { allocateByTierPriority, averageDailyDemand, calculateParTarget, stockHealth, trueVelocity } from "./metrics";

export const locations = locationsJson as Location[];
export const products = productsJson as Product[];
export const dailySales = dailySalesJson as DailySale[];
export const inventory = inventoryJson as InventorySnapshot[];
export const settings = settingsJson as ProductionSettings;
export const harvestBatches = harvestBatchesJson as HarvestBatch[];
export const traceFlow = traceFlowJson as TraceFlow;
export const crmAccounts = crmAccountsJson as CrmAccount[];

export const retailLocations = locations.filter((l) => l.kind === "retail");

export function productById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function locationById(id: string): Location | undefined {
  return locations.find((l) => l.id === id);
}

// ---------- Retail Velocity & Inventory ----------
export type VelocityRow = {
  locationId: string;
  locationName: string;
  productId: string;
  productName: string;
  tier: Tier;
  velocity: number;
  onHand: number;
  parUnits: number;
  health: ReturnType<typeof stockHealth>;
};

export function getVelocityBoard(): VelocityRow[] {
  const rows: VelocityRow[] = [];
  for (const loc of retailLocations) {
    for (const product of products) {
      const salesForProduct = dailySales.filter((s) => s.productId === product.id);
      const salesForRow = salesForProduct.filter((s) => s.locationId === loc.id);
      const velocity = trueVelocity(salesForRow);
      const avgDailyDemand = averageDailyDemand(salesForProduct);
      const par = calculateParTarget(avgDailyDemand, settings.leadTimeDays, settings.parSafetyStockDays);
      const storeShareOfPar = par.parUnits / retailLocations.length;
      const onHand = inventory.find((i) => i.locationId === loc.id && i.productId === product.id)?.quantity ?? 0;
      rows.push({
        locationId: loc.id,
        locationName: loc.name,
        productId: product.id,
        productName: product.name,
        tier: product.tier,
        velocity,
        onHand,
        parUnits: storeShareOfPar,
        health: stockHealth(onHand, storeShareOfPar),
      });
    }
  }
  return rows.sort((a, b) => b.velocity - a.velocity);
}

// ---------- Production / PAR Planning ----------
export type ProductionPlanRow = {
  productId: string;
  productName: string;
  tier: Tier;
  systemAvgDailyDemand: number;
  parUnits: number;
  systemOnHand: number;
  netNeed: number;
};

export function getProductionPlan(): ProductionPlanRow[] {
  return products.map((product) => {
    const salesForProduct = dailySales.filter((s) => s.productId === product.id);
    const avgDailyDemand = averageDailyDemand(salesForProduct);
    const par = calculateParTarget(avgDailyDemand, settings.leadTimeDays, settings.parSafetyStockDays);
    const systemOnHand = inventory.filter((i) => i.productId === product.id).reduce((sum, i) => sum + i.quantity, 0);
    return {
      productId: product.id,
      productName: product.name,
      tier: product.tier,
      systemAvgDailyDemand: avgDailyDemand,
      parUnits: par.parUnits,
      systemOnHand,
      netNeed: Math.max(0, Math.round(par.parUnits - systemOnHand)),
    };
  });
}

export function getTierAllocation() {
  const plan = getProductionPlan();
  const demandByTier = TIER_PRIORITY.map((tier) => ({
    tier,
    demand: plan.filter((p) => p.tier === tier).reduce((sum, p) => sum + p.netNeed, 0),
  }));
  const totalNeed = demandByTier.reduce((sum, d) => sum + d.demand, 0);
  // Simulated available supply: enough to cover most, but not all, tiers —
  // illustrates the waterfall actually mattering.
  const availableSupply = Math.round(totalNeed * 0.72);
  return { allocations: allocateByTierPriority(availableSupply, demandByTier), availableSupply, totalNeed };
}

// ---------- Wholesale CRM Pipeline ----------
export function getCrmPipeline() {
  const stages: CrmAccount["dealStage"][] = ["Prospect", "Sampling", "Ordering", "Repeat"];
  return stages.map((stage) => ({
    stage,
    accounts: crmAccounts.filter((a) => a.dealStage === stage),
  }));
}

// ---------- Traceability ----------
export function getTraceFlow(): TraceFlow {
  return traceFlow;
}

export function getHarvestBatches(): HarvestBatch[] {
  return harvestBatches;
}
