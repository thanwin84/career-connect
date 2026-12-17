'use client';

import { LoadingPage, Pagination } from '@/components/ui';
import { useWindowScreenSize } from '@/hooks';
import { useGetMyApplications } from '@/hooks/api';
import { useMyJobStore } from '@/lib/store/MyJobsStore';
import { JobStatus, JobApplication } from '@/lib/types';
import { getLastStatusUpdatedDate } from '@/utils';
import { useSearchParams, useNavigate } from '@/lib/navigation';
import JobCard from './JobCard';
import JobDescription from './JobDescription';
import NotAvailable from './NotAvailable';

type Props = {
  className?: string;
  type: JobStatus;
};

export default function MyJobsContainer({ type = 'all' }: Props) {
  const { data, isLoading } = useGetMyApplications(type);
  const [searchParams, setSearchParams] = useSearchParams();
  const breakPoint = useWindowScreenSize();
  const navigate = useNavigate();

  const myJobStore = useMyJobStore();
  if (isLoading) {
    return <LoadingPage />;
  }
  if (!data || data.data.jobApplications.length === 0) {
    return <NotAvailable />;
  }

  const { jobApplications, pagination } = data.data;
  function handlePageChage(pageNumber: number) {
    searchParams.set('page', String(pageNumber));
    setSearchParams(searchParams);
  }
  function handleClick(job: JobApplication) {
    myJobStore.selectMyJob(job);
    if (breakPoint === 'sm') {
      navigate(`/dashboard/my-jobs/${job._id}`);
    }
  }

  return (
    <section className='flex flex-col md:flex-row gap-6 w-full min-w-0'>
      <ul className='space-y-4 mt-4 w-full md:w-[40%] shrink-0 min-w-0'>
        {jobApplications?.map((job) => {
          return (
            <li
              className='cursor-pointer'
              key={job._id}
              onClick={() => handleClick(job)}
            >
              <JobCard
                date={getLastStatusUpdatedDate(job.statusHistory)}
                key={job._id}
                jobApplication={job}
                jobStatus={job.status}
              />
            </li>
          );
        })}
        {pagination.totalPages > 1 && (
          <Pagination
            totalPages={pagination.totalPages}
            currentPage={pagination.currentPage}
            handlePageChange={handlePageChage}
          />
        )}
      </ul>
      {breakPoint !== 'sm' && <JobDescription className='flex-1 min-w-0 mt-4' />}
    </section>
  );
}
