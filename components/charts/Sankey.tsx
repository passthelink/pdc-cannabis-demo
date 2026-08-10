"use client";

import { layoutSankey, ribbonPath, SankeyLinkInput } from "@/lib/sankey";

const WIDTH = 900;
const HEIGHT = 480;
const NODE_WIDTH = 14;
const PADDING = 8;

function gramsToLbs(g: number): string {
  return (g / 453.592).toFixed(1);
}

export function Sankey({
  columns,
  links,
  linkColors,
  nodeLabels,
  nodeColors,
}: {
  columns: string[][];
  links: SankeyLinkInput[];
  linkColors: string[];
  nodeLabels: Record<string, string>;
  nodeColors: Record<string, string>;
}) {
  const layout = layoutSankey(columns, links, { width: WIDTH, height: HEIGHT, nodeWidth: NODE_WIDTH, padding: PADDING });
  const lastColumn = columns.length - 1;
  const labelFor = (id: string) => nodeLabels[id] ?? id;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Sankey diagram of harvest-to-sale flow">
      {layout.links.map((link, i) => (
        <path key={i} d={ribbonPath(link)} fill={linkColors[i]} fillOpacity={0.45} className="transition-opacity hover:opacity-80">
          <title>
            {labelFor(link.source)} → {labelFor(link.target)}: {gramsToLbs(link.value)} lbs
          </title>
        </path>
      ))}
      {layout.nodes.map((node) => {
        const isLast = node.column === lastColumn;
        return (
          <g key={node.id}>
            <rect x={node.x} y={node.y} width={NODE_WIDTH} height={node.height} rx={3} fill={nodeColors[node.id] ?? "var(--text-secondary)"}>
              <title>
                {labelFor(node.id)}: {gramsToLbs(node.value)} lbs
              </title>
            </rect>
            {node.height > 13 && (
              <text
                x={isLast ? node.x - 8 : node.x + NODE_WIDTH + 8}
                y={node.y + node.height / 2}
                dy="0.32em"
                textAnchor={isLast ? "end" : "start"}
                fill="var(--text-secondary)"
                fontSize={11}
              >
                {labelFor(node.id)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
