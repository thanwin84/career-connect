'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiSliders, FiX } from 'react-icons/fi';
import {
  FilterJobsContainer,
  SearchBar,
  FindJobsContainer,
} from '../components';
import { SlideOpen } from '@/components/ui';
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
  isFetching: boolean;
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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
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

  const {
    data: fetchedData,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['public-jobs', search],
    queryFn: () => getJobsRequest(search),
    initialData: isInitialQuery ? initialData : undefined,
  });

  const data = fetchedData ?? initialData ?? emptyJobsList;

  const activeFilterCount =
    formState.jobType.length +
    formState.experianceLevel.length +
    (formState.sort && formState.sort !== 'newest' ? 1 : 0);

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
    <section className="w-full min-h-[calc(100vh-4rem)] bg-canvas text-ink">
      <findJobsContext.Provider
        value={{
          toggleOpenDetails,
          paramsObject,
          data,
          isFetching: isLoading || isFetching,
          formState,
          resetFormState,
          updateFormState,
          currentJobDetails,
          handleCurrentJobDetails,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {/* Header */}
          <div className="mb-5">
            <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
              Find Your Next Role
            </h1>
            <p className="text-sm text-muted mt-1">
              Discover verified opportunities using AI semantic search or
              classic keyword filters.
            </p>
          </div>

          {/* Search Bar */}
          <SearchBar
            className="mb-6"
            defaultSearch={formState.search}
            defaultLocation={formState.location}
          />

          {/* Mobile Filter Toggle */}
          <div className="flex lg:hidden items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-surface text-sm font-medium text-ink hover:bg-surface-subtle transition-colors"
            >
              {mobileFiltersOpen ? (
                <FiX className="w-4 h-4" />
              ) : (
                <FiSliders className="w-4 h-4" />
              )}
              Filters
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside
              className={`lg:col-span-3 lg:sticky lg:top-20 ${
                mobileFiltersOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <FilterJobsContainer />
            </aside>

            <div className="lg:col-span-9 min-w-0">
              {isLoading && !fetchedData && !initialData ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-border bg-surface p-5 animate-pulse space-y-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-surface-subtle" />
                        <div className="space-y-2 flex-1">
                          <div className="h-4 bg-surface-subtle rounded w-1/2" />
                          <div className="h-3 bg-surface-subtle rounded w-1/4" />
                        </div>
                      </div>
                      <div className="h-3 bg-surface-subtle rounded w-5/6" />
                      <div className="flex gap-2 pt-1">
                        <div className="h-6 bg-surface-subtle rounded-full w-20" />
                        <div className="h-6 bg-surface-subtle rounded-full w-24" />
                        <div className="h-6 bg-surface-subtle rounded-full w-28" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <FindJobsContainer />
              )}
            </div>
          </div>
        </div>

        <SlideOpen
          isOpen={openDetails}
          className="overflow-y-auto bg-surface"
          closeFn={toggleOpenDetails}
        >
          {openDetails && currentJobDetails && <JobDetails />}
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
