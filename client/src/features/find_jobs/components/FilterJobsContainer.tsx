'use client';

import { FiCheck, FiRotateCcw, FiSliders } from 'react-icons/fi';
import { useLocation, useNavigate } from '@/lib/navigation';
import { FormState, useFindJobsContext } from '../pages/FindJobs';
import { constants } from '@/config/appConfig';

type Props = {
  className?: string;
};

type FilterKey = keyof Pick<FormState, 'jobType' | 'experianceLevel'>;

const formatOptionLabel = (val: string) =>
  val
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

const SORT_LABELS: Record<string, string> = {
  newest: 'Newest First',
  oldest: 'Oldest First',
  'a-z': 'Title (A – Z)',
  'z-a': 'Title (Z – A)',
};

export default function FilterJobsContainer({ className }: Props) {
  const { search } = useLocation();
  const { formState, resetFormState, updateFormState } = useFindJobsContext();
  const navigate = useNavigate();

  function pushParams(params: URLSearchParams) {
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  }

  function handleSelect(option: string, key: FilterKey) {
    const current = formState[key] as string[];
    const newOptions = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    updateFormState({ [key]: newOptions });
    const params = new URLSearchParams(search);
    params.delete(`${key}[]`);
    params.delete('page');
    newOptions.forEach((opt) => {
      params.append(`${key}[]`, opt);
    });
    pushParams(params);
  }

  function handleSingleSelect(option: string, key: string) {
    updateFormState({ [key]: option });
    const params = new URLSearchParams(search);
    params.delete(key);
    params.delete('page');
    params.set(key, option);
    pushParams(params);
  }

  function handleClearFilter() {
    resetFormState();
    navigate('/jobs');
  }

  const jobTypeOptions = Object.values(constants.JOB_TYPE);
  const experienceOptions = Object.values(constants.experianceLevel);
  const sortOptions = Object.values(constants.JOB_SORT_BY);

  const hasActiveFilters =
    formState.jobType.length > 0 ||
    formState.experianceLevel.length > 0 ||
    Boolean(formState.search) ||
    Boolean(formState.location) ||
    formState.sort !== 'newest';

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      aria-label="Job filters"
      className={`rounded-2xl border border-border bg-surface shadow-sm overflow-hidden ${className ?? ''}`}
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FiSliders className="w-4 h-4 text-ink" />
          <h2 className="text-sm font-semibold text-ink">Filters</h2>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilter}
            aria-label="Reset all filters"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink transition-colors"
          >
            <FiRotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      {/* Job Type */}
      <div className="p-5 border-b border-border">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
          Job Type
        </h3>
        <div className="space-y-1.5">
          {jobTypeOptions.map((option) => {
            const selected = (formState.jobType || []).includes(option);
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSelect(option, 'jobType')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${
                  selected
                    ? 'bg-surface-subtle text-ink font-medium'
                    : 'text-muted hover:text-ink hover:bg-surface-subtle/50'
                }`}
              >
                <span>{formatOptionLabel(option)}</span>
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                    selected
                      ? 'bg-zinc-900 border-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-900'
                      : 'border-border bg-surface'
                  }`}
                >
                  {selected && <FiCheck className="w-3 h-3" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Experience Level */}
      <div className="p-5 border-b border-border">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
          Experience Level
        </h3>
        <div className="flex flex-wrap gap-2">
          {experienceOptions.map((option) => {
            const selected = (formState.experianceLevel || []).includes(option);
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSelect(option, 'experianceLevel')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  selected
                    ? 'bg-zinc-900 text-zinc-50 border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                    : 'bg-surface text-muted border-border hover:text-ink hover:bg-surface-subtle'
                }`}
              >
                {formatOptionLabel(option)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sort By */}
      <div className="p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
          Sort By
        </h3>
        <div className="space-y-1.5">
          {sortOptions.map((option) => {
            const selected = formState.sort === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSingleSelect(option, 'sort')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${
                  selected
                    ? 'bg-surface-subtle text-ink font-medium'
                    : 'text-muted hover:text-ink hover:bg-surface-subtle/50'
                }`}
              >
                <span>{SORT_LABELS[option] ?? formatOptionLabel(option)}</span>
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    selected
                      ? 'border-zinc-900 dark:border-zinc-100'
                      : 'border-border'
                  }`}
                >
                  {selected && (
                    <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-100" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </form>
  );
}
