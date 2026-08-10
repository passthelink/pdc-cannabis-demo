import { Card, StatTile } from "@/components/ui/Card";
import { Sankey } from "@/components/charts/Sankey";
import { getHarvestBatches, getTraceFlow } from "@/lib/data";
import { PROCESSING_STAGES, SALE_CHANNELS, Tier, TIER_PRIORITY } from "@/lib/types";
import { TIER_COLOR } from "@/lib/theme";

function gramsToLbs(g: number): number {
  return g / 453.592;
}

export default function TraceabilityPage() {
  const flow = getTraceFlow();
  const batches = getHarvestBatches();
  const columns = [batches.map((b) => b.id), PROCESSING_STAGES, TIER_PRIORITY, SALE_CHANNELS];

  const totalDryLbs = batches.reduce((s, b) => s + gramsToLbs(b.dryWeightG), 0);
  const totalWetLbs = batches.reduce((s, b) => s + gramsToLbs(b.wetWeightG), 0);
  const dryYieldPct = Math.round((totalDryLbs / totalWetLbs) * 100);

  const channelTotals = new Map<string, number>();
  for (const link of flow.links) {
    if ((SALE_CHANNELS as string[]).includes(link.target)) {
      channelTotals.set(link.target, (channelTotals.get(link.target) ?? 0) + link.valueG);
    }
  }
  const grandTotalG = [...channelTotals.values()].reduce((a, b) => a + b, 0);

  const isTier = (id: string): id is Tier => (TIER_PRIORITY as string[]).includes(id);
  const isProcessing = (id: string) => (PROCESSING_STAGES as string[]).includes(id);
  const isHarvest = (id: string) => id.startsWith("H-");

  const nodeLabels: Record<string, string> = {};
  const nodeColors: Record<string, string> = {};
  for (const id of columns.flat()) {
    nodeLabels[id] = isHarvest(id) ? `${batches.find((b) => b.id === id)?.strain ?? id} (${id})` : id;
    nodeColors[id] = isTier(id) ? TIER_COLOR[id] : isHarvest(id) ? "var(--text-muted)" : isProcessing(id) ? "var(--series-1)" : "var(--text-secondary)";
  }

  const linkColors = flow.links.map((link) => {
    if (isProcessing(link.target)) return "var(--text-muted)";
    if (isTier(link.target)) return TIER_COLOR[link.target];
    return isTier(link.source) ? TIER_COLOR[link.source] : "var(--text-secondary)";
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Harvest-to-Sale Traceability</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Every gram traced from harvest batch through processing, product tier, and sale channel. Built as a
          hand-written SVG Sankey layout — no charting library.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="Wet weight harvested" value={`${Math.round(totalWetLbs).toLocaleString()} lbs`} sub={`${batches.length} batches`} />
        <StatTile label="Dry weight yield" value={`${Math.round(totalDryLbs).toLocaleString()} lbs`} sub={`${dryYieldPct}% of wet weight`} />
        <StatTile
          label="Retail share"
          value={`${Math.round(((channelTotals.get("Retail Sale") ?? 0) / grandTotalG) * 100)}%`}
          sub="of realized product"
        />
        <StatTile
          label="Wholesale share"
          value={`${Math.round(((channelTotals.get("Wholesale Sale") ?? 0) / grandTotalG) * 100)}%`}
          sub="of realized product"
        />
      </div>

      <Card title="Value flow" subtitle="Harvest batch → processing step → product tier → sale channel (weight in lbs)">
        <Sankey
          columns={columns}
          links={flow.links.map((l) => ({ source: l.source, target: l.target, value: l.valueG }))}
          linkColors={linkColors}
          nodeLabels={nodeLabels}
          nodeColors={nodeColors}
        />
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-ink-secondary">
          {TIER_PRIORITY.map((tier) => (
            <span key={tier} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: TIER_COLOR[tier] }} />
              {tier}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}
