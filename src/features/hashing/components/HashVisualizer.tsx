import { useCallback } from 'react';
import { usePlayback } from '@/shared/stores';
import { useCanvas, drawCell, drawText } from '@/shared/components/canvas';
import { getCanvasTheme } from '@/shared/utils/theme';
import type { ChainState } from '../algos/chaining';
import type { ProbingState } from '../algos/linearProbing';

type HashState = ChainState | ProbingState;

function isChainingState(state: HashState): state is ChainState {
  return Array.isArray((state as ChainState).table[0]);
}

function drawChaining(
  ctx: CanvasRenderingContext2D,
  state: ChainState,
  step: { highlights: { elements: number[]; color: string; label?: string }[] },
  width: number,
  height: number,
) {
  const theme = getCanvasTheme();
  const { table, tableSize, inserting } = state;

  const padding = { top: 50, bottom: 60, left: 20, right: 20 };
  const availH = height - padding.top - padding.bottom;
  const availW = width - padding.left - padding.right;

  const slotHeight = Math.min(36, availH / tableSize);
  const cellWidth = Math.min(50, availW / 6);
  const cellHeight = slotHeight - 4;
  const slotX = padding.left + 30;

  // Find highlighted slots
  const highlightMap = new Map<number, string>();
  for (const h of step.highlights) {
    for (const el of h.elements) {
      highlightMap.set(el, h.color);
    }
  }

  // Draw slot indices label
  drawText(ctx, 'Slot', slotX - 20, padding.top - 12, {
    color: theme.text,
    size: 11,
    align: 'right',
  });

  for (let s = 0; s < tableSize; s++) {
    const y = padding.top + s * slotHeight;
    const fillColor = highlightMap.has(s)
      ? highlightMap.get(s)!
      : theme.grid;

    // Slot index cell
    drawCell(ctx, slotX, y, 30, cellHeight, String(s), {
      fill: fillColor + '33',
      stroke: highlightMap.has(s) ? highlightMap.get(s)! : theme.grid,
      textColor: theme.text,
      fontSize: 10,
    });

    // Chain cells
    const chain = table[s];
    for (let c = 0; c < chain.length; c++) {
      const cx = slotX + 34 + c * (cellWidth + 4);
      const isInserting = chain[c] === inserting && highlightMap.has(s);
      drawCell(ctx, cx, y, cellWidth, cellHeight, String(chain[c]), {
        fill: isInserting ? theme.barSwap : theme.barDefault + '44',
        stroke: isInserting ? theme.barSwap : theme.grid,
        textColor: theme.text,
        fontSize: 11,
      });

      // Draw arrow between chain elements
      if (c < chain.length - 1) {
        const arrowX = cx + cellWidth + 1;
        const arrowY = y + cellHeight / 2;
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(arrowX + 3, arrowY);
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 1;
        ctx.stroke();
        // Arrowhead
        ctx.beginPath();
        ctx.moveTo(arrowX + 3, arrowY - 2);
        ctx.lineTo(arrowX + 6, arrowY);
        ctx.lineTo(arrowX + 3, arrowY + 2);
        ctx.closePath();
        ctx.fillStyle = theme.text;
        ctx.fill();
      }
    }
  }
}

function drawProbing(
  ctx: CanvasRenderingContext2D,
  state: ProbingState,
  step: { highlights: { elements: number[]; color: string; label?: string }[] },
  width: number,
  height: number,
) {
  const theme = getCanvasTheme();
  const { table, tableSize, h0, probingSlot, probeCount, inserting } = state;

  const padding = { top: 60, bottom: 80, left: 20, right: 20 };
  const availW = width - padding.left - padding.right;

  const cellWidth = Math.min(60, availW / tableSize - 2);
  const cellHeight = Math.min(50, cellWidth * 0.8);
  const totalW = tableSize * (cellWidth + 2) - 2;
  const offsetX = padding.left + (availW - totalW) / 2;
  const tableY = height / 2 - cellHeight / 2;

  // Find highlighted slots
  const highlightMap = new Map<number, string>();
  for (const h of step.highlights) {
    for (const el of h.elements) {
      highlightMap.set(el, h.color);
    }
  }

  // Draw slot indices above the table
  for (let s = 0; s < tableSize; s++) {
    const x = offsetX + s * (cellWidth + 2);
    drawText(ctx, String(s), x + cellWidth / 2, tableY - 14, {
      color: theme.text,
      size: 10,
    });
  }

  // Draw table cells
  for (let s = 0; s < tableSize; s++) {
    const x = offsetX + s * (cellWidth + 2);
    const value = table[s];
    const hasHighlight = highlightMap.has(s);
    const fillColor = hasHighlight
      ? highlightMap.get(s)!
      : theme.grid;

    drawCell(ctx, x, tableY, cellWidth, cellHeight, value !== null ? String(value) : '', {
      fill: hasHighlight ? fillColor + '44' : 'transparent',
      stroke: hasHighlight ? fillColor : theme.grid,
      textColor: theme.text,
      fontSize: 12,
    });
  }

  // Draw probe arrow from h0 to probingSlot if probing
  if (probeCount > 0 && h0 !== probingSlot) {
    const h0X = offsetX + h0 * (cellWidth + 2) + cellWidth / 2;
    const probeX = offsetX + probingSlot * (cellWidth + 2) + cellWidth / 2;
    const arrowY = tableY - 28;

    ctx.beginPath();
    ctx.moveTo(h0X, arrowY);
    ctx.quadraticCurveTo((h0X + probeX) / 2, arrowY - 15, probeX, arrowY);
    ctx.strokeStyle = theme.barCompare;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Arrowhead
    const angle = Math.atan2(0, probeX - h0X);
    ctx.beginPath();
    ctx.moveTo(probeX, arrowY);
    ctx.lineTo(probeX - 6 * Math.cos(angle - Math.PI / 6), arrowY - 6 * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(probeX - 6 * Math.cos(angle + Math.PI / 6), arrowY - 6 * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fillStyle = theme.barCompare;
    ctx.fill();
  }

  // Draw info below table
  const infoY = tableY + cellHeight + 20;
  drawText(ctx, `Inserting: ${inserting}`, width / 2, infoY, {
    color: theme.text,
    size: 12,
  });
  if (probeCount > 0) {
    drawText(ctx, `Probes: ${probeCount}`, width / 2, infoY + 16, {
      color: theme.barCompare,
      size: 11,
    });
  }
}

export function HashVisualizer() {
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const step = steps[currentStep];

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      if (!step) return;

      const state = step.data as HashState;
      const theme = getCanvasTheme();

      if (isChainingState(state)) {
        drawChaining(ctx, state, step, width, height);
      } else {
        drawProbing(ctx, state as ProbingState, step, width, height);
      }

      // Legend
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

      // Description overlay at bottom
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
          16 + bgPad * 2,
        );
        ctx.fillStyle = theme.text;
        ctx.fillText(step.description, width / 2, descY);
      }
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
