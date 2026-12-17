import { useState } from 'react';
import { FiDownload, FiPrinter, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { RenderableResume } from '@/app/resumes/utils/resumeHelpers';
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

  if (!resume) return null;

  const handleDownloadPdf = async () => {
    try {
      setIsExporting(true);
      const { exportResumeToPdf } = await import(
        '@/app/resumes/pdf/exportResumeToPdf'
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6">
      <div className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
        <div className="no-print flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border bg-surface">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink truncate">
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
              {isExporting ? 'Generating PDF...' : 'Download PDF'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle transition-colors"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        <ResumePreviewCanvas resume={resume} className="flex-1 min-h-0" />
      </div>
    </div>
  );
}
