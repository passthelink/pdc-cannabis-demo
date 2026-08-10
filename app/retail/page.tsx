import Link from "next/link";
import { Card, StatTile, Badge } from "@/components/ui/Card";
import { Table, Td } from "@/components/ui/Table";
import { VelocityChart } from "@/components/charts/VelocityChart";
import { getVelocityBoard, retailLocations } from "@/lib/data";
import { HEALTH_COLOR, HEALTH_LABEL, TIER_COLOR } from "@/lib/theme";

export default async function RetailPage({ searchParams }: { searchParams: Promise<{ location?: string }> }) {
  const { location } = await searchParams;
  const board = getVelocityBoard();
  const filtered = location ? board.filter((r) => r.locationId === location) : board;

  const criticalCount = board.filter((r) => r.health === "critical").length;
  const lowCount = board.filter((r) => r.health === "low").length;
  const avgVelocity = board.reduce((s, r) => s + r.velocity, 0) / board.length;

  const byProduct = new Map<string, { productName: string; tier: (typeof board)[number]["tier"]; total: number; count: number }>();
  for (const row of board) {
    const entry = byProduct.get(row.productId) ?? { productName: row.productName, tier: row.tier, total: 0, count: 0 };
    entry.total += row.velocity;
    entry.count += 1;
    byProduct.set(row.productId, entry);
  }
  const topVelocity = [...byProduct.values()]
    .map((e) => ({ productName: e.productName, tier: e.tier, velocity: e.total / e.count }))
    .sort((a, b) => b.velocity - a.velocity)
    .slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Retail Velocity &amp; Inventory</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          TRUE velocity = units sold ÷ days the product was actually on the floor — not calendar days — so a
          stockout doesn&apos;t make a popular product look slow.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="Avg velocity" value={`${avgVelocity.toFixed(1)}`} sub="units / day on floor" />
        <StatTile label="Critical stock" value={String(criticalCount)} sub="SKU x store below 25% of PAR" />
        <StatTile label="Low stock" value={String(lowCount)} sub="SKU x store below 60% of PAR" />
        <StatTile label="Locations" value={String(retailLocations.length)} sub={retailLocations.map((l) => l.name).join(" · ")} />
      </div>

      <Card title="Top movers" subtitle="Highest system-wide velocity, averaged across all stores.">
        <VelocityChart data={topVelocity} />
      </Card>

      <Card title="Inventory board" subtitle="Filter by store; health is on-hand relative to that store's share of system PAR.">
        <div className="mb-4 flex gap-1">
          <Link
            href="/retail"
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${!location ? "bg-ink text-page" : "bg-page text-ink-secondary hover:bg-gridline"}`}
          >
            All stores
          </Link>
          {retailLocations.map((loc) => (
            <Link
              key={loc.id}
              href={`/retail?location=${loc.id}`}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${location === loc.id ? "bg-ink text-page" : "bg-page text-ink-secondary hover:bg-gridline"}`}
            >
              {loc.name}
            </Link>
          ))}
        </div>
        <Table headers={["Store", "Product", "Tier", "Velocity", "On hand", "PAR share", "Health"]}>
          {filtered
            .sort((a, b) => b.velocity - a.velocity)
            .map((row) => (
              <tr key={`${row.locationId}-${row.productId}`}>
                <Td>{row.locationName}</Td>
                <Td className="font-medium text-ink">{row.productName}</Td>
                <Td>
                  <Badge color={TIER_COLOR[row.tier]} label={row.tier} />
                </Td>
                <Td className="tabular-nums">{row.velocity.toFixed(1)}</Td>
                <Td className="tabular-nums">{row.onHand.toLocaleString()}</Td>
                <Td className="tabular-nums">{Math.round(row.parUnits).toLocaleString()}</Td>
                <Td>
                  <Badge color={HEALTH_COLOR[row.health]} label={HEALTH_LABEL[row.health]} />
                </Td>
              </tr>
            ))}
        </Table>
      </Card>
    </div>
  );
}
