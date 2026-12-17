'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  FilterJobsContainer,
  SearchBar,
  FindJobsContainer,
} from '../components';
import { LoadingPage, SlideOpen } from '@/components/ui';
import { useLocation } from '@/lib/navigation';
import JobDetails from '../components/JobDetails';
import {
  JobType,
  ExperianceLevel,
  JobSortBy,
  Job,
  JobListResponse,
  PublicJobsSearchParams,
} from '@/lib/types';
import { getJobsRequest } from '@/lib/api';

export type FormState = {
  jobType: JobType[];
  experianceLevel: ExperianceLevel[];
  location: string;
  search: string;
  sort: JobSortBy;
};

type ContextT = {
  data: JobListResponse;
  paramsObject: Partial<PublicJobsSearchParams>;
  resetFormState: () => void;
  updateFormState: (updates: Partial<FormState>) => void;
  toggleOpenDetails: () => void;
  formState: FormState;
  currentJobDetails: Job | undefined;
  handleCurrentJobDetails: (job: Job) => void;
  addAppliedId?: (id: string) => void;
};

const emptyJobsList: JobListResponse = {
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

const findJobsContext = createContext<ContextT | undefined>(undefined);

type Props = {
  initialData?: JobListResponse;
  initialSearch?: string;
};

export default function FindJobs({ initialData, initialSearch }: Props) {
  const { search } = useLocation();
  const [openDetails, setOpenDetails] = useState(false);
  const [currentJobDetails, setCurrentJobDetails] = useState<Job>();

  const paramsObject = useMemo<FormState>(() => {
    const params = new URLSearchParams(search);
    return {
      jobType: params.getAll('jobType[]') as JobType[],
      experianceLevel: params.getAll('experianceLevel[]') as ExperianceLevel[],
      location: params.get('location') || '',
      search: params.get('search') || '',
      sort: (params.get('sort') as JobSortBy) || 'newest',
    };
  }, [search]);

  const [formState, setFormState] = useState<FormState>(paramsObject);

  useEffect(() => {
    setFormState(paramsObject);
  }, [paramsObject]);

  const isInitialQuery =
    initialData !== undefined && (initialSearch ?? '') === search;

  const { data: fetchedData, isLoading } = useQuery({
    queryKey: ['public-jobs', search],
    queryFn: () => getJobsRequest(search),
    initialData: isInitialQuery ? initialData : undefined,
  });

  const data = fetchedData ?? initialData ?? emptyJobsList;

  function handleCurrentJobDetails(job: Job) {
    setCurrentJobDetails(job);
  }

  function resetFormState() {
    setFormState({
      jobType: [],
      experianceLevel: [],
      location: '',
      search: '',
      sort: 'newest',
    });
  }

  function updateFormState(updates: Partial<FormState>) {
    setFormState((prev) => ({ ...prev, ...updates }));
  }

  function toggleOpenDetails() {
    setOpenDetails((prev) => !prev);
  }

  return (
    <section className='w-full bg-slate-50 dark:bg-stone-800 px-4 sm:px-10 py-6'>
      <findJobsContext.Provider
        value={{
          toggleOpenDetails,
          paramsObject,
          data,
          formState,
          resetFormState,
          updateFormState,
          currentJobDetails,
          handleCurrentJobDetails,
        }}
      >
        <SearchBar
          className='mb-2 rounded-md'
          defaultSearch={formState.search}
          defaultLocation={formState.location}
        />
        {isLoading && !initialData ? (
          <LoadingPage />
        ) : (
          <div className='w-full lg:w-5/6 flex flex-col md:flex-row gap-10 mt-4 relative'>
            <FilterJobsContainer className='w-full mx-auto md:w-[280px] md:sticky md:top-24 md:self-start flex-none' />
            <FindJobsContainer className='w-2/6 flex-grow' />
          </div>
        )}

        <SlideOpen
          isOpen={openDetails}
          className='overflow-y-scroll bg-stone-900'
          closeFn={toggleOpenDetails}
        >
          {openDetails && <JobDetails />}
        </SlideOpen>
      </findJobsContext.Provider>
    </section>
  );
}

export const useFindJobsContext = () => {
  const context = useContext(findJobsContext);
  if (!context) {
    throw new Error(
      'useFindJobsContext must be used within a FindJobsContext.Provider'
    );
  }
  return context;
};
