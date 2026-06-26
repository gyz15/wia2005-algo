import { useCallback } from 'react';
import { usePlayback } from '@/shared/stores';
import { useCanvas, drawCell, drawText } from '@/shared/components/canvas';
import { getCanvasTheme } from '@/shared/utils/theme';
import type { FibState } from '../algos/fibonacci';
import type { RodState } from '../algos/rodCutting';
import type { KnapsackState } from '../algos/knapsack01';

function drawLegend(
  ctx: CanvasRenderingContext2D,
  entries: { color: string; label: string }[],
  textColor: string
) {
  const swatchSize = 10;
  const legendX = 12;
  let legendY = 12;
  ctx.font = `11px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const entry of entries) {
    ctx.fillStyle = entry.color;
    ctx.fillRect(legendX, legendY - swatchSize / 2, swatchSize, swatchSize);
    ctx.fillStyle = textColor;
    ctx.fillText(entry.label, legendX + swatchSize + 6, legendY);
    legendY += 16;
  }
}

function drawDescription(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  height: number,
  bgColor: string,
  textColor: string
) {
  ctx.font = `14px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  const metrics = ctx.measureText(text);
  const bgPad = 6;
  ctx.fillStyle = bgColor + 'cc';
  ctx.fillRect(
    width / 2 - metrics.width / 2 - bgPad,
    height - 8 - 16 - bgPad,
    metrics.width + bgPad * 2,
    16 + bgPad * 2
  );
  ctx.fillStyle = textColor;
  ctx.fillText(text, width / 2, height - 8);
}

// --- Fibonacci visualizer ---

function drawFibonacci(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: FibState,
  step: { highlights: { color: string; label?: string }[]; description: string }
) {
  const theme = getCanvasTheme();
  const { memo, computing } = state;

  const padding = { top: 60, bottom: 60, left: 40, right: 40 };
  const availableWidth = width - padding.left - padding.right;
  const cellSize = Math.min(60, availableWidth / memo.length);
  const startX = padding.left + (availableWidth - cellSize * memo.length) / 2;
  const tableY = height / 2 - cellSize / 2;

  // Title
  drawText(ctx, 'Fibonacci — Memo Table', width / 2, 30, {
    color: theme.text,
    size: 16,
    align: 'center',
  });

  // Index labels
  for (let i = 0; i < memo.length; i++) {
    drawText(ctx, String(i), startX + i * cellSize + cellSize / 2, tableY - 10, {
      color: theme.text,
      size: 10,
    });
  }

  // Cells
  for (let i = 0; i < memo.length; i++) {
    let fill = 'transparent';
    if (i === computing) fill = theme.barSorted;
    else if (state.dependencies.includes(i)) fill = theme.barCompare;
    else if (memo[i] !== null) fill = theme.grid;

    const text = memo[i] !== null ? String(memo[i]) : '';
    drawCell(ctx, startX + i * cellSize, tableY, cellSize, cellSize, text, {
      fill,
      textColor: i === computing ? '#fff' : theme.text,
      fontSize: Math.min(14, cellSize * 0.4),
    });
  }

  // Legend
  const legendEntries: { color: string; label: string }[] = [
    { color: theme.barSorted, label: 'Computing' },
    { color: theme.barCompare, label: 'Dependency' },
    { color: theme.grid, label: 'Computed' },
  ];
  drawLegend(ctx, legendEntries, theme.text);

  // Description
  drawDescription(ctx, step.description, width, height, theme.background, theme.text);
}

// --- Rod Cutting visualizer ---

function drawRodCutting(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: RodState,
  step: { highlights: { color: string; label?: string }[]; description: string }
) {
  const theme = getCanvasTheme();
  const { n, revenue, cuts, computing, trying } = state;

  const padding = { top: 80, bottom: 60, left: 40, right: 40 };
  const availableWidth = width - padding.left - padding.right;
  const cellSize = Math.min(60, availableWidth / (n + 1));
  const startX = padding.left + (availableWidth - cellSize * (n + 1)) / 2;
  const revenueY = height / 2 - cellSize - 20;
  const cutsY = height / 2 + 20;

  // Title
  drawText(ctx, 'Rod Cutting — Revenue & Cuts Tables', width / 2, 30, {
    color: theme.text,
    size: 16,
    align: 'center',
  });

  // Revenue row label
  drawText(ctx, 'r[i]', startX - 5, revenueY + cellSize / 2, {
    color: theme.text,
    size: 11,
    align: 'right',
  });

  // Revenue row
  for (let i = 0; i <= n; i++) {
    let fill = 'transparent';
    if (i === computing) fill = theme.barSorted;
    else if (i === trying) fill = theme.barCompare;
    else if (revenue[i] !== null) fill = theme.grid;

    drawText(ctx, String(i), startX + i * cellSize + cellSize / 2, revenueY - 10, {
      color: theme.text,
      size: 10,
    });

    const text = revenue[i] !== null ? String(revenue[i]) : '';
    drawCell(ctx, startX + i * cellSize, revenueY, cellSize, cellSize, text, {
      fill,
      textColor: i === computing ? '#fff' : theme.text,
      fontSize: Math.min(14, cellSize * 0.4),
    });
  }

  // Cuts row label
  drawText(ctx, 's[i]', startX - 5, cutsY + cellSize / 2, {
    color: theme.text,
    size: 11,
    align: 'right',
  });

  // Cuts row
  for (let i = 0; i <= n; i++) {
    let fill = 'transparent';
    if (i === computing) fill = theme.barSorted;
    else if (cuts[i] !== null) fill = theme.grid;

    const text = cuts[i] !== null ? String(cuts[i]) : '';
    drawCell(ctx, startX + i * cellSize, cutsY, cellSize, cellSize, text, {
      fill,
      textColor: i === computing ? '#fff' : theme.text,
      fontSize: Math.min(14, cellSize * 0.4),
    });
  }

  // Legend
  const legendEntries: { color: string; label: string }[] = [
    { color: theme.barSorted, label: 'Computing' },
    { color: theme.barCompare, label: 'Trying cut' },
    { color: theme.grid, label: 'Solved' },
  ];
  drawLegend(ctx, legendEntries, theme.text);

  // Description
  drawDescription(ctx, step.description, width, height, theme.background, theme.text);
}

// --- 0-1 Knapsack visualizer ---

function drawKnapsack(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: KnapsackState,
  step: { description: string }
) {
  const theme = getCanvasTheme();
  const { table, computing, traceback } = state;

  const rows = table.length;
  const cols = table[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return;

  const padding = { top: 70, bottom: 60, left: 70, right: 40 };
  const availableWidth = width - padding.left - padding.right;
  const availableHeight = height - padding.top - padding.bottom;
  const cellW = Math.min(50, availableWidth / cols);
  const cellH = Math.min(36, availableHeight / rows);
  const startX = padding.left;
  const startY = padding.top;

  const tracebackSet = new Set(traceback.map((t) => `${t.i},${t.w}`));

  // Title
  drawText(ctx, '0-1 Knapsack — DP Table', width / 2, 25, {
    color: theme.text,
    size: 16,
    align: 'center',
  });

  // Column headers (w = 0, 1, ..., W)
  drawText(ctx, 'w →', startX - 10, startY - 15, {
    color: theme.text,
    size: 10,
    align: 'right',
  });
  for (let w = 0; w < cols; w++) {
    drawText(ctx, String(w), startX + w * cellW + cellW / 2, startY - 10, {
      color: theme.text,
      size: 10,
    });
  }

  // Row headers (i = 0, 1, ..., n) and cells
  for (let i = 0; i < rows; i++) {
    drawText(ctx, `i=${i}`, startX - 10, startY + i * cellH + cellH / 2, {
      color: theme.text,
      size: 10,
      align: 'right',
    });

    for (let w = 0; w < cols; w++) {
      let fill = 'transparent';
      let textColor = theme.text;

      const isComputing = computing?.i === i && computing?.w === w;
      const isTraceback = tracebackSet.has(`${i},${w}`);

      if (isComputing) {
        fill = theme.barCompare;
        textColor = '#fff';
      } else if (isTraceback) {
        fill = theme.barPivot;
        textColor = '#fff';
      } else if (table[i][w] !== null) {
        fill = theme.grid;
      }

      const text = table[i][w] !== null ? String(table[i][w]) : '';
      drawCell(ctx, startX + w * cellW, startY + i * cellH, cellW, cellH, text, {
        fill,
        textColor,
        fontSize: Math.min(12, cellW * 0.35),
      });
    }
  }

  // Legend
  const legendEntries: { color: string; label: string }[] = [
    { color: theme.barCompare, label: 'Computing' },
    { color: theme.barPivot, label: 'Traceback' },
    { color: theme.grid, label: 'Computed' },
  ];
  drawLegend(ctx, legendEntries, theme.text);

  // Description
  drawDescription(ctx, step.description, width, height, theme.background, theme.text);
}

// --- Main component ---

export function DPVisualizer() {
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const step = steps[currentStep];

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      if (!step) return;
      const data = step.data as Record<string, unknown>;

      if ('memo' in data) {
        drawFibonacci(ctx, width, height, data as unknown as FibState, step);
      } else if ('revenue' in data) {
        drawRodCutting(ctx, width, height, data as unknown as RodState, step);
      } else if ('table' in data) {
        drawKnapsack(ctx, width, height, data as unknown as KnapsackState, step);
      }
    },
    [step]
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
