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
      const padding = { top: 40, bottom: 20, left: 10, right: 10 };
      const chartHeight = height - padding.top - padding.bottom;
      const barWidth = Math.max(4, (width - padding.left - padding.right) / n - 2);
      const gap = barWidth * 0.2;

      // Draw bars
      data.forEach((value, i) => {
        const barHeight = (value / maxValue) * chartHeight;
        const x = padding.left + i * (barWidth + gap);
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

      // Draw step description
      if (step.description) {
        drawText(ctx, step.description, width / 2, 15, {
          color: theme.text,
          size: 13,
        });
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
