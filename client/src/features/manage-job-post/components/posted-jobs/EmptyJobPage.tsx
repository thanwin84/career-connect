'use client';

import { Link } from '@/lib/navigation';
import { FiBriefcase, FiPlus } from 'react-icons/fi';

type Props = {
  className?: string;
};

export default function EmptyJobPage({ className }: Props) {
  return (
    <div
      className={`p-10 rounded-2xl bg-surface border border-border text-center flex flex-col items-center gap-3 ${className ?? ''}`}
    >
      <span className='w-12 h-12 rounded-xl bg-surface-subtle text-muted flex items-center justify-center'>
        <FiBriefcase className='w-5 h-5' />
      </span>
      <h2 className='font-display text-xl font-bold text-ink'>
        No posted jobs yet
      </h2>
      <p className='text-sm text-muted max-w-sm'>
        Create your first job opening to start receiving and managing candidate
        applications.
      </p>
      <Link
        to='/post-jobs'
        className='mt-2 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors'
      >
        <FiPlus className='w-4 h-4' />
        <span>Create Job</span>
      </Link>
    </div>
  );
}
