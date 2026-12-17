'use client';

import { useEffect, useState } from 'react';
import { FiDownload, FiMinimize2, FiPrinter, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { RenderableResume } from '@/features/resumes/utils/resumeHelpers';
import ResumePreviewCanvas from './ResumePreviewCanvas';

type Props = {
  resume: RenderableResume | null;
  onClose: () => void;
  subtitle?: string;
};

export default function ResumePreviewModal({
  resume,
  onClose,
  subtitle,
}: Props) {
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (!resume) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [resume, onClose]);

  if (!resume) return null;

  const handleDownloadPdf = async () => {
    try {
      setIsExporting(true);
      const { exportResumeToPdf } = await import(
        '@/features/resumes/pdf/exportResumeToPdf'
      );
      await exportResumeToPdf(resume);
    } catch (err) {
      console.error('PDF export failed:', err);
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen bg-surface flex flex-col overflow-hidden">
      <div className="no-print h-14 shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 border-b border-border bg-surface">
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-semibold text-ink truncate">
            {resume.title || 'Resume Preview'}
          </h2>
          {subtitle && (
            <p className="text-xs text-muted truncate">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            title="Print resume"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border text-ink hover:bg-surface-subtle transition-colors"
          >
            <FiPrinter className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <FiDownload className="w-3.5 h-3.5" />
            {isExporting ? 'Exporting...' : 'Download PDF'}
          </button>

          <button
            type="button"
            onClick={onClose}
            title="Exit full window (Esc)"
            aria-label="Close full window preview"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-border text-muted hover:text-ink hover:bg-surface-subtle transition-colors"
          >
            <FiMinimize2 className="w-3.5 h-3.5 hidden sm:block" />
            <FiX className="w-4 h-4 sm:hidden" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </div>

      <ResumePreviewCanvas
        resume={resume}
        maxFitScale={1.15}
        className="flex-1 min-h-0"
      />
    </div>
  );
}
