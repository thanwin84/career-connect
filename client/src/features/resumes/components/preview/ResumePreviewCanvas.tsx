'use client';

import { useEffect, useRef, useState } from 'react';
import { FiMaximize2, FiZoomIn, FiZoomOut } from 'react-icons/fi';
import { RenderableResume } from '@/features/resumes/utils/resumeHelpers';
import ResumeTemplateRenderer from '@/features/resumes/components/templates/ResumeTemplateRenderer';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

type Props = {
  resume: RenderableResume;
  showControls?: boolean;
  printable?: boolean;
  onFullscreen?: () => void;
  maxFitScale?: number;
  className?: string;
};

export default function ResumePreviewCanvas({
  resume,
  showControls = true,
  printable = true,
  onFullscreen,
  maxFitScale = 1,
  className = '',
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [fitScale, setFitScale] = useState(0.72);
  const [zoomMode, setZoomMode] = useState<'fit' | number>('fit');
  const [contentHeight, setContentHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateScale = () => {
      const availableWidth = Math.max(280, el.clientWidth - 48);
      setFitScale(Math.min(maxFitScale, availableWidth / A4_WIDTH_PX));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxFitScale]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const updateHeight = () => {
      setContentHeight(Math.max(A4_HEIGHT_PX, el.scrollHeight));
    };
    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [resume]);

  const effectiveScale = zoomMode === 'fit' ? fitScale : zoomMode;
  const pageCount = Math.max(1, Math.ceil((contentHeight - 4) / A4_HEIGHT_PX));
  const scaledWidth = Math.round(A4_WIDTH_PX * effectiveScale);
  const scaledHeight = Math.round(
    Math.max(contentHeight, pageCount * A4_HEIGHT_PX) * effectiveScale
  );

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {showControls && (
        <div className="no-print flex items-center justify-between gap-2 px-4 py-2 border-b border-border bg-surface text-xs text-muted shrink-0">
          <span>
            A4 Preview · {pageCount} {pageCount === 1 ? 'page' : 'pages'}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setZoomMode(
                  Math.max(0.45, Number((effectiveScale - 0.1).toFixed(2)))
                )
              }
              title="Zoom out"
              className="p-1.5 rounded hover:bg-surface-subtle text-ink transition-colors"
            >
              <FiZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomMode('fit')}
              title="Reset to fit width"
              className="px-2 py-0.5 rounded text-[11px] font-medium hover:bg-surface-subtle text-ink transition-colors"
            >
              {Math.round(effectiveScale * 100)}%
            </button>
            <button
              type="button"
              onClick={() =>
                setZoomMode(
                  Math.min(1.5, Number((effectiveScale + 0.1).toFixed(2)))
                )
              }
              title="Zoom in"
              className="p-1.5 rounded hover:bg-surface-subtle text-ink transition-colors"
            >
              <FiZoomIn className="w-3.5 h-3.5" />
            </button>

            {onFullscreen && (
              <>
                <div className="h-4 w-px bg-border mx-1" />
                <button
                  type="button"
                  onClick={onFullscreen}
                  title="View in full window"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-ink hover:bg-surface-subtle transition-colors"
                >
                  <FiMaximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Full View</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className="flex-1 overflow-auto bg-zinc-200/70 dark:bg-zinc-950 p-5 sm:p-8 flex justify-center items-start"
      >
        <div
          style={{ width: scaledWidth, height: scaledHeight }}
          className="relative shrink-0"
        >
          <div
            ref={contentRef}
            style={{
              width: A4_WIDTH_PX,
              transform: `scale(${effectiveScale})`,
              transformOrigin: 'top left',
            }}
            className={`${
              printable ? 'resume-print-root' : ''
            } bg-white shadow-xl ring-1 ring-black/10 relative`}
          >
            <ResumeTemplateRenderer resume={resume} />

            {/* Visual A4 Page Break Guides (hidden during print) */}
            {pageCount > 1 &&
              Array.from({ length: pageCount - 1 }).map((_, idx) => (
                <div
                  key={idx}
                  style={{ top: (idx + 1) * A4_HEIGHT_PX }}
                  className="no-print pointer-events-none absolute left-0 right-0 flex items-center"
                >
                  <div className="flex-1 border-t border-dashed border-zinc-400" />
                  <span className="px-2 py-0.5 text-[10px] font-medium bg-zinc-800 text-white rounded-full mx-2">
                    Page {idx + 2}
                  </span>
                  <div className="flex-1 border-t border-dashed border-zinc-400" />
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
