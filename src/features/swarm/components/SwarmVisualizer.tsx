import { useCallback } from 'react';
import { usePlayback } from '@/shared/stores';
import { useCanvas, drawNode, drawEdge, drawText } from '@/shared/components/canvas';
import { getCanvasTheme } from '@/shared/utils/theme';

interface PSOStateData {
  particles: {
    x: number; y: number; vx: number; vy: number;
    fitness: number; pbestX: number; pbestY: number; pbestFit: number;
  }[];
  gbestX: number;
  gbestY: number;
  gbestFit: number;
  iteration: number;
}

interface ACOStateData {
  cities: { x: number; y: number }[];
  pheromones: number[][];
  antPaths: number[][];
  bestPath: number[];
  bestCost: number;
  iteration: number;
  currentAnt: number;
}

function isPSOState(data: unknown): data is PSOStateData {
  return typeof data === 'object' && data !== null && 'particles' in data && 'gbestX' in data;
}

function isACOState(data: unknown): data is ACOStateData {
  return typeof data === 'object' && data !== null && 'cities' in data && 'pheromones' in data && 'bestPath' in data;
}

export function SwarmVisualizer() {
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const step = steps[currentStep];

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      if (!step) return;

      const data = step.data;
      const theme = getCanvasTheme();

      if (isPSOState(data)) {
        drawPSO(ctx, width, height, data, step, theme);
      } else if (isACOState(data)) {
        drawACO(ctx, width, height, data, step, theme);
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

function drawPSO(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: PSOStateData,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  step: any,
  theme: ReturnType<typeof getCanvasTheme>
) {
  const { particles, gbestX, gbestY, gbestFit, iteration } = data;
  const BOUNDS = 10;

  const padding = 50;
  const plotSize = Math.min(width, height) - padding * 2;
  const offsetX = (width - plotSize) / 2;
  const offsetY = (height - plotSize) / 2;

  // Map from [-BOUNDS, BOUNDS] to pixel coordinates
  const mapX = (x: number) => offsetX + ((x + BOUNDS) / (2 * BOUNDS)) * plotSize;
  const mapY = (y: number) => offsetY + ((BOUNDS - y) / (2 * BOUNDS)) * plotSize;

  // Draw grid
  ctx.strokeStyle = theme.grid;
  ctx.lineWidth = 0.5;
  for (let i = -BOUNDS; i <= BOUNDS; i += 5) {
    const px = mapX(i);
    const py = mapY(i);
    ctx.beginPath();
    ctx.moveTo(px, offsetY);
    ctx.lineTo(px, offsetY + plotSize);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(offsetX, py);
    ctx.lineTo(offsetX + plotSize, py);
    ctx.stroke();
  }

  // Draw axes
  ctx.strokeStyle = theme.text + '66';
  ctx.lineWidth = 1;
  const zeroX = mapX(0);
  const zeroY = mapY(0);
  ctx.beginPath();
  ctx.moveTo(offsetX, zeroY);
  ctx.lineTo(offsetX + plotSize, zeroY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(zeroX, offsetY);
  ctx.lineTo(zeroX, offsetY + plotSize);
  ctx.stroke();

  // Draw particles
  for (const p of particles) {
    const px = mapX(p.x);
    const py = mapY(p.y);

    // Draw velocity vector as a small arrow
    const velScale = 3;
    const vEndX = px + p.vx * velScale;
    const vEndY = py - p.vy * velScale;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(vEndX, vEndY);
    ctx.strokeStyle = theme.barCompare + '88';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw personal best as a small cross
    const pbx = mapX(p.pbestX);
    const pby = mapY(p.pbestY);
    const crossSize = 3;
    ctx.strokeStyle = theme.barSwap + '88';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pbx - crossSize, pby);
    ctx.lineTo(pbx + crossSize, pby);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pbx, pby - crossSize);
    ctx.lineTo(pbx, pby + crossSize);
    ctx.stroke();

    // Draw particle as dot
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fillStyle = theme.barCompare;
    ctx.fill();
  }

  // Draw global best as a star
  const gx = mapX(gbestX);
  const gy = mapY(gbestY);
  drawStar(ctx, gx, gy, 8, 5, theme.barSorted);

  // Labels
  drawText(ctx, `PSO — Iteration ${iteration}`, width / 2, 16, {
    color: theme.text,
    size: 13,
    align: 'center',
  });
  drawText(ctx, `Global best: (${gbestX.toFixed(2)}, ${gbestY.toFixed(2)}) = ${gbestFit.toFixed(4)}`, width / 2, 32, {
    color: theme.barSorted,
    size: 11,
    align: 'center',
  });

  // Legend
  const legendX = 12;
  let legendY = height - 48;
  ctx.font = `11px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = theme.barCompare;
  ctx.beginPath();
  ctx.arc(legendX + 5, legendY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = theme.text;
  ctx.fillText('Particle', legendX + 14, legendY);
  legendY += 16;

  ctx.fillStyle = theme.barSorted;
  drawStar(ctx, legendX + 5, legendY, 5, 5, theme.barSorted);
  ctx.fillStyle = theme.text;
  ctx.fillText('Global best', legendX + 14, legendY);

  // Description
  drawDescription(ctx, width, height, step, theme);
}

function drawACO(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: ACOStateData,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  step: any,
  theme: ReturnType<typeof getCanvasTheme>
) {
  const { cities, pheromones, antPaths, bestPath, bestCost, iteration } = data;
  const n = cities.length;
  if (n === 0) return;

  const padding = 60;
  const plotSize = Math.min(width, height) - padding * 2;
  const offsetX = (width - plotSize) / 2;
  const offsetY = (height - plotSize) / 2;

  // Map city positions to pixel coordinates
  const mapX = (x: number) => offsetX + x * plotSize;
  const mapY = (y: number) => offsetY + (1 - y) * plotSize;

  // Find max pheromone for normalization
  let maxPheromone = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      maxPheromone = Math.max(maxPheromone, pheromones[i][j]);
    }
  }
  if (maxPheromone === 0) maxPheromone = 1;

  // Draw pheromone edges (thickness based on pheromone intensity)
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const intensity = pheromones[i][j] / maxPheromone;
      if (intensity < 0.05) continue; // skip very weak pheromones
      const x1 = mapX(cities[i].x);
      const y1 = mapY(cities[i].y);
      const x2 = mapX(cities[j].x);
      const y2 = mapY(cities[j].y);
      drawEdge(ctx, x1, y1, x2, y2, {
        color: theme.barPivot,
        width: 0.5 + intensity * 3,
      });
    }
  }

  // Draw ant paths (faint)
  if (antPaths.length > 0) {
    for (const path of antPaths) {
      ctx.beginPath();
      for (let i = 0; i < path.length; i++) {
        const x = mapX(cities[path[i]].x);
        const y = mapY(cities[path[i]].y);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      // Close the tour
      ctx.lineTo(mapX(cities[path[0]].x), mapY(cities[path[0]].y));
      ctx.strokeStyle = theme.barCompare + '44';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Draw best path (highlighted)
  if (bestPath.length > 0) {
    ctx.beginPath();
    for (let i = 0; i < bestPath.length; i++) {
      const x = mapX(cities[bestPath[i]].x);
      const y = mapY(cities[bestPath[i]].y);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(mapX(cities[bestPath[0]].x), mapY(cities[bestPath[0]].y));
    ctx.strokeStyle = theme.barSorted;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Draw cities as nodes
  for (let i = 0; i < n; i++) {
    const x = mapX(cities[i].x);
    const y = mapY(cities[i].y);
    drawNode(ctx, x, y, String(i), {
      radius: 14,
      fill: theme.background,
      stroke: theme.text,
      textColor: theme.text,
      fontSize: 10,
    });
  }

  // Labels
  drawText(ctx, `ACO (TSP) — Iteration ${iteration}`, width / 2, 16, {
    color: theme.text,
    size: 13,
    align: 'center',
  });
  drawText(ctx, `Best cost: ${bestCost.toFixed(3)}`, width / 2, 32, {
    color: theme.barSorted,
    size: 11,
    align: 'center',
  });

  // Legend
  const legendX = 12;
  let legendY = height - 64;
  ctx.font = `11px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = theme.barSorted;
  ctx.fillRect(legendX, legendY - 2, 16, 3);
  ctx.fillStyle = theme.text;
  ctx.fillText('Best path', legendX + 22, legendY);
  legendY += 16;

  ctx.strokeStyle = theme.barCompare + '44';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(legendX, legendY);
  ctx.lineTo(legendX + 16, legendY);
  ctx.stroke();
  ctx.fillStyle = theme.text;
  ctx.fillText('Ant tours', legendX + 22, legendY);
  legendY += 16;

  ctx.fillStyle = theme.barPivot;
  ctx.fillRect(legendX, legendY - 2, 16, 3);
  ctx.fillStyle = theme.text;
  ctx.fillText('Pheromones', legendX + 22, legendY);

  // Description
  drawDescription(ctx, width, height, step, theme);
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  points: number,
  color: string
) {
  const innerR = outerR * 0.4;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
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
  ctx.font = `12px 'JetBrains Mono', monospace`;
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
