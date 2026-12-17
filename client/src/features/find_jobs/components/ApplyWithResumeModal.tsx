'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/lib/navigation';
import dayjs from 'dayjs';
import {
  FiCheckCircle,
  FiEye,
  FiFileText,
  FiPlus,
  FiStar,
  FiX,
} from 'react-icons/fi';
import { Job, Resume } from '@/lib/types';
import { useGetResumes } from '@/hooks/api/resume/useResumes';
import { getTemplateBadgeLabel } from '@/features/resumes/utils/resumeHelpers';
import ResumePreviewModal from '@/features/resumes/components/preview/ResumePreviewModal';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  job: Job;
  isSubmitting: boolean;
  onConfirmApply: (resumeId?: string) => void;
};

export default function ApplyWithResumeModal({
  isOpen,
  onClose,
  job,
  isSubmitting,
  onConfirmApply,
}: Props) {
  const { data: resumes = [], isLoading } = useGetResumes(isOpen);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [previewResume, setPreviewResume] = useState<Resume | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (resumes.length > 0) {
      const preferred = resumes.find((r) => r.isDefault) || resumes[0];
      setSelectedResumeId(preferred.id);
    } else {
      setSelectedResumeId('');
    }
  }, [isOpen, resumes]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
          <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-border">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Apply for {job.position}
              </h2>
              <p className="text-xs text-muted mt-0.5">
                {job.company?.name} · Select a resume to attach to your
                application.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2.5 animate-pulse">
                <div className="h-16 rounded-xl bg-surface-subtle" />
                <div className="h-16 rounded-xl bg-surface-subtle" />
              </div>
            ) : resumes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center">
                <FiFileText className="w-7 h-7 text-muted mx-auto mb-2" />
                <h3 className="text-sm font-semibold text-ink">
                  You haven&apos;t created a resume yet
                </h3>
                <p className="text-xs text-muted mt-1">
                  Build a tailored resume from your Career Connect profile in
                  minutes, or apply without attaching one.
                </p>
                <Link
                  to="/resume-builder"
                  onClick={onClose}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90"
                >
                  <FiPlus className="w-3.5 h-3.5" />
                  Open Resume Builder
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Choose a Resume
                  </span>
                  <Link
                    to="/resume-builder"
                    onClick={onClose}
                    className="text-xs font-medium text-ink underline hover:opacity-80"
                  >
                    Manage Resumes
                  </Link>
                </div>

                {resumes.map((resume) => {
                  const selected = selectedResumeId === resume.id;
                  return (
                    <div
                      key={resume.id}
                      onClick={() => setSelectedResumeId(resume.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                        selected
                          ? 'border-zinc-900 dark:border-zinc-100 bg-surface-subtle ring-1 ring-zinc-900 dark:ring-zinc-100'
                          : 'border-border hover:bg-surface-subtle/50'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="mt-0.5 shrink-0">
                          <FiCheckCircle
                            className={`w-4 h-4 ${
                              selected ? 'text-emerald-600' : 'text-subtle'
                            }`}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-ink truncate">
                              {resume.title}
                            </span>
                            {resume.isDefault && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 shrink-0">
                                <FiStar className="w-2.5 h-2.5" /> Default
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted mt-0.5">
                            {getTemplateBadgeLabel(resume.templateId)} · Updated{' '}
                            {dayjs(resume.updatedAt).format('MMM D, YYYY')}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewResume(resume);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-border bg-surface text-ink hover:bg-surface-subtle shrink-0"
                      >
                        <FiEye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                    </div>
                  );
                })}

                {/* Optional fallback: Apply without resume */}
                <button
                  type="button"
                  onClick={() => setSelectedResumeId('')}
                  className={`w-full p-3 rounded-xl border text-left text-xs transition-all flex items-center gap-2.5 ${
                    selectedResumeId === ''
                      ? 'border-zinc-900 dark:border-zinc-100 bg-surface-subtle text-ink font-semibold'
                      : 'border-border text-muted hover:text-ink'
                  }`}
                >
                  <FiCheckCircle
                    className={`w-4 h-4 shrink-0 ${
                      selectedResumeId === ''
                        ? 'text-emerald-600'
                        : 'text-subtle'
                    }`}
                  />
                  Apply without attaching a resume
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-border bg-surface-subtle/30">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-border text-ink hover:bg-surface-subtle"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onConfirmApply(selectedResumeId || undefined)}
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting
                ? 'Submitting...'
                : selectedResumeId
                  ? 'Apply with Selected Resume'
                  : 'Submit Application'}
            </button>
          </div>
        </div>
      </div>

      <ResumePreviewModal
        resume={previewResume}
        onClose={() => setPreviewResume(null)}
      />
    </>
  );
}
