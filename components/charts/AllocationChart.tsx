"use client";

import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Tier } from "@/lib/types";
import { TIER_COLOR } from "@/lib/theme";

export type AllocationChartRow = {
  tier: Tier;
  fulfilled: number;
  shortfall: number;
};

export function AllocationChart({ data }: { data: AllocationChartRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, bottom: 8, left: 8 }} barCategoryGap={18}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--gridline)" horizontal={false} />
        <XAxis type="number" tick={{ fill: "var(--text-muted)", fontSize: 12 }} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
        <YAxis dataKey="tier" type="category" tick={{ fill: "var(--text-secondary)", fontSize: 13 }} tickLine={false} axisLine={false} width={72} />
        <Tooltip
          cursor={{ fill: "var(--gridline)", opacity: 0.4 }}
          contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
        />
        <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }} />
        <Bar dataKey="fulfilled" stackId="a" name="Fulfilled" fill="var(--text-secondary)" radius={[4, 4, 4, 4]}>
          {data.map((row) => (
            <Cell key={row.tier} fill={TIER_COLOR[row.tier]} />
          ))}
        </Bar>
        <Bar dataKey="shortfall" stackId="a" name="Shortfall" fill="var(--status-critical)" radius={[4, 4, 4, 4]} fillOpacity={0.55} />
      </BarChart>
    </ResponsiveContainer>
  );
}
