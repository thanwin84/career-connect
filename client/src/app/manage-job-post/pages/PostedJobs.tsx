import { getCurrentUserJobsRequest } from '@/lib/api';
import { GetUserJobsApiResponse, UserJobSearchParams } from '@/lib/types';
import { LoaderFunctionArgs, useLoaderData } from 'react-router-dom';
import { toast } from 'react-toastify';
import { SearchJobsContainer, JobsContainer } from '../components/posted-jobs';
import {
  AllJobsContext,
  AllJobsContextValue,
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

export const loader = async ({
  request,
}: LoaderFunctionArgs): Promise<AllJobsContextValue> => {
  const params = Object.fromEntries(
    new URL(request.url).searchParams.entries()
  ) as UserJobSearchParams;
  try {
    const data = await getCurrentUserJobsRequest(params);
    return {
      data: data?.data ? data : emptyJobsResponse,
      searchValues: params,
    };
  } catch (error: unknown) {
    const message =
      (error as { response?: { data?: { message?: string } } })?.response?.data
        ?.message || 'Failed to load posted jobs';
    toast.error(message);
    return {
      data: emptyJobsResponse,
      searchValues: params,
    };
  }
};

export default function PostedJobs() {
  const loaderData = useLoaderData() as AllJobsContextValue | undefined;
  const data = loaderData?.data ?? emptyJobsResponse;
  const searchValues = loaderData?.searchValues ?? {};

  return (
    <AllJobsContext.Provider
      value={{
        searchValues,
        data,
      }}
    >
      <section className='w-full min-w-0'>
        <SearchJobsContainer />
        <JobsContainer />
      </section>
    </AllJobsContext.Provider>
  );
}

export { useAllJobsContext };
