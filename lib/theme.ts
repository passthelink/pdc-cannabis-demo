import { Tier } from "./types";

export const TIER_COLOR: Record<Tier, string> = {
  Reserve: "var(--series-1)",
  Craft: "var(--series-2)",
  Core: "var(--series-3)",
  Value: "var(--series-4)",
};

export type Health = "critical" | "low" | "healthy" | "overstock";

export const HEALTH_COLOR: Record<Health, string> = {
  critical: "var(--status-critical)",
  low: "var(--status-warning)",
  healthy: "var(--status-good)",
  overstock: "var(--status-serious)",
};

export const HEALTH_LABEL: Record<Health, string> = {
  critical: "Critical",
  low: "Low",
  healthy: "Healthy",
  overstock: "Overstock",
};
