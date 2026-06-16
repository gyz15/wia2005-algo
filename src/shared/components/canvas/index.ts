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
