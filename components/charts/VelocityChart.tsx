"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Tier } from "@/lib/types";
import { TIER_COLOR } from "@/lib/theme";

export type VelocityChartRow = {
  productName: string;
  tier: Tier;
  velocity: number;
};

export function VelocityChart({ data }: { data: VelocityChartRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={340}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, bottom: 8, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--gridline)" horizontal={false} />
        <XAxis type="number" tick={{ fill: "var(--text-muted)", fontSize: 12 }} tickLine={false} axisLine={{ stroke: "var(--border)" }} unit=" u/d" />
        <YAxis dataKey="productName" type="category" tick={{ fill: "var(--text-secondary)", fontSize: 12 }} tickLine={false} axisLine={false} width={160} />
        <Tooltip
          cursor={{ fill: "var(--gridline)", opacity: 0.4 }}
          contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
          formatter={(value) => [`${Number(value).toFixed(1)} units/day`, "Velocity"]}
        />
        <Bar dataKey="velocity" radius={[0, 4, 4, 0]}>
          {data.map((row) => (
            <Cell key={row.productName} fill={TIER_COLOR[row.tier]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
