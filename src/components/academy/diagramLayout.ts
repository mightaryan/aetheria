import type { StoryDiagramEdge, StoryDiagramNode } from '../../data/academyStories';

export interface RectBox {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
}

export interface ComputedEdgeLayout {
  d: string;
  lx: number;
  ly: number;
}

export function getNodeObstacleBox(node: StoryDiagramNode): RectBox {
  const maxTextLen = Math.max(node.label.length, node.sublabel.length * 0.82);
  const halfW = Math.max(10.5, Math.min(16, (maxTextLen + 2) * 0.7));
  return {
    x1: node.x - halfW,
    x2: node.x + halfW,
    y1: node.y - 12.5,
    y2: node.y + 16.5,
  };
}

export function getEdgeLabelBox(lx: number, ly: number, label: string): RectBox {
  const halfW = Math.max(5.5, Math.min(14, (label.length + 2) * 0.56));
  return {
    x1: lx - halfW,
    x2: lx + halfW,
    y1: ly - 4.5,
    y2: ly + 4.5,
  };
}

export function rectOverlapArea(a: RectBox, b: RectBox, pad = 1.5): number {
  const ox = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) + pad);
  const oy = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) + pad);
  if (
    Math.min(a.x2, b.x2) <= Math.max(a.x1, b.x1) - pad ||
    Math.min(a.y2, b.y2) <= Math.max(a.y1, b.y1) - pad
  ) {
    return 0;
  }
  return ox * oy;
}

function evalQuadBezier(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  t: number
): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * x1 + 2 * u * t * cx + t * t * x2,
    y: u * u * y1 + 2 * u * t * cy + t * t * y2,
  };
}

/**
 * Computes non-overlapping quadratic Bezier paths and collision-free label placements
 * for every edge in a scene against both asymmetric downward node footprints and already-placed labels.
 */
export function computeSceneEdgeLayouts(
  edges: StoryDiagramEdge[],
  nodes: StoryDiagramNode[]
): ComputedEdgeLayout[] {
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const nodeBoxes = nodes.map(getNodeObstacleBox);
  const placedLabelBoxes: RectBox[] = [];

  return edges.map((edge) => {
    const fromNode = nodeById.get(edge.from);
    const toNode = nodeById.get(edge.to);
    if (!fromNode || !toNode) {
      return { d: 'M 0 0 Q 0 0 0 0', lx: 50, ly: 50 };
    }

    const x1 = fromNode.x;
    const y1 = fromNode.y;
    const x2 = toNode.x;
    const y2 = toNode.y;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;

    // Arch horizontal lines upward first; bow tight vertical lines sideways to keep clear of labels
    const isNearHorizontal = Math.abs(dy) < 14;
    const isNearVertical = Math.abs(dx) < 16;

    const bowCandidates = isNearVertical
      ? [18, -18, 26, -26, 34, -34, 10, -10, 0]
      : isNearHorizontal
        ? [ny <= 0 ? 15 : -15, ny <= 0 ? -15 : 15, ny <= 0 ? 24 : -24, ny <= 0 ? -24 : 24, 0, 32, -32]
        : [0, 14, -14, 22, -22, 30, -30];

    if (!edge.label) {
      const bow = bowCandidates[0] ?? 0;
      const cx = (x1 + x2) / 2 + nx * bow;
      const cy = (y1 + y2) / 2 + ny * bow;
      return {
        d: `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`,
        lx: Math.max(10, Math.min(90, cx)),
        ly: Math.max(8, Math.min(90, cy)),
      };
    }

    const tCandidates = [0.5, 0.42, 0.58, 0.34, 0.66, 0.28, 0.72];
    const nudgeCandidates: Array<[number, number]> = [
      [0, 0],
      [0, -6],
      [0, 6],
      [7, 0],
      [-7, 0],
      [0, -11],
      [0, 11],
    ];

    let bestScore = Number.POSITIVE_INFINITY;
    let bestLayout: ComputedEdgeLayout = {
      d: `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2} ${x2} ${y2}`,
      lx: (x1 + x2) / 2,
      ly: (y1 + y2) / 2,
    };

    for (const bow of bowCandidates) {
      const cx = Math.max(5, Math.min(95, (x1 + x2) / 2 + nx * bow));
      const cy = Math.max(5, Math.min(93, (y1 + y2) / 2 + ny * bow));

      for (const t of tCandidates) {
        const pt = evalQuadBezier(x1, y1, cx, cy, x2, y2, t);
        for (const [ox, oy] of nudgeCandidates) {
          const lx = Math.max(9, Math.min(91, pt.x + ox));
          const ly = Math.max(8, Math.min(91, pt.y + oy));
          const eb = getEdgeLabelBox(lx, ly, edge.label);

          let score = Math.abs(t - 0.5) * 14 + Math.abs(bow) * 0.25 + (Math.abs(ox) + Math.abs(oy)) * 3.5;

          if (eb.x1 < 3 || eb.x2 > 97 || eb.y1 < 4 || eb.y2 > 95) {
            score += 600;
          }

          for (const nb of nodeBoxes) {
            const area = rectOverlapArea(eb, nb, 1.5);
            if (area > 0) score += 2000 + area * 12;
          }

          for (const pb of placedLabelBoxes) {
            const area = rectOverlapArea(eb, pb, 2.0);
            if (area > 0) score += 1600 + area * 10;
          }

          if (score < bestScore) {
            bestScore = score;
            bestLayout = {
              d: `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`,
              lx,
              ly,
            };
          }
          if (score < 25) break;
        }
        if (bestScore < 25) break;
      }
      if (bestScore < 25) break;
    }

    placedLabelBoxes.push(getEdgeLabelBox(bestLayout.lx, bestLayout.ly, edge.label));
    return bestLayout;
  });
}
