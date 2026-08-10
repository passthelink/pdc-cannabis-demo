import { Card, StatTile } from "@/components/ui/Card";
import { crmAccounts, getCrmPipeline } from "@/lib/data";

const STAGE_COLOR: Record<string, string> = {
  Prospect: "var(--series-4)",
  Sampling: "var(--series-2)",
  Ordering: "var(--series-1)",
  Repeat: "var(--status-good)",
};

function formatCurrency(value: number) {
  return value.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export default function WholesalePage() {
  const pipeline = getCrmPipeline();
  const totalPotentialLbs = crmAccounts.reduce((s, a) => s + a.monthlyPotentialLbs, 0);
  const activeValue = crmAccounts.reduce((s, a) => s + (a.lastOrderValue ?? 0), 0);
  const repeatCount = crmAccounts.filter((a) => a.dealStage === "Repeat").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Wholesale CRM Pipeline</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          25 fictional B2B accounts across Massachusetts, tracked through a four-stage deal-flow pipeline.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="Accounts" value={String(crmAccounts.length)} sub="in active pipeline" />
        <StatTile label="Monthly potential" value={`${totalPotentialLbs.toLocaleString()} lbs`} sub="if fully converted" />
        <StatTile label="Recent order value" value={formatCurrency(activeValue)} sub="Ordering + Repeat accounts" />
        <StatTile label="Repeat accounts" value={String(repeatCount)} sub="recurring cadence" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {pipeline.map(({ stage, accounts }) => (
          <Card key={stage} title={stage} subtitle={`${accounts.length} account${accounts.length === 1 ? "" : "s"}`}>
            <div className="flex flex-col gap-3">
              {accounts.map((account) => (
                <div key={account.id} className="rounded-lg border border-hairline p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-ink">{account.name}</p>
                    <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: STAGE_COLOR[stage] }} />
                  </div>
                  <p className="text-xs text-ink-muted">
                    {account.city}, {account.state}
                  </p>
                  <p className="mt-2 text-xs text-ink-secondary">
                    {account.buyerName} · {account.buyerTitle}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-ink-muted">{account.monthlyPotentialLbs} lbs/mo potential</span>
                    {account.lastOrderValue != null && <span className="font-medium tabular-nums text-ink">{formatCurrency(account.lastOrderValue)}</span>}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
