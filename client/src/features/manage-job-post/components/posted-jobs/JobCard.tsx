'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {
  LocationArrowIcon,
  CalenderIcon,
  BriefcaseIcon,
} from '@/assets/icons/Icons';
import { Button } from '@/components/ui';
import { htmlToPlainText } from '@/components/ui/RichTextContent';
import { Job } from '@/lib/types';
import { customFetch } from '@/utils';
import day from 'dayjs';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import { Link } from '@/lib/navigation';
import JobInfo from './JobInfo';

day.extend(advancedFormat);

type Props = {
  job: Job;
};

export default function JobCard({ job }: Props) {
  const queryClient = useQueryClient();
  const date = day(job.createdAt).format('MMM Do, YYYY');
  const excerpt = htmlToPlainText(job.description);

  const deleteMutation = useMutation({
    mutationFn: () => customFetch.delete(`/jobs/${job._id}`),
    onSuccess: () => {
      toast.success('Job is deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['posted-jobs'] });
    },
    onError: (error: { response?: { data?: { message?: string } } }) => {
      toast.error(error?.response?.data?.message || 'Failed to delete job');
    },
  });

  return (
    <article
      role='listitem'
      aria-labelledby={`job-title-${job._id}`}
      className='p-5 rounded-2xl bg-surface border border-border shadow-sm flex flex-col justify-between gap-4 min-w-0 transition-colors duration-200'
    >
      <header className='flex items-center gap-3.5 pb-4 border-b border-border min-w-0'>
        <div className='w-11 h-11 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 font-bold text-base flex items-center justify-center shrink-0'>
          {job.company?.name?.substring(0, 1).toUpperCase() || 'J'}
        </div>
        <div className='min-w-0'>
          <h3
            id={`job-title-${job._id}`}
            className='text-base font-semibold text-ink truncate'
          >
            {job.position}
          </h3>
          <h4 className='text-sm text-muted truncate'>{job.company?.name}</h4>
        </div>
      </header>

      <div className='grid grid-cols-2 gap-y-3 gap-x-2 text-sm text-muted'>
        <JobInfo
          icon={<LocationArrowIcon className='text-ink' />}
          text={job.jobLocation?.city || 'Remote'}
        />
        <JobInfo
          icon={<CalenderIcon className='text-ink' />}
          text={date}
        />
        <JobInfo
          icon={<BriefcaseIcon className='text-ink' />}
          text={job.jobType}
        />
      </div>

      {excerpt && (
        <p className='text-xs text-muted line-clamp-2 leading-relaxed'>
          {excerpt}
        </p>
      )}

      <div className='flex items-center gap-2 pt-2 border-t border-border'>
        <Link
          to={`/post-jobs/edit/${job._id}`}
          className='px-4 py-2 text-sm font-semibold rounded-lg bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors'
        >
          Edit
        </Link>
        <Button
          category='outlined'
          type='button'
          onClick={() => deleteMutation.mutate()}
          classname='text-sm font-semibold rounded-lg'
          loading={deleteMutation.isPending}
          loadingText='Deleting...'
        >
          Delete
        </Button>
      </div>
    </article>
  );
}
