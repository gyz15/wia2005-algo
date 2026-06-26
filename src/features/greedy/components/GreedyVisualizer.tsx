import { useCallback } from 'react';
import { usePlayback } from '@/shared/stores';
import { useCanvas, drawBar, drawText, drawCell, drawNode, drawEdge } from '@/shared/components/canvas';
import { getCanvasTheme } from '@/shared/utils/theme';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyState = any;

function detectAlgorithm(data: AnyState): 'activity' | 'huffman' | 'job' | 'unknown' {
  if (!data || typeof data !== 'object') return 'unknown';
  if ('activities' in data) return 'activity';
  if ('nodes' in data) return 'huffman';
  if ('schedule' in data) return 'job';
  return 'unknown';
}

function drawLegend(
  ctx: CanvasRenderingContext2D,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  highlights: any[],
  theme: ReturnType<typeof getCanvasTheme>,
) {
  const legendEntries: { color: string; label: string }[] = [];
  const seen = new Set<string>();
  for (const h of highlights) {
    const key = `${h.color}-${h.label}`;
    if (h.label && !seen.has(key)) {
      seen.add(key);
      legendEntries.push({ color: h.color, label: h.label });
    }
  }

  if (legendEntries.length > 0) {
    const swatchSize = 10;
    const legendX = 12;
    let legendY = 12;
    ctx.font = `11px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const entry of legendEntries) {
      ctx.fillStyle = entry.color;
      ctx.fillRect(legendX, legendY - swatchSize / 2, swatchSize, swatchSize);
      ctx.fillStyle = theme.text;
      ctx.fillText(entry.label, legendX + swatchSize + 6, legendY);
      legendY += 16;
    }
  }
}

function drawDescription(
  ctx: CanvasRenderingContext2D,
  description: string,
  width: number,
  height: number,
  theme: ReturnType<typeof getCanvasTheme>,
) {
  if (!description) return;
  const descY = height - 8;
  ctx.font = `14px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  const metrics = ctx.measureText(description);
  const textWidth = metrics.width;
  const bgPad = 6;
  ctx.fillStyle = theme.background + 'cc';
  ctx.fillRect(
    width / 2 - textWidth / 2 - bgPad,
    descY - 16 - bgPad,
    textWidth + bgPad * 2,
    16 + bgPad * 2,
  );
  ctx.fillStyle = theme.text;
  ctx.fillText(description, width / 2, descY);
}

/* ── Activity Selection: timeline view ─────────────────────────── */

function drawActivitySelection(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: AnyState,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  highlights: any[],
  theme: ReturnType<typeof getCanvasTheme>,
) {
  const { activities, selected, considering, lastFinish, rejected } = data;
  const n = activities.length;
  if (n === 0) return;

  const padding = { top: 50, bottom: 40, left: 60, right: 20 };
  const availableWidth = width - padding.left - padding.right;
  const availableHeight = height - padding.top - padding.bottom;

  const maxTime = Math.max(...activities.map((a: { finish: number }) => a.finish), 1);
  const timeScale = availableWidth / (maxTime + 1);
  const rowHeight = Math.min(30, availableHeight / n - 4);
  const rowGap = 4;

  // Draw time axis ticks
  for (let t = 0; t <= maxTime; t++) {
    const x = padding.left + t * timeScale;
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, padding.top - 10);
    ctx.lineTo(x, height - padding.bottom);
    ctx.stroke();
    drawText(ctx, String(t), x, padding.top - 20, {
      color: theme.text,
      size: 10,
    });
  }

  // Draw activities as horizontal bars
  activities.forEach((act: { name: string; start: number; finish: number }, i: number) => {
    const x = padding.left + act.start * timeScale;
    const barWidth = (act.finish - act.start) * timeScale;
    const y = padding.top + i * (rowHeight + rowGap);

    let color = theme.barDefault;
    if (selected.includes(i)) {
      color = theme.barSwap;
    } else if (considering === i) {
      color = theme.barCompare;
    } else if (rejected.includes(i)) {
      color = '#ef4444';
    }

    drawBar(ctx, x, y, Math.max(barWidth, 2), rowHeight, color);

    // Label
    drawText(ctx, act.name, padding.left - 30, y + rowHeight / 2, {
      color: theme.text,
      size: 10,
      align: 'right',
    });

    // Time range inside bar
    if (barWidth > 30) {
      drawText(ctx, `${act.start}–${act.finish}`, x + barWidth / 2, y + rowHeight / 2, {
        color: '#fff',
        size: 9,
      });
    }
  });

  // Draw lastFinish vertical line
  if (lastFinish >= 0) {
    const lineX = padding.left + lastFinish * timeScale;
    ctx.strokeStyle = theme.barPivot;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(lineX, padding.top - 5);
    ctx.lineTo(lineX, height - padding.bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    drawText(ctx, `lastFinish=${lastFinish}`, lineX, padding.top - 30, {
      color: theme.barPivot,
      size: 10,
    });
  }

  drawLegend(ctx, highlights, theme);
}

/* ── Huffman Coding: tree view ─────────────────────────────────── */

function drawHuffmanCoding(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: AnyState,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  highlights: any[],
  theme: ReturnType<typeof getCanvasTheme>,
) {
  const { nodes, merging, newParent, codes } = data;
  if (nodes.length === 0) return;

  const padding = { top: 30, bottom: 60, left: 30, right: 30 };
  const drawWidth = width - padding.left - padding.right;
  const drawHeight = height - padding.top - padding.bottom;

  // Compute bounding box of node positions
  const xs = nodes.map((n: { x: number }) => n.x);
  const ys = nodes.map((n: { y: number }) => n.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  const scaleX = drawWidth / rangeX;
  const scaleY = drawHeight / rangeY;
  const nodeRadius = Math.min(22, Math.max(12, Math.min(scaleX, scaleY) * 0.3));

  function mapX(x: number): number {
    return padding.left + ((x - minX) / rangeX) * drawWidth;
  }
  function mapY(y: number): number {
    return padding.top + ((y - minY) / rangeY) * drawHeight;
  }

  const nodeMap = new Map<string, { x: number; y: number }>();
  nodes.forEach((n: { id: string; x: number; y: number }) => {
    nodeMap.set(n.id, { x: mapX(n.x), y: mapY(n.y) });
  });

  // Draw edges
  nodes.forEach((node: { id: string; left: string | null; right: string | null }) => {
    const parent = nodeMap.get(node.id);
    if (!parent) return;

    if (node.left) {
      const child = nodeMap.get(node.left);
      if (child) {
        const isMerging = merging.includes(node.left) || newParent === node.id;
        drawEdge(ctx, parent.x, parent.y, child.x, child.y, {
          color: isMerging ? theme.barSwap : theme.grid,
          width: isMerging ? 2.5 : 1.5,
          label: '0',
          labelColor: theme.text,
        });
      }
    }
    if (node.right) {
      const child = nodeMap.get(node.right);
      if (child) {
        const isMerging = merging.includes(node.right) || newParent === node.id;
        drawEdge(ctx, parent.x, parent.y, child.x, child.y, {
          color: isMerging ? theme.barSwap : theme.grid,
          width: isMerging ? 2.5 : 1.5,
          label: '1',
          labelColor: theme.text,
        });
      }
    }
  });

  // Draw nodes
  const codeEntries = Object.entries(codes);

  nodes.forEach((node: { id: string; label: string; freq: number; left: string | null; right: string | null }) => {
    const pos = nodeMap.get(node.id);
    if (!pos) return;

    let fill = theme.barDefault;
    let stroke = theme.text;

    if (newParent === node.id) {
      fill = theme.barSwap;
      stroke = theme.barSwap;
    } else if (merging.includes(node.id)) {
      fill = theme.barCompare;
      stroke = theme.barCompare;
    } else if (!node.left && !node.right) {
      fill = theme.barSorted;
      stroke = theme.barSorted;
    }

    drawNode(ctx, pos.x, pos.y, `${node.label}:${node.freq}`, {
      radius: nodeRadius,
      fill,
      stroke,
      textColor: '#fff',
      fontSize: nodeRadius > 16 ? 10 : 8,
    });

    // Show Huffman code below leaf nodes
    if (!node.left && !node.right && codeEntries.length > 0) {
      const code = codes[node.label];
      if (code !== undefined) {
        drawText(ctx, code, pos.x, pos.y + nodeRadius + 12, {
          color: theme.barPivot,
          size: 11,
        });
      }
    }
  });

  drawLegend(ctx, highlights, theme);
}

/* ── Job Sequencing: schedule grid ─────────────────────────────── */

function drawJobSequencing(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: AnyState,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  highlights: any[],
  theme: ReturnType<typeof getCanvasTheme>,
) {
  const { jobs, schedule, considering, placed, rejected, totalProfit } = data;
  const n = jobs.length;
  if (n === 0) return;

  const padding = { top: 50, bottom: 40, left: 20, right: 20 };
  const availableWidth = width - padding.left - padding.right;
  const availableHeight = height - padding.top - padding.bottom;

  // Job table dimensions
  // 4 columns: #, Name, Deadline, Profit
  const jobTableHeight = Math.min((n + 1) * 28, availableHeight * 0.45);
  const jobCellH = jobTableHeight / (n + 1);
  const colWidths = [
    availableWidth * 0.08,
    availableWidth * 0.25,
    availableWidth * 0.27,
    availableWidth * 0.40,
  ];
  const headers = ['#', 'Name', 'Deadline', 'Profit'];

  // Draw job table
  let xOff = padding.left;
  headers.forEach((h, c) => {
    drawCell(ctx, xOff, padding.top, colWidths[c], jobCellH, h, {
      fill: theme.grid,
      stroke: theme.text + '44',
      textColor: theme.text,
      fontSize: 11,
    });
    xOff += colWidths[c];
  });

  jobs.forEach((job: { name: string; deadline: number; profit: number }, i: number) => {
    const y = padding.top + (i + 1) * jobCellH;
    let fill = 'transparent';
    if (placed.includes(i)) fill = theme.barSwap + '33';
    else if (rejected.includes(i)) fill = '#ef444433';
    else if (considering === i) fill = theme.barCompare + '44';

    xOff = padding.left;
    const vals = [String(i + 1), job.name, String(job.deadline), String(job.profit)];
    vals.forEach((v, c) => {
      drawCell(ctx, xOff, y, colWidths[c], jobCellH, v, {
        fill,
        stroke: theme.text + '22',
        textColor: theme.text,
        fontSize: 10,
      });
      xOff += colWidths[c];
    });
  });

  // Schedule grid below job table
  const scheduleY = padding.top + jobTableHeight + 30;
  const slotCount = schedule.length;
  if (slotCount > 0) {
    const slotWidth = Math.min(80, availableWidth / slotCount);
    const slotHeight = 36;
    const scheduleStartX = padding.left + (availableWidth - slotWidth * slotCount) / 2;

    drawText(ctx, 'Schedule', padding.left, scheduleY - 10, {
      color: theme.text,
      size: 12,
      align: 'left',
    });

    // Slot header labels
    schedule.forEach((_: string | null, i: number) => {
      drawCell(ctx, scheduleStartX + i * slotWidth, scheduleY, slotWidth, 20, `t=${i + 1}`, {
        fill: theme.grid,
        stroke: theme.text + '44',
        textColor: theme.text,
        fontSize: 10,
      });
    });

    // Slot contents
    schedule.forEach((jobName: string | null, i: number) => {
      drawCell(ctx, scheduleStartX + i * slotWidth, scheduleY + 20, slotWidth, slotHeight, jobName ?? '—', {
        fill: jobName ? theme.barSwap + '44' : 'transparent',
        stroke: theme.text + '44',
        textColor: theme.text,
        fontSize: 12,
      });
    });
  }

  // Total profit display
  drawText(ctx, `Total Profit: ${totalProfit}`, width / 2, height - padding.bottom + 15, {
    color: theme.barPivot,
    size: 14,
  });

  drawLegend(ctx, highlights, theme);
}

/* ── Main component ────────────────────────────────────────────── */

export function GreedyVisualizer() {
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const step = steps[currentStep];

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      if (!step) return;

      const theme = getCanvasTheme();
      const data = step.data;
      const algoType = detectAlgorithm(data);

      switch (algoType) {
        case 'activity':
          drawActivitySelection(ctx, width, height, data, step.highlights, theme);
          break;
        case 'huffman':
          drawHuffmanCoding(ctx, width, height, data, step.highlights, theme);
          break;
        case 'job':
          drawJobSequencing(ctx, width, height, data, step.highlights, theme);
          break;
        default:
          drawText(ctx, 'Unknown algorithm', width / 2, height / 2, {
            color: theme.text,
            size: 16,
          });
      }

      drawDescription(ctx, step.description, width, height, theme);
    },
    [step],
  );

  const { canvasRef } = useCanvas(draw);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ display: 'block' }}
    />
  );
}
