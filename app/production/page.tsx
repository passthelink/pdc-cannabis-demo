import { Card, StatTile, Badge } from "@/components/ui/Card";
import { Table, Td } from "@/components/ui/Table";
import { AllocationChart } from "@/components/charts/AllocationChart";
import { getProductionPlan, getTierAllocation, settings } from "@/lib/data";
import { TIER_COLOR } from "@/lib/theme";

export default function ProductionPage() {
  const plan = getProductionPlan().sort((a, b) => b.netNeed - a.netNeed);
  const { allocations, availableSupply, totalNeed } = getTierAllocation();
  const totalFulfilled = allocations.reduce((sum, a) => sum + a.fulfilled, 0);
  const fulfilledPct = totalNeed > 0 ? Math.round((totalFulfilled / totalNeed) * 100) : 100;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Production / PAR Planning</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          System-wide demand vs. production targets. Safety stock is sized against total demand across all stores,
          not the max of any single store — one store having a bad week shouldn&apos;t inflate the buffer everywhere.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="System net need" value={totalNeed.toLocaleString()} sub="units, across all products" />
        <StatTile label="Available supply" value={availableSupply.toLocaleString()} sub="this cycle (simulated)" />
        <StatTile label="Demand fulfilled" value={`${fulfilledPct}%`} sub="after tier-priority allocation" />
        <StatTile label="Safety stock" value={`${settings.parSafetyStockDays}d`} sub={`+ ${settings.leadTimeDays}d lead time`} />
      </div>

      <Card title="Tier-priority allocation" subtitle="Reserve → Craft → Core → Value. Supply drains top-down; shortfall lands on the lowest-priority tier first.">
        <AllocationChart data={allocations} />
      </Card>

      <Card title="Production plan by product" subtitle="Sorted by net need — what still needs to be produced this cycle to hit PAR.">
        <Table headers={["Product", "Tier", "Avg daily demand", "PAR target", "System on-hand", "Net need"]}>
          {plan.map((row) => (
            <tr key={row.productId}>
              <Td className="font-medium text-ink">{row.productName}</Td>
              <Td>
                <Badge color={TIER_COLOR[row.tier]} label={row.tier} />
              </Td>
              <Td className="tabular-nums">{row.systemAvgDailyDemand.toFixed(1)}</Td>
              <Td className="tabular-nums">{Math.round(row.parUnits).toLocaleString()}</Td>
              <Td className="tabular-nums">{row.systemOnHand.toLocaleString()}</Td>
              <Td className="tabular-nums font-medium text-ink">{row.netNeed.toLocaleString()}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}
