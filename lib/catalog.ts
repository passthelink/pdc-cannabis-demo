import { CrmAccount, Location, Product } from "./types";

// Curated catalog data (fictional). Only transactional/time-series data is
// randomly generated — catalogs and account rosters are hand-authored, same
// as a real operator's product/account master data would be.

export const LOCATIONS: Location[] = [
  { id: "loc-riverside", name: "Riverside", city: "Riverside", state: "MA", kind: "retail" },
  { id: "loc-harborview", name: "Harborview", city: "Harborview", state: "MA", kind: "retail" },
  { id: "loc-millbrook", name: "Millbrook", city: "Millbrook", state: "MA", kind: "retail" },
  { id: "loc-cultivation", name: "Cultivation Campus", city: "Millbrook", state: "MA", kind: "production" },
];

export const RETAIL_LOCATIONS = LOCATIONS.filter((l) => l.kind === "retail");

export const PRODUCTS: Product[] = [
  // Reserve tier
  { id: "p-reserve-sunset-35", sku: "RES-SS-35", name: "Sunset Sherbet 3.5g", strain: "Sunset Sherbet", category: "Flower", tier: "Reserve", unit: "g", packageSize: 3.5 },
  { id: "p-reserve-sunset-7", sku: "RES-SS-7", name: "Sunset Sherbet 7g", strain: "Sunset Sherbet", category: "Flower", tier: "Reserve", unit: "g", packageSize: 7 },
  { id: "p-reserve-nova-35", sku: "RES-NH-35", name: "Nova Haze 3.5g", strain: "Nova Haze", category: "Flower", tier: "Reserve", unit: "g", packageSize: 3.5 },
  { id: "p-reserve-pr", sku: "RES-SS-PR1", name: "Sunset Sherbet Pre-Roll", strain: "Sunset Sherbet", category: "Pre-Roll", tier: "Reserve", unit: "unit", packageSize: 1 },

  // Craft tier
  { id: "p-craft-velvet-35", sku: "CRF-VOG-35", name: "Velvet OG 3.5g", strain: "Velvet OG", category: "Flower", tier: "Craft", unit: "g", packageSize: 3.5 },
  { id: "p-craft-velvet-14", sku: "CRF-VOG-14", name: "Velvet OG 14g", strain: "Velvet OG", category: "Flower", tier: "Craft", unit: "g", packageSize: 14 },
  { id: "p-craft-ember-35", sku: "CRF-ED-35", name: "Ember Diesel 3.5g", strain: "Ember Diesel", category: "Flower", tier: "Craft", unit: "g", packageSize: 3.5 },
  { id: "p-craft-pr2", sku: "CRF-VOG-PR2", name: "Velvet OG Pre-Roll 2-Pack", strain: "Velvet OG", category: "Pre-Roll", tier: "Craft", unit: "unit", packageSize: 2 },
  { id: "p-craft-vape", sku: "CRF-VP-05", name: "Ember Diesel Vape 0.5g", strain: "Ember Diesel", category: "Vape", tier: "Craft", unit: "g", packageSize: 0.5 },

  // Core tier
  { id: "p-core-frost-14", sku: "COR-FB-14", name: "Frostbite 14g", strain: "Frostbite", category: "Flower", tier: "Core", unit: "g", packageSize: 14 },
  { id: "p-core-frost-28", sku: "COR-FB-28", name: "Frostbite 28g", strain: "Frostbite", category: "Flower", tier: "Core", unit: "g", packageSize: 28 },
  { id: "p-core-golden-14", sku: "COR-GR-14", name: "Golden Ratio 14g", strain: "Golden Ratio", category: "Flower", tier: "Core", unit: "g", packageSize: 14 },
  { id: "p-core-solstice-28", sku: "COR-SS2-28", name: "Solstice Sour 28g", strain: "Solstice Sour", category: "Flower", tier: "Core", unit: "g", packageSize: 28 },
  { id: "p-core-pr5", sku: "COR-FB-PR5", name: "Frostbite Pre-Roll 5-Pack", strain: "Frostbite", category: "Pre-Roll", tier: "Core", unit: "unit", packageSize: 5 },
  { id: "p-core-vape1", sku: "COR-VP-05A", name: "Golden Ratio Vape 0.5g", strain: "Golden Ratio", category: "Vape", tier: "Core", unit: "g", packageSize: 0.5 },
  { id: "p-core-vape2", sku: "COR-VP-05B", name: "Solstice Sour Vape 0.5g", strain: "Solstice Sour", category: "Vape", tier: "Core", unit: "g", packageSize: 0.5 },
  { id: "p-core-gummies-10", sku: "COR-GUM-10", name: "Citrus Gummies 10mg (10-pack)", strain: "N/A", category: "Edible", tier: "Core", unit: "unit", packageSize: 10 },
  { id: "p-core-gummies-100", sku: "COR-GUM-100", name: "Citrus Gummies 100mg (10-pack)", strain: "N/A", category: "Edible", tier: "Core", unit: "unit", packageSize: 10 },

  // Value tier
  { id: "p-value-lowtide-28", sku: "VAL-LT-28", name: "Low Tide 28g", strain: "Low Tide", category: "Flower", tier: "Value", unit: "g", packageSize: 28 },
  { id: "p-value-lowtide-lb", sku: "VAL-LT-448", name: "Low Tide 1lb (Outlet)", strain: "Low Tide", category: "Flower", tier: "Value", unit: "g", packageSize: 448 },
  { id: "p-value-eastbay-28", sku: "VAL-EB-28", name: "East Bay 28g", strain: "East Bay", category: "Flower", tier: "Value", unit: "g", packageSize: 28 },
  { id: "p-value-pr10", sku: "VAL-LT-PR10", name: "Low Tide Shake Pre-Roll 10-Pack", strain: "Low Tide", category: "Pre-Roll", tier: "Value", unit: "unit", packageSize: 10 },
];

export const CRM_ACCOUNTS: Omit<CrmAccount, "dealStage" | "lastOrderDate" | "lastOrderValue">[] = [
  { id: "crm-01", name: "Bayline Dispensary", city: "New Bedford", state: "MA", licenseType: "Retail", buyerName: "J. Alvarez", buyerTitle: "Head Buyer", buyerEmail: "buyer@baylinedispensary.example", monthlyPotentialLbs: 40 },
  { id: "crm-02", name: "Copper Kettle Cannabis", city: "Fall River", state: "MA", licenseType: "Retail", buyerName: "M. Chen", buyerTitle: "GM", buyerEmail: "gm@copperkettlecannabis.example", monthlyPotentialLbs: 25 },
  { id: "crm-03", name: "Northfield Provisions", city: "Northampton", state: "MA", licenseType: "Retail", buyerName: "R. Okafor", buyerTitle: "Head Buyer", buyerEmail: "buyer@northfieldprovisions.example", monthlyPotentialLbs: 60 },
  { id: "crm-04", name: "Redline Retail Group", city: "Worcester", state: "MA", licenseType: "Retail", buyerName: "T. Bianchi", buyerTitle: "Category Manager", buyerEmail: "cat.mgr@redlineretail.example", monthlyPotentialLbs: 90 },
  { id: "crm-05", name: "Harvest Moon Collective", city: "Springfield", state: "MA", licenseType: "Retail", buyerName: "S. Whitfield", buyerTitle: "Owner", buyerEmail: "owner@harvestmooncollective.example", monthlyPotentialLbs: 30 },
  { id: "crm-06", name: "Granite Coast Cannabis", city: "Gloucester", state: "MA", licenseType: "Retail", buyerName: "P. Nguyen", buyerTitle: "Head Buyer", buyerEmail: "buyer@granitecoastcannabis.example", monthlyPotentialLbs: 20 },
  { id: "crm-07", name: "Tidewater Dispensary", city: "Plymouth", state: "MA", licenseType: "Retail", buyerName: "D. Marsh", buyerTitle: "GM", buyerEmail: "gm@tidewaterdispensary.example", monthlyPotentialLbs: 35 },
  { id: "crm-08", name: "Ironworks Cannabis Co.", city: "Lowell", state: "MA", licenseType: "Retail", buyerName: "K. Delgado", buyerTitle: "Head Buyer", buyerEmail: "buyer@ironworkscannabis.example", monthlyPotentialLbs: 50 },
  { id: "crm-09", name: "Pine State Provisions", city: "Pittsfield", state: "MA", licenseType: "Retail", buyerName: "A. Cormier", buyerTitle: "Owner", buyerEmail: "owner@pinestateprovisions.example", monthlyPotentialLbs: 22 },
  { id: "crm-10", name: "Salt Marsh Dispensary", city: "Barnstable", state: "MA", licenseType: "Retail", buyerName: "L. Farrow", buyerTitle: "Category Manager", buyerEmail: "cat.mgr@saltmarshdispensary.example", monthlyPotentialLbs: 28 },
  { id: "crm-11", name: "Old Mill Cannabis", city: "Adams", state: "MA", licenseType: "Retail", buyerName: "E. Rousseau", buyerTitle: "GM", buyerEmail: "gm@oldmillcannabis.example", monthlyPotentialLbs: 18 },
  { id: "crm-12", name: "Beacon Hill Botanicals", city: "Boston", state: "MA", licenseType: "Retail", buyerName: "N. Patel", buyerTitle: "Head Buyer", buyerEmail: "buyer@beaconhillbotanicals.example", monthlyPotentialLbs: 75 },
  { id: "crm-13", name: "Quarry Street Dispensary", city: "Quincy", state: "MA", licenseType: "Retail", buyerName: "C. Doyle", buyerTitle: "Owner", buyerEmail: "owner@quarrystreetdispensary.example", monthlyPotentialLbs: 33 },
  { id: "crm-14", name: "Millrace Cannabis Co.", city: "Lawrence", state: "MA", licenseType: "Retail", buyerName: "B. Sutton", buyerTitle: "Category Manager", buyerEmail: "cat.mgr@millracecannabis.example", monthlyPotentialLbs: 42 },
  { id: "crm-15", name: "Harbor Lights Provisions", city: "Salem", state: "MA", licenseType: "Retail", buyerName: "G. Kowalski", buyerTitle: "GM", buyerEmail: "gm@harborlightsprovisions.example", monthlyPotentialLbs: 27 },
  { id: "crm-16", name: "Foundry Cannabis Co.", city: "Chicopee", state: "MA", licenseType: "Retail", buyerName: "V. Osei", buyerTitle: "Head Buyer", buyerEmail: "buyer@foundrycannabis.example", monthlyPotentialLbs: 55 },
  { id: "crm-17", name: "Stonebridge Dispensary", city: "Framingham", state: "MA", licenseType: "Retail", buyerName: "H. Reyes", buyerTitle: "Owner", buyerEmail: "owner@stonebridgedispensary.example", monthlyPotentialLbs: 24 },
  { id: "crm-18", name: "Cascade Provisions", city: "Holyoke", state: "MA", licenseType: "Retail", buyerName: "F. Lindgren", buyerTitle: "Category Manager", buyerEmail: "cat.mgr@cascadeprovisions.example", monthlyPotentialLbs: 31 },
  { id: "crm-19", name: "Amberleaf Cannabis", city: "Taunton", state: "MA", licenseType: "Retail", buyerName: "W. Deacon", buyerTitle: "GM", buyerEmail: "gm@amberleafcannabis.example", monthlyPotentialLbs: 38 },
  { id: "crm-20", name: "Highwater Dispensary", city: "Fitchburg", state: "MA", licenseType: "Retail", buyerName: "I. Marchetti", buyerTitle: "Head Buyer", buyerEmail: "buyer@highwaterdispensary.example", monthlyPotentialLbs: 46 },
  { id: "crm-21", name: "Cobblestone Cannabis Co.", city: "Beverly", state: "MA", licenseType: "Retail", buyerName: "Q. Abara", buyerTitle: "Owner", buyerEmail: "owner@cobblestonecannabis.example", monthlyPotentialLbs: 19 },
  { id: "crm-22", name: "Driftwood Provisions", city: "Wareham", state: "MA", licenseType: "Retail", buyerName: "Y. Solberg", buyerTitle: "Category Manager", buyerEmail: "cat.mgr@driftwoodprovisions.example", monthlyPotentialLbs: 29 },
  { id: "crm-23", name: "Northgate Dispensary", city: "Leominster", state: "MA", licenseType: "Retail", buyerName: "O. Bianco", buyerTitle: "GM", buyerEmail: "gm@northgatedispensary.example", monthlyPotentialLbs: 41 },
  { id: "crm-24", name: "Sable Ridge Cannabis", city: "Attleboro", state: "MA", licenseType: "Retail", buyerName: "X. Petrov", buyerTitle: "Head Buyer", buyerEmail: "buyer@sableridgecannabis.example", monthlyPotentialLbs: 34 },
  { id: "crm-25", name: "Willow Creek Provisions", city: "Westfield", state: "MA", licenseType: "Retail", buyerName: "Z. Huxley", buyerTitle: "Owner", buyerEmail: "owner@willowcreekprovisions.example", monthlyPotentialLbs: 23 },
];
