'use client';

import { RefObject, useEffect } from 'react';

type Options = {
  enabled?: boolean;
  /** Grid cell size in px – must match the CSS grid background-size. */
  cell?: number;
  /** Glow radius in cells. */
  radius?: number;
  /** Highlight color as space-separated RGB, e.g. "99 102 241". */
  rgb?: string;
  /** Intensity lost per frame (~0.04 ≈ 400ms fade at 60fps). */
  fade?: number;
};

/**
 * Draws a cursor-following cell highlight on a canvas that overlays a grid.
 * Pointer events are tracked on the root element's parent so the effect keeps
 * working while hovering content stacked above the (pointer-events-none) root.
 */
export function useGridHighlight(
  rootRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  {
    enabled = true,
    cell = 36,
    radius = 2.5,
    rgb = '99 102 241',
    fade = 0.04,
  }: Options = {}
) {
  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const host = root?.parentElement;
    if (!root || !canvas || !host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cells = new Map<string, number>();
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = root.clientWidth;
      height = root.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const frame = () => {
      if (pointer) {
        const cx = Math.floor(pointer.x / cell);
        const cy = Math.floor(pointer.y / cell);
        const r = Math.ceil(radius);
        for (let dx = -r; dx <= r; dx++) {
          for (let dy = -r; dy <= r; dy++) {
            const dist = Math.hypot(dx, dy);
            if (dist > radius) continue;
            const target = 1 - dist / (radius + 0.5);
            const key = `${cx + dx},${cy + dy}`;
            const cur = cells.get(key) ?? 0;
            if (target > cur) cells.set(key, cur + (target - cur) * 0.35);
          }
        }
      }

      ctx.clearRect(0, 0, width, height);
      cells.forEach((v, key) => {
        const [x, y] = key.split(',').map(Number);
        ctx.fillStyle = `rgb(${rgb} / ${v * 0.22})`;
        ctx.fillRect(x * cell + 1, y * cell + 1, cell - 1, cell - 1);
        ctx.strokeStyle = `rgb(${rgb} / ${v * 0.55})`;
        ctx.strokeRect(x * cell + 0.5, y * cell + 0.5, cell, cell);
        const next = v - fade;
        if (next <= 0) cells.delete(key);
        else cells.set(key, next);
      });

      raf = cells.size || pointer ? requestAnimationFrame(frame) : 0;
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      kick();
    };
    const onLeave = () => {
      pointer = null;
      kick();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(root);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled, cell, radius, rgb, fade, rootRef, canvasRef]);
}
