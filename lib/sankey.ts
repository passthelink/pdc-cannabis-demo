// A small, original Sankey layout (no d3-sankey dependency). Node height is
// proportional to its total flow; multiple links in/out of the same node are
// stacked in link order so ribbons never overlap.
export type SankeyLinkInput = { source: string; target: string; value: number };

export type LaidOutNode = { id: string; column: number; x: number; y: number; height: number; value: number };
export type LaidOutLink = {
  source: string;
  target: string;
  value: number;
  x0: number;
  x1: number;
  sy0: number;
  sy1: number;
  ty0: number;
  ty1: number;
};

export type SankeyLayout = { nodes: LaidOutNode[]; links: LaidOutLink[] };

export function layoutSankey(
  columns: string[][],
  links: SankeyLinkInput[],
  opts: { width: number; height: number; nodeWidth: number; padding: number },
): SankeyLayout {
  const { width, height, nodeWidth, padding } = opts;

  const incoming = new Map<string, number>();
  const outgoing = new Map<string, number>();
  for (const link of links) {
    incoming.set(link.target, (incoming.get(link.target) ?? 0) + link.value);
    outgoing.set(link.source, (outgoing.get(link.source) ?? 0) + link.value);
  }
  const valueOf = (id: string) => incoming.get(id) ?? outgoing.get(id) ?? 0;

  const maxCount = Math.max(...columns.map((c) => c.length));
  const columnTotals = columns.map((col) => col.reduce((sum, id) => sum + valueOf(id), 0));
  const grandTotal = Math.max(...columnTotals);
  const scale = (height - padding * (maxCount - 1)) / grandTotal;

  const nodes: LaidOutNode[] = [];
  const nodeById = new Map<string, LaidOutNode>();
  const columnGap = columns.length > 1 ? (width - nodeWidth) / (columns.length - 1) : 0;

  columns.forEach((col, columnIndex) => {
    const heights = col.map((id) => Math.max(valueOf(id) * scale, 1));
    const renderedHeight = heights.reduce((a, b) => a + b, 0) + padding * (col.length - 1);
    let y = (height - renderedHeight) / 2;
    col.forEach((id, i) => {
      const node: LaidOutNode = { id, column: columnIndex, x: columnIndex * columnGap, y, height: heights[i], value: valueOf(id) };
      nodes.push(node);
      nodeById.set(id, node);
      y += heights[i] + padding;
    });
  });

  const sourceOffset = new Map<string, number>();
  const targetOffset = new Map<string, number>();
  const laidOutLinks: LaidOutLink[] = links.map((link) => {
    const sourceNode = nodeById.get(link.source)!;
    const targetNode = nodeById.get(link.target)!;
    const linkHeight = Math.max(link.value * scale, 0.5);
    const sy0 = sourceOffset.get(link.source) ?? sourceNode.y;
    const ty0 = targetOffset.get(link.target) ?? targetNode.y;
    sourceOffset.set(link.source, sy0 + linkHeight);
    targetOffset.set(link.target, ty0 + linkHeight);
    return { source: link.source, target: link.target, value: link.value, x0: sourceNode.x + nodeWidth, x1: targetNode.x, sy0, sy1: sy0 + linkHeight, ty0, ty1: ty0 + linkHeight };
  });

  return { nodes, links: laidOutLinks };
}

export function ribbonPath(link: LaidOutLink): string {
  const { x0, x1, sy0, sy1, ty0, ty1 } = link;
  const cx = (x0 + x1) / 2;
  return `M${x0},${sy0} C${cx},${sy0} ${cx},${ty0} ${x1},${ty0} L${x1},${ty1} C${cx},${ty1} ${cx},${sy1} ${x0},${sy1} Z`;
}
