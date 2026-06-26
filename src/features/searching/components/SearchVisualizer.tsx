import { useCallback } from 'react';
import { usePlayback } from '@/shared/stores';
import { useCanvas, drawBar, drawText } from '@/shared/components/canvas';
import { getCanvasTheme } from '@/shared/utils/theme';

interface SearchStateData {
  array: number[];
  lo: number;
  hi: number;
  mid: number;
  target: number;
  found: number | null;
}

interface SelectStateData {
  array: number[];
  lo: number;
  hi: number;
  pivotIdx: number;
  pivotVal: number;
  k: number;
  partitionResult: { less: number[]; equal: number[]; greater: number[] } | null;
  result: number | null;
}

function isSearchState(data: unknown): data is SearchStateData {
  return typeof data === 'object' && data !== null && 'target' in data && 'mid' in data;
}

function isSelectState(data: unknown): data is SelectStateData {
  return typeof data === 'object' && data !== null && 'k' in data && 'pivotVal' in data && 'partitionResult' in data;
}

export function SearchVisualizer() {
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const step = steps[currentStep];

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      if (!step) return;

      const data = step.data;
      const theme = getCanvasTheme();

      if (isSearchState(data)) {
        drawBinarySearch(ctx, width, height, data, step, theme);
      } else if (isSelectState(data)) {
        drawRandomizedSelect(ctx, width, height, data, step, theme);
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

function drawBinarySearch(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: SearchStateData,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  step: any,
  theme: ReturnType<typeof getCanvasTheme>
) {
  const { array, lo, hi, mid, target, found } = data;
  const n = array.length;
  if (n === 0) return;

  const padding = { top: 60, bottom: 40, left: 10, right: 10 };
  const availableWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...array, 1);

  const rawBarWidth = availableWidth / (n * 1.2 - 0.2);
  const barWidth = Math.min(60, Math.max(4, rawBarWidth));
  const gap = barWidth * 0.2;
  const totalBarsWidth = n * barWidth + (n - 1) * gap;
  const offsetX = padding.left + (availableWidth - totalBarsWidth) / 2;

  // Draw target label at top
  drawText(ctx, `Target: ${target}`, width / 2, 20, {
    color: theme.text,
    size: 14,
    align: 'center',
  });

  // Draw index labels and lo/hi/mid markers
  array.forEach((value, i) => {
    const barHeight = (value / maxValue) * chartHeight;
    const x = offsetX + i * (barWidth + gap);
    const y = height - padding.bottom - barHeight;

    // Determine color based on position
    let color = theme.barDefault;
    if (found !== null && found >= 0 && i === found) {
      color = theme.barSorted;
    } else if (found === -1) {
      color = theme.barDefault + '44';
    } else if (i >= lo && i <= hi) {
      color = theme.barCompare;
    } else {
      color = theme.barDefault + '44';
    }

    if (mid >= 0 && i === mid && found === null) {
      color = theme.barPivot;
    }

    drawBar(ctx, x, y, barWidth, barHeight, color);

    // Value label
    if (barWidth > 16) {
      drawText(ctx, String(value), x + barWidth / 2, y - 10, {
        color: theme.text,
        size: 10,
      });
    }

    // Index label
    drawText(ctx, String(i), x + barWidth / 2, height - padding.bottom + 14, {
      color: theme.text,
      size: 9,
    });
  });

  // Draw lo/hi/mid markers
  if (found === null && lo >= 0 && lo < n) {
    const loX = offsetX + lo * (barWidth + gap) + barWidth / 2;
    drawText(ctx, 'lo', loX, height - padding.bottom + 28, { color: theme.barCompare, size: 10 });
  }
  if (found === null && hi >= 0 && hi < n) {
    const hiX = offsetX + hi * (barWidth + gap) + barWidth / 2;
    drawText(ctx, 'hi', hiX, height - padding.bottom + 28, { color: theme.barCompare, size: 10 });
  }
  if (mid >= 0 && mid < n && found === null) {
    const midX = offsetX + mid * (barWidth + gap) + barWidth / 2;
    drawText(ctx, 'mid', midX, height - padding.bottom + 40, { color: theme.barPivot, size: 10 });
  }

  // Legend
  drawLegend(ctx, step, theme);

  // Description
  drawDescription(ctx, width, height, step, theme);
}

function drawRandomizedSelect(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: SelectStateData,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  step: any,
  theme: ReturnType<typeof getCanvasTheme>
) {
  const { array, lo, hi, pivotIdx, k, result } = data;
  const n = array.length;
  if (n === 0) return;

  const padding = { top: 60, bottom: 40, left: 10, right: 10 };
  const availableWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...array, 1);

  const rawBarWidth = availableWidth / (n * 1.2 - 0.2);
  const barWidth = Math.min(60, Math.max(4, rawBarWidth));
  const gap = barWidth * 0.2;
  const totalBarsWidth = n * barWidth + (n - 1) * gap;
  const offsetX = padding.left + (availableWidth - totalBarsWidth) / 2;

  // Draw k label at top
  drawText(ctx, `Finding ${ordinal(k)} smallest`, width / 2, 20, {
    color: theme.text,
    size: 14,
    align: 'center',
  });

  array.forEach((value, i) => {
    const barHeight = (value / maxValue) * chartHeight;
    const x = offsetX + i * (barWidth + gap);
    const y = height - padding.bottom - barHeight;

    let color = theme.barDefault;
    if (result !== null && i === pivotIdx) {
      color = theme.barSorted;
    } else if (i >= lo && i <= hi) {
      color = theme.barCompare;
      if (i === pivotIdx) {
        color = theme.barPivot;
      }
    } else {
      color = theme.barDefault + '44';
    }

    drawBar(ctx, x, y, barWidth, barHeight, color);

    if (barWidth > 16) {
      drawText(ctx, String(value), x + barWidth / 2, y - 10, {
        color: theme.text,
        size: 10,
      });
    }

    drawText(ctx, String(i), x + barWidth / 2, height - padding.bottom + 14, {
      color: theme.text,
      size: 9,
    });
  });

  // Draw range markers
  if (result === null && lo >= 0 && lo < n) {
    const loX = offsetX + lo * (barWidth + gap) + barWidth / 2;
    drawText(ctx, 'lo', loX, height - padding.bottom + 28, { color: theme.barCompare, size: 10 });
  }
  if (result === null && hi >= 0 && hi < n) {
    const hiX = offsetX + hi * (barWidth + gap) + barWidth / 2;
    drawText(ctx, 'hi', hiX, height - padding.bottom + 28, { color: theme.barCompare, size: 10 });
  }
  if (pivotIdx >= 0 && pivotIdx < n && result === null) {
    const pivotX = offsetX + pivotIdx * (barWidth + gap) + barWidth / 2;
    drawText(ctx, 'pivot', pivotX, height - padding.bottom + 40, { color: theme.barPivot, size: 10 });
  }

  // Legend
  drawLegend(ctx, step, theme);

  // Description
  drawDescription(ctx, width, height, step, theme);
}

function drawLegend(
  ctx: CanvasRenderingContext2D,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  step: any,
  theme: ReturnType<typeof getCanvasTheme>
) {
  const legendEntries: { color: string; label: string }[] = [];
  const seen = new Set<string>();
  for (const h of step.highlights) {
    const key = `${h.color}-${h.label}`;
    if (h.label && !seen.has(key)) {
      seen.add(key);
      legendEntries.push({ color: h.color, label: h.label });
    }
  }

  if (legendEntries.length > 0) {
    const swatchSize = 10;
    const legendX = 12;
    let legendY = 36;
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
  width: number,
  height: number,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  step: any,
  theme: ReturnType<typeof getCanvasTheme>
) {
  if (!step.description) return;
  const descY = height - 8;
  ctx.font = `13px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  const metrics = ctx.measureText(step.description);
  const textWidth = metrics.width;
  const bgPad = 6;
  ctx.fillStyle = theme.background + 'cc';
  ctx.fillRect(
    width / 2 - textWidth / 2 - bgPad,
    descY - 16 - bgPad,
    textWidth + bgPad * 2,
    16 + bgPad * 2
  );
  ctx.fillStyle = theme.text;
  ctx.fillText(step.description, width / 2, descY);
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}
