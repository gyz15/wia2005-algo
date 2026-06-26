import { useCallback } from 'react';
import { usePlayback } from '@/shared/stores';
import { useCanvas, drawNode, drawEdge, drawArrow, drawText, drawCell } from '@/shared/components/canvas';
import { getCanvasTheme } from '@/shared/utils/theme';
import type { GraphState } from '../algos/bfs';

export function GraphVisualizer() {
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const step = steps[currentStep];

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      if (!step) return;
      const data = step.data as GraphState;
      if (!data || !data.nodes) return;

      const theme = getCanvasTheme();
      const pad = 40;
      const nodeR = 22;

      const visitedSet = new Set(data.visited);
      const frontierSet = new Set(data.frontier);
      const mstSet = new Set((data.mstEdges ?? []).map((e) => `${e.from}-${e.to}`));
      const idToPos = new Map(data.nodes.map((nd) => [nd.id, nd]));

      // Draw edges
      for (const edge of data.edges) {
        const from = idToPos.get(edge.from);
        const to = idToPos.get(edge.to);
        if (!from || !to) continue;

        const x1 = pad + from.x * (width - 2 * pad);
        const y1 = pad + from.y * (height - 2 * pad - 60);
        const x2 = pad + to.x * (width - 2 * pad);
        const y2 = pad + to.y * (height - 2 * pad - 60);

        const isMst = mstSet.has(`${edge.from}-${edge.to}`) || mstSet.has(`${edge.to}-${edge.from}`);
        const color = isMst ? theme.barSorted : theme.text + '44';
        const w = isMst ? 3 : 1.5;
        const label = edge.weight !== 1 ? String(edge.weight) : undefined;

        if (data.directed) {
          drawArrow(ctx, x1, y1, x2, y2, { color, width: w, label, nodeRadius: nodeR });
        } else {
          drawEdge(ctx, x1, y1, x2, y2, { color, width: w, label });
        }
      }

      // Draw nodes
      for (const nd of data.nodes) {
        const x = pad + nd.x * (width - 2 * pad);
        const y = pad + nd.y * (height - 2 * pad - 60);

        let fill = theme.barDefault;
        let stroke = theme.text + '88';

        if (nd.id === data.currentNode) {
          fill = theme.barCompare;
          stroke = theme.barCompare;
        } else if (frontierSet.has(nd.id)) {
          fill = theme.barSwap;
          stroke = theme.barSwap;
        } else if (visitedSet.has(nd.id)) {
          fill = theme.barSorted;
          stroke = theme.barSorted;
        }

        let label = nd.label || nd.id;
        if (data.distances && data.distances[nd.id] !== undefined) {
          const d = data.distances[nd.id];
          label = `${nd.id}:${d === Infinity ? '∞' : d}`;
        }

        drawNode(ctx, x, y, label, { radius: nodeR, fill, stroke, textColor: '#fff', fontSize: 11 });
      }

      // Draw Floyd-Warshall distance matrix if present
      if (data.distMatrix) {
        const n = data.nodes.length;
        const cellSize = Math.min(36, (width - 200) / (n + 1));
        const matrixX = 20;
        const matrixY = height - 2 * pad - n * cellSize - 30;

        if (matrixY > 100) {
          drawText(ctx, `k=${data.step ?? ''}`, matrixX + ((n + 1) * cellSize) / 2, matrixY - 10, { color: theme.text, size: 11 });
          const headerLabels = data.nodes.map((nd) => nd.id);
          for (let c = 0; c < n; c++) {
            drawCell(ctx, matrixX + (c + 1) * cellSize, matrixY, cellSize, cellSize, headerLabels[c], { fill: theme.text + '22', stroke: theme.text + '44', textColor: theme.text, fontSize: 10 });
            drawCell(ctx, matrixX, matrixY + (c + 1) * cellSize, cellSize, cellSize, headerLabels[c], { fill: theme.text + '22', stroke: theme.text + '44', textColor: theme.text, fontSize: 10 });
          }
          for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
              const val = data.distMatrix[r][c];
              const text = val === Infinity ? '∞' : String(val);
              drawCell(ctx, matrixX + (c + 1) * cellSize, matrixY + (r + 1) * cellSize, cellSize, cellSize, text, { stroke: theme.text + '44', textColor: theme.text, fontSize: 10 });
            }
          }
        }
      }

      // Legend
      const legendEntries: { color: string; label: string }[] = [];
      for (const h of step.highlights) {
        if (h.label) {
          const key = `${h.color}-${h.label}`;
          if (!legendEntries.some((e) => `${e.color}-${e.label}` === key)) {
            legendEntries.push({ color: h.color, label: h.label });
          }
        }
      }
      if (legendEntries.length > 0) {
        let ly = 12;
        ctx.font = `11px 'JetBrains Mono', monospace`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (const entry of legendEntries) {
          ctx.fillStyle = entry.color;
          ctx.fillRect(12, ly - 5, 10, 10);
          ctx.fillStyle = theme.text;
          ctx.fillText(entry.label, 28, ly);
          ly += 16;
        }
      }

      // Description overlay
      if (step.description) {
        const descY = height - 8;
        ctx.font = `13px 'JetBrains Mono', monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        const metrics = ctx.measureText(step.description);
        const bgPad = 6;
        ctx.fillStyle = theme.background + 'cc';
        ctx.fillRect(width / 2 - metrics.width / 2 - bgPad, descY - 16 - bgPad, metrics.width + bgPad * 2, 16 + bgPad * 2);
        ctx.fillStyle = theme.text;
        ctx.fillText(step.description, width / 2, descY);
      }

      // Traversal order
      if (data.order && data.order.length > 0) {
        const orderStr = `Order: ${data.order.join(' → ')}`;
        ctx.font = `12px 'JetBrains Mono', monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = theme.text;
        ctx.fillText(orderStr, width / 2, height - 2 * pad - 15);
      }
    },
    [step]
  );

  const { canvasRef } = useCanvas(draw);

  return <canvas ref={canvasRef} className="w-full h-full" style={{ display: 'block' }} />;
}
