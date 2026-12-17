'use client';

import { MultipleSelect, SingleOptionSelector } from '@/components/ui';
import { useLocation, useNavigate } from '@/lib/navigation';
import { FormState, useFindJobsContext } from '../pages/FindJobs';
import { constants } from '@/config/appConfig';

type Props = {
  className?: string;
};
type FilterKey = keyof Pick<FormState, 'jobType' | 'experianceLevel'>;

export default function FilterJobsContainer({ className }: Props) {
  const { search } = useLocation();
  const { formState, resetFormState, updateFormState } = useFindJobsContext();
  const navigate = useNavigate();

  function pushParams(params: URLSearchParams) {
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  }

  function handleSelect(option: string, key: FilterKey) {
    const newOptions = (formState[key] as string[]).includes(option)
      ? formState[key].filter((item) => item !== option)
      : [...formState[key], option];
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
    params.set(key, option);
    pushParams(params);
  }

  function handleClearFilter() {
    resetFormState();
    navigate('/jobs');
  }

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      aria-label='Filter buttons'
      className={`bg-white dark:bg-stone-900 shadow-md rounded-lg px-4 ${className ?? ''}`}
    >
      <div className='flex justify-between px-3 py-3 border-b border-gray-300 dark:border-gray-500'>
        <span className='font-medium text-gray-700 dark:text-slate-300'>
          Filter
        </span>
        <button
          type='button'
          className='text-ink font-semibold hover:underline underline-offset-4'
          onClick={handleClearFilter}
          aria-label='click to reset filter'
        >
          Clear All
        </button>
      </div>
      <MultipleSelect
        options={Object.values(constants.JOB_TYPE)}
        title='Job Type'
        onSelect={(option) => handleSelect(option, 'jobType')}
        selectedOptions={formState.jobType || []}
      />
      <MultipleSelect
        options={Object.values(constants.experianceLevel)}
        title='Experiance'
        onSelect={(option) => handleSelect(option, 'experianceLevel')}
        selectedOptions={formState.experianceLevel || []}
      />
      <SingleOptionSelector
        title='Sort By'
        options={Object.values(constants.JOB_SORT_BY)}
        selectedOption={formState.sort as string}
        onSelect={(option) => handleSingleSelect(option, 'sort')}
        className='border-none'
      />
    </form>
  );
}
