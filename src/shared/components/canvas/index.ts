import { useCallback, useEffect, useRef } from 'react';

export function useCanvas(
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, rect.width, rect.height);
    draw(ctx, rect.width, rect.height);
  }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new ResizeObserver(() => render());
    observer.observe(canvas);

    render();

    return () => observer.disconnect();
  }, [render]);

  return { canvasRef, render };
}

export function drawBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options?: { color?: string; size?: number; align?: CanvasTextAlign }
) {
  ctx.fillStyle = options?.color ?? '#000';
  ctx.font = `${options?.size ?? 14}px 'JetBrains Mono', monospace`;
  ctx.textAlign = options?.align ?? 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** Draw a grid cell (for DP tables, hash tables, matrices) */
export function drawCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  options?: { fill?: string; stroke?: string; textColor?: string; fontSize?: number }
) {
  const fill = options?.fill ?? 'transparent';
  const stroke = options?.stroke ?? '#888';
  const textColor = options?.textColor ?? '#000';
  const fontSize = options?.fontSize ?? 12;

  ctx.fillStyle = fill;
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, width, height);

  ctx.fillStyle = textColor;
  ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y + height / 2);
}

/** Draw a graph node (circle with label) */
export function drawNode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  options?: { radius?: number; fill?: string; stroke?: string; textColor?: string; fontSize?: number }
) {
  const r = options?.radius ?? 20;
  const fill = options?.fill ?? '#fff';
  const stroke = options?.stroke ?? '#333';
  const textColor = options?.textColor ?? '#000';
  const fontSize = options?.fontSize ?? 12;

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = `bold ${fontSize}px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y);
}

/** Draw an edge between two nodes */
export function drawEdge(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  options?: { color?: string; width?: number; label?: string; labelColor?: string }
) {
  const color = options?.color ?? '#888';
  const lineWidth = options?.width ?? 1.5;

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();

  if (options?.label) {
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    ctx.fillStyle = options?.labelColor ?? color;
    ctx.font = `10px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(options.label, midX, midY - 4);
  }
}

/** Draw a directed edge (arrow) between two nodes, stopping at node radius */
export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  options?: { color?: string; width?: number; label?: string; labelColor?: string; nodeRadius?: number; headSize?: number }
) {
  const color = options?.color ?? '#888';
  const lineWidth = options?.width ?? 1.5;
  const nodeR = options?.nodeRadius ?? 20;
  const headSize = options?.headSize ?? 8;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist === 0) return;

  const ux = dx / dist;
  const uy = dy / dist;

  const startX = x1 + ux * nodeR;
  const startY = y1 + uy * nodeR;
  const endX = x2 - ux * nodeR;
  const endY = y2 - uy * nodeR;

  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();

  // Arrowhead
  const angle = Math.atan2(endY - startY, endX - startX);
  ctx.beginPath();
  ctx.moveTo(endX, endY);
  ctx.lineTo(endX - headSize * Math.cos(angle - Math.PI / 6), endY - headSize * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(endX - headSize * Math.cos(angle + Math.PI / 6), endY - headSize * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  if (options?.label) {
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    ctx.fillStyle = options?.labelColor ?? color;
    ctx.font = `10px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(options.label, midX, midY - 4);
  }
}

/** Draw a grid of cells (for DP tables, hash tables) */
export function drawGrid(
  ctx: CanvasRenderingContext2D,
  data: string[][],
  x: number,
  y: number,
  cellWidth: number,
  cellHeight: number,
  options?: { headerRow?: string[]; headerCol?: string[]; highlightCells?: [number, number][]; highlightColor?: string; stroke?: string; fontSize?: number }
) {
  const stroke = options?.stroke ?? '#888';
  const fontSize = options?.fontSize ?? 12;
  const hColor = options?.highlightColor ?? '#ffd700';
  const highlightSet = new Set((options?.highlightCells ?? []).map(([r, c]) => `${r},${c}`));

  let offsetX = x;
  let offsetY = y;

  // Column headers
  if (options?.headerRow) {
    for (let c = 0; c < options.headerRow.length; c++) {
      drawCell(ctx, offsetX + (c + (options.headerCol ? 1 : 0)) * cellWidth, offsetY, cellWidth, cellHeight, options.headerRow[c], { fill: '#e8e8e8', stroke, fontSize });
    }
    offsetY += cellHeight;
  }

  for (let r = 0; r < data.length; r++) {
    // Row header
    if (options?.headerCol) {
      drawCell(ctx, offsetX, offsetY + r * cellHeight, cellWidth, cellHeight, options.headerCol[r], { fill: '#e8e8e8', stroke, fontSize });
    }
    for (let c = 0; c < data[r].length; c++) {
      const isHighlighted = highlightSet.has(`${r},${c}`);
      const colOffset = options?.headerCol ? 1 : 0;
      drawCell(ctx, offsetX + (c + colOffset) * cellWidth, offsetY + r * cellHeight, cellWidth, cellHeight, data[r][c], {
        fill: isHighlighted ? hColor : 'transparent',
        stroke,
        fontSize,
      });
    }
  }
}
