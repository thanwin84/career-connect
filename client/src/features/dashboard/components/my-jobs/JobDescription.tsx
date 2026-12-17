'use client';

import { useState } from 'react';
import { FiDownload, FiEye, FiFileText } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { UserCard } from '@/components/ui';
import RichTextContent from '@/components/ui/RichTextContent';
import { useMyJobStore } from '@/lib/store/MyJobsStore';
import { getLastStatusUpdatedDate } from '@/utils';
import ResumePreviewModal from '@/features/resumes/components/preview/ResumePreviewModal';
import { getTemplateBadgeLabel } from '@/features/resumes/utils/resumeHelpers';
import JobHeader from './JobHeader';
import JobStatusBadge from './JobStatusBadge';

type Props = {
  className?: string;
};

export default function JobDescription({ className }: Props) {
  const myJobStore = useMyJobStore();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  if (!myJobStore.selectedMyJob) {
    return null;
  }
  const statusUpdatedDate = getLastStatusUpdatedDate(
    myJobStore.selectedMyJob.statusHistory
  );
  const { job, company, createdAt, resumeSnapshot } = myJobStore.selectedMyJob;

  const handleDownloadPdf = async () => {
    if (!resumeSnapshot) return;
    try {
      setIsExporting(true);
      const { exportResumeToPdf } = await import(
        '@/features/resumes/pdf/exportResumeToPdf'
      );
      await exportResumeToPdf(resumeSnapshot);
    } catch (err) {
      console.error('PDF export failed:', err);
      toast.error('Failed to download resume PDF');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <article
      className={`py-6 px-4 bg-white dark:bg-stone-800 rounded-md ${className}`}
    >
      <JobHeader
        position={job.position}
        company={company}
        jobLocation={job.jobLocation.city}
        country={job.jobLocation.country}
        jobCreatedDate={createdAt}
      />
      <JobStatusBadge
        statusLabel={myJobStore.selectedMyJob.status}
        date={statusUpdatedDate}
        className='mt-4'
      />
      <UserCard user={myJobStore.selectedMyJob.recruiter} className='mt-4' />

      {resumeSnapshot && (
        <div className='mt-4 p-3.5 rounded-xl border border-border bg-surface-subtle/50 flex flex-wrap items-center justify-between gap-3'>
          <div className='flex items-center gap-2.5 min-w-0'>
            <div className='p-2 rounded-lg bg-surface border border-border text-ink shrink-0'>
              <FiFileText className='w-4 h-4' />
            </div>
            <div className='min-w-0'>
              <p className='text-xs font-semibold uppercase tracking-wider text-muted'>
                Submitted Resume
              </p>
              <p className='text-sm font-semibold text-ink truncate'>
                {resumeSnapshot.title}
              </p>
              <p className='text-[11px] text-muted'>
                {getTemplateBadgeLabel(resumeSnapshot.templateId)}
              </p>
            </div>
          </div>

          <div className='flex items-center gap-2 shrink-0'>
            <button
              type='button'
              onClick={() => setPreviewOpen(true)}
              className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-surface text-ink hover:bg-surface-subtle'
            >
              <FiEye className='w-3.5 h-3.5' />
              View
            </button>
            <button
              type='button'
              disabled={isExporting}
              onClick={handleDownloadPdf}
              className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50'
            >
              <FiDownload className='w-3.5 h-3.5' />
              {isExporting ? 'Exporting...' : 'PDF'}
            </button>
          </div>
        </div>
      )}

      <div className='mt-5 pt-4 border-t border-border'>
        <h3 className='text-sm font-semibold text-ink mb-2'>Job Description</h3>
        <RichTextContent html={job.description} />
      </div>

      <ResumePreviewModal
        resume={previewOpen && resumeSnapshot ? resumeSnapshot : null}
        onClose={() => setPreviewOpen(false)}
        subtitle={`Submitted for ${job.position} at ${company}`}
      />
    </article>
  );
}
