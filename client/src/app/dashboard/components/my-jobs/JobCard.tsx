import { JobApplication, JobStatus } from '@/lib/types';
import JobStatusBadge from './JobStatusBadge';

type Props = {
  className?: string;
  jobApplication: JobApplication;
  jobStatus: JobStatus;
  date: string;
};

export default function JobCard({
  className,
  jobApplication,
  jobStatus,
  date,
}: Props) {
  const { job, company } = jobApplication;

  return (
    <article
      className={`bg-surface border border-border px-5 py-4 rounded-xl flex gap-4 shadow-sm hover:border-primary/60 transition-colors ${className ?? ''}`}
    >
      <span className='w-10 h-10 rounded-lg bg-primary-soft text-primary-ink flex items-center justify-center text-lg my-auto font-bold shrink-0'>
        {company.substring(0, 1)}
      </span>
      <div className='space-y-2 min-w-0'>
        <p className='text-base font-semibold text-ink truncate'>
          {job.position}
        </p>
        <p className='flex gap-3 text-sm'>
          <span className='font-medium text-ink'>
            {company}
          </span>
          <span className='text-muted'>
            {job.jobLocation.city}, {job.jobLocation.country}
          </span>
        </p>
        <JobStatusBadge statusLabel={jobStatus} date={date} />
      </div>
    </article>
  );
}
