import { useCallback } from 'react';
import { usePlayback } from '@/shared/stores';
import { useCanvas, drawBar, drawText } from '@/shared/components/canvas';
import { getCanvasTheme } from '@/shared/utils/theme';

interface SortingVisualizerProps {
  maxValue: number;
}

function extractArray(data: unknown): number[] {
  if (Array.isArray(data)) return data as number[];
  if (data && typeof data === 'object' && 'array' in data) {
    return (data as { array: number[] }).array;
  }
  return [];
}

export function SortingVisualizer({ maxValue }: SortingVisualizerProps) {
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const step = steps[currentStep];

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      if (!step) return;

      const data = extractArray(step.data);
      const n = data.length;
      if (n === 0) return;

      const theme = getCanvasTheme();
      const padding = { top: 50, bottom: 20, left: 10, right: 10 };
      const availableWidth = width - padding.left - padding.right;
      const chartHeight = height - padding.top - padding.bottom;

      const rawBarWidth = availableWidth / (n * 1.2 - 0.2);
      const barWidth = Math.min(60, Math.max(4, rawBarWidth));
      const gap = barWidth * 0.2;
      const totalBarsWidth = n * barWidth + (n - 1) * gap;
      const offsetX = padding.left + (availableWidth - totalBarsWidth) / 2;

      data.forEach((value, i) => {
        const barHeight = (value / maxValue) * chartHeight;
        const x = offsetX + i * (barWidth + gap);
        const y = height - padding.bottom - barHeight;

        const highlight = step.highlights.find((h) => h.elements.includes(i));
        const color = highlight?.color ?? theme.barDefault;

        drawBar(ctx, x, y, barWidth, barHeight, color);

        if (barWidth > 20) {
          drawText(ctx, String(value), x + barWidth / 2, y - 10, {
            color: theme.text,
            size: 11,
          });
        }
      });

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

      if (step.description) {
        const descY = height - 8;
        ctx.font = `14px 'JetBrains Mono', monospace`;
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
    },
    [step, maxValue]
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
