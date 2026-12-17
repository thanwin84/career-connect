'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LoadingPage } from '@/components/ui';
import { getCurrentUserJobsRequest } from '@/lib/api';
import { GetUserJobsApiResponse, UserJobSearchParams } from '@/lib/types';
import { useSearchParams } from '@/lib/navigation';
import { SearchJobsContainer, JobsContainer } from '../components/posted-jobs';
import {
  AllJobsContext,
  useAllJobsContext,
} from '../context/allJobsContext';

const emptyJobsResponse: GetUserJobsApiResponse = {
  statusCode: 200,
  message: '',
  success: true,
  data: {
    jobs: [],
    pagination: {
      totalPages: 0,
      currentPage: 1,
      totalItems: 0,
    },
  },
};

export default function PostedJobs() {
  const [searchParams] = useSearchParams();

  const searchValues = useMemo<UserJobSearchParams>(() => {
    return Object.fromEntries(searchParams.entries()) as UserJobSearchParams;
  }, [searchParams]);

  const { data: fetchedData, isLoading } = useQuery({
    queryKey: ['posted-jobs', searchParams.toString()],
    queryFn: () => getCurrentUserJobsRequest(searchValues),
  });

  const data = fetchedData?.data ? fetchedData : emptyJobsResponse;

  return (
    <AllJobsContext.Provider
      value={{
        searchValues,
        data,
      }}
    >
      <section className='w-full min-w-0'>
        <SearchJobsContainer />
        {isLoading ? <LoadingPage /> : <JobsContainer />}
      </section>
    </AllJobsContext.Provider>
  );
}

export { useAllJobsContext };
