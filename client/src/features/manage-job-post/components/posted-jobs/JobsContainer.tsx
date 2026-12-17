'use client';

import { useAllJobsContext } from '../../context/allJobsContext';
import AllJobsPaginationContainer from './AllJobsPaginationContainer';
import EmptyJobPage from './EmptyJobPage';
import JobCard from './JobCard';

export default function JobsContainer() {
  const { data } = useAllJobsContext();
  const jobs = data?.data?.jobs ?? [];
  const pagination = data?.data?.pagination ?? {
    totalPages: 0,
    currentPage: 1,
    totalItems: 0,
  };

  if (jobs.length === 0) {
    return <EmptyJobPage />;
  }

  return (
    <section
      role='region'
      aria-label='list of jobs created by you'
      className='space-y-4 w-full min-w-0'
    >
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-semibold text-muted'>
          {pagination.totalItems} job{pagination.totalItems === 1 ? '' : 's'}{' '}
          found
        </h2>
      </div>

      <section
        role='list'
        aria-label='job list created by you'
        className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
      >
        {jobs.map((job) => (
          <JobCard key={job._id} job={job} />
        ))}
      </section>

      {pagination.totalPages > 1 && (
        <div className='pt-2'>
          <AllJobsPaginationContainer />
        </div>
      )}
    </section>
  );
}
