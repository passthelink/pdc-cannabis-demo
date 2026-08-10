export type Tier = "Reserve" | "Craft" | "Core" | "Value";

export const TIER_PRIORITY: Tier[] = ["Reserve", "Craft", "Core", "Value"];

export type Category = "Flower" | "Pre-Roll" | "Vape" | "Edible";

export type Location = {
  id: string;
  name: string;
  city: string;
  state: string;
  kind: "retail" | "production";
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  strain: string;
  category: Category;
  tier: Tier;
  unit: "g" | "unit";
  packageSize: number;
};

export type DailySale = {
  date: string;
  locationId: string;
  productId: string;
  unitsSold: number;
  onFloor: boolean;
};

export type InventorySnapshot = {
  locationId: string;
  productId: string;
  room: string;
  quantity: number;
  asOf: string;
};

export type ProcessingStage = "Flower Packaging" | "Pre-Roll Conversion" | "Vape Extraction" | "Edible Infusion";

export const PROCESSING_STAGES: ProcessingStage[] = ["Flower Packaging", "Pre-Roll Conversion", "Vape Extraction", "Edible Infusion"];

export type SaleChannel = "Retail Sale" | "Wholesale Sale" | "Outlet Sale";

export const SALE_CHANNELS: SaleChannel[] = ["Retail Sale", "Wholesale Sale", "Outlet Sale"];

export type HarvestBatch = {
  id: string;
  strain: string;
  harvestDate: string;
  wetWeightG: number;
  dryWeightG: number;
};

export type TraceLink = {
  source: string;
  target: string;
  valueG: number;
};

export type TraceFlow = {
  nodes: string[];
  links: TraceLink[];
};

export type DealStage = "Prospect" | "Sampling" | "Ordering" | "Repeat";

export type CrmAccount = {
  id: string;
  name: string;
  city: string;
  state: string;
  licenseType: "Retail" | "Cultivator" | "Manufacturer";
  dealStage: DealStage;
  buyerName: string;
  buyerTitle: string;
  buyerEmail: string;
  lastOrderDate: string | null;
  lastOrderValue: number | null;
  monthlyPotentialLbs: number;
};

export type ProductionSettings = {
  parSafetyStockDays: number;
  leadTimeDays: number;
};
