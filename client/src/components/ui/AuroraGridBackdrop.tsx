'use client';

import { useRef } from 'react';
import { useGridHighlight } from './useGridHighlight';

type AuroraGridBackdropProps = {
  /** Enable cursor-follow cell highlight (listens on the parent element). */
  interactive?: boolean;
};

export default function AuroraGridBackdrop({
  interactive = false,
}: AuroraGridBackdropProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // cell must match background-size in .bg-architectural-grid
  useGridHighlight(rootRef, canvasRef, { enabled: interactive, cell: 36 });

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Radially masked architectural hairline grid */}
      <div className="absolute inset-0 bg-architectural-grid" />

      {/* Cursor-follow cell highlight (same radial mask as the grid) */}
      {interactive && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 [mask-image:radial-gradient(ellipse_78%_72%_at_50%_35%,black_35%,transparent_100%)]"
        />
      )}

      {/* Subtle neutral monochrome studio glow */}
      <div className="absolute -top-28 left-[18%] w-[26rem] h-72 rounded-full bg-zinc-900/[0.04] dark:bg-white/[0.04] blur-3xl" />

      <div className="absolute top-6 right-[16%] w-80 h-64 rounded-full bg-zinc-500/[0.05] dark:bg-zinc-400/[0.04] blur-3xl" />

      <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[30rem] h-44 rounded-full bg-zinc-400/[0.04] dark:bg-white/[0.03] blur-3xl" />
    </div>
  );
}
