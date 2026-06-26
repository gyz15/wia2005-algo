import { useCallback } from 'react';
import { usePlayback } from '@/shared/stores';
import { useCanvas, drawCell, drawText } from '@/shared/components/canvas';
import { getCanvasTheme } from '@/shared/utils/theme';

export function StringVisualizer() {
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const step = steps[currentStep];

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      if (!step) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = step.data as any;
      const { text, pattern, shift, found, lps } = data;
      if (!text || !pattern) return;

      const theme = getCanvasTheme();
      const padding = { top: 50, bottom: 40, left: 20, right: 20 };
      const n = text.length;
      const m = pattern.length;

      const availableWidth = width - padding.left - padding.right;
      const cellW = Math.min(40, Math.max(20, availableWidth / n - 2));
      const cellH = 36;
      const gap = 2;
      const fontSize = Math.max(9, Math.min(14, cellW - 4));

      // Layout: indices row, text row, pattern row, optional LPS row
      const indexRowY = padding.top;
      const textRowY = indexRowY + 20;
      const patternRowY = textRowY + cellH + 20;
      const lpsRowY = patternRowY + cellH + 20;
      const startX = padding.left;

      // --- Draw text index labels ---
      for (let i = 0; i < n; i++) {
        const x = startX + i * (cellW + gap);
        drawText(ctx, String(i), x + cellW / 2, indexRowY + 8, {
          color: theme.text,
          size: Math.max(8, fontSize - 3),
          align: 'center',
        });
      }

      // --- Draw text cells ---
      // Expand each match shift into all m text indices
      const foundSet = new Set<number>();
      for (const s of (found ?? [])) {
        for (let j = 0; j < m; j++) {
          foundSet.add(s + j);
        }
      }
      for (let i = 0; i < n; i++) {
        const x = startX + i * (cellW + gap);

        const highlight = step.highlights.find((h) => h.elements.includes(i));
        let fill = 'transparent';
        let textColor = theme.text;

        if (highlight) {
          fill = highlight.color;
          textColor = '#ffffff';
        } else if (foundSet.has(i)) {
          fill = theme.barSorted + '44';
        }

        drawCell(ctx, x, textRowY, cellW, cellH, text[i], {
          fill,
          textColor,
          fontSize,
        });
      }

      drawText(ctx, 'Text', startX - 8, textRowY + cellH / 2, {
        color: theme.text,
        size: 10,
        align: 'right',
      });

      // --- Draw pattern cells (aligned at shift position) ---
      for (let j = 0; j < m; j++) {
        const textIdx = shift + j;
        const x = startX + textIdx * (cellW + gap);

        const highlight = step.highlights.find((h) => h.elements.includes(textIdx));
        let fill = 'transparent';
        let textColor = theme.text;

        if (highlight) {
          fill = highlight.color;
          textColor = '#ffffff';
        }

        drawCell(ctx, x, patternRowY, cellW, cellH, pattern[j], {
          fill,
          textColor,
          fontSize,
        });
      }

      drawText(ctx, 'Pattern', startX - 8, patternRowY + cellH / 2, {
        color: theme.text,
        size: 10,
        align: 'right',
      });

      // --- Draw LPS array (KMP only) ---
      if (lps && Array.isArray(lps) && lps.length > 0) {
        for (let j = 0; j < lps.length; j++) {
          const textIdx = shift + j;
          const x = startX + textIdx * (cellW + gap);

          drawCell(ctx, x, lpsRowY, cellW, cellH * 0.7, String(lps[j]), {
            fill: theme.barPivot + '33',
            textColor: theme.text,
            fontSize: Math.max(8, fontSize - 2),
          });
        }

        drawText(ctx, 'LPS', startX - 8, lpsRowY + (cellH * 0.7) / 2, {
          color: theme.text,
          size: 10,
          align: 'right',
        });
      }

      // --- Draw hash info (Rabin-Karp) ---
      if (data.hash) {
        const hashY = lpsRowY + cellH;
        drawText(ctx, `Text Hash: ${data.hash.textHash}  |  Pattern Hash: ${data.hash.patternHash}`, width / 2, hashY, {
          color: theme.text,
          size: 11,
          align: 'center',
        });
      }

      // --- Draw matches count ---
      if (found.length > 0) {
        drawText(ctx, `Matches: ${found.length} at positions [${found.join(', ')}]`, width / 2, height - padding.bottom + 15, {
          color: theme.barSorted,
          size: 11,
          align: 'center',
        });
      }

      // --- Legend ---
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

      // --- Description overlay ---
      if (step.description) {
        const descY = height - 8;
        ctx.font = `13px 'JetBrains Mono', monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        const metrics = ctx.measureText(step.description);
        const textW = metrics.width;
        const bgPad = 6;
        ctx.fillStyle = theme.background + 'cc';
        ctx.fillRect(
          width / 2 - textW / 2 - bgPad,
          descY - 16 - bgPad,
          textW + bgPad * 2,
          16 + bgPad * 2
        );
        ctx.fillStyle = theme.text;
        ctx.fillText(step.description, width / 2, descY);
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
