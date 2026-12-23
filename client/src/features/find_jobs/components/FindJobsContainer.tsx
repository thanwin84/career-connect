'use client';

import { FiBriefcase, FiX, FiZap } from 'react-icons/fi';
import { Pagination } from '@/components/ui';
import { useLocation, useNavigate } from '@/lib/navigation';
import { useFindJobsContext } from '../pages/FindJobs';
import JobCard from './JobCard';

type Props = {
  className?: string;
};

export default function FindJobsContainer({ className }: Props) {
  const { data, isFetching, formState, resetFormState } = useFindJobsContext();
  const {
    jobs,
    pagination: { totalItems, totalPages, currentPage },
    searchMode,
  } = data.data;

  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  function handlePageChange(pageNumber: number) {
    const query = new URLSearchParams(search);
    query.set('page', pageNumber.toString());
    navigate(`${pathname}?${query}`);
  }

  function removeFilterParam(key: string, value?: string) {
    const params = new URLSearchParams(search);
    params.delete('page');
    if (value !== undefined) {
      const remaining = params.getAll(key).filter((v) => v !== value);
      params.delete(key);
      remaining.forEach((v) => params.append(key, v));
    } else {
      params.delete(key);
      if (key === 'search') params.delete('mode');
    }
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  }

  const activeChips: Array<{ label: string; onRemove: () => void }> = [];
  if (formState.search) {
    activeChips.push({
      label: `Search: "${formState.search}"`,
      onRemove: () => removeFilterParam('search'),
    });
  }
  if (formState.location) {
    activeChips.push({
      label: `Location: ${formState.location}`,
      onRemove: () => removeFilterParam('location'),
    });
  }
  formState.jobType.forEach((t) => {
    activeChips.push({
      label: t.replace(/[-_]/g, ' '),
      onRemove: () => removeFilterParam('jobType[]', t),
    });
  });
  formState.experianceLevel.forEach((lvl) => {
    activeChips.push({
      label: `Level: ${lvl}`,
      onRemove: () => removeFilterParam('experianceLevel[]', lvl),
    });
  });

  return (
    <section
      className={`w-full ${className ?? ''}`}
      role="region"
      aria-label="Job listings"
    >
      {/* Results Meta Header */}
      <header
        aria-live="polite"
        className="mb-4 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-ink">
            {totalItems} {totalItems === 1 ? 'job' : 'jobs'} found
          </p>
          {(searchMode === 'semantic' || searchMode === 'resume-match') && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              <FiZap className="w-3 h-3" />
              {searchMode === 'resume-match'
                ? 'Recommended for Your Resume'
                : 'Ranked by AI Semantic Match'}
            </span>
          )}
          {isFetching && (
            <span className="text-xs text-muted animate-pulse">
              Updating...
            </span>
          )}
        </div>
      </header>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <span
              key={chip.label}
              className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full text-xs font-medium bg-surface border border-border text-ink capitalize"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remove ${chip.label}`}
                className="p-0.5 rounded-full text-muted hover:text-ink hover:bg-surface-subtle transition-colors"
              >
                <FiX className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Empty State */}
      {totalItems === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-surface-subtle border border-border flex items-center justify-center mx-auto mb-3 text-ink">
            <FiBriefcase className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-ink">
            No matching jobs found
          </h3>
          <p className="text-sm text-muted mt-1 max-w-md mx-auto">
            Try broadening your search terms, switching between AI Smart Search
            and Keyword mode, or clearing some filters.
          </p>
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={() => {
                resetFormState();
                navigate('/jobs');
              }}
              className="mt-4 inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div
          role="list"
          aria-label="Job listings"
          className={`space-y-3 transition-opacity ${
            isFetching ? 'opacity-70' : 'opacity-100'
          }`}
        >
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            handlePageChange={handlePageChange}
            position="center"
          />
        </div>
      )}
    </section>
  );
}
