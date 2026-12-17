'use client';

import { useEffect, useState } from 'react';
import { Input, Button } from '@/components/ui';
import { useAllJobsContext } from '../../context/allJobsContext';
import { useNavigate } from '@/lib/navigation';
import { useDebounce } from '@/hooks';
import { UserJobSearchParams } from '@/lib/types/job';
import { constants } from '@/config/appConfig';
import Select, { StylesConfig } from 'react-select';

type SelectOption = {
  value: string;
  label: string;
};

const styles: StylesConfig<SelectOption> = {
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  menu: (base) => ({
    ...base,
    zIndex: 9999,
    backgroundColor: 'rgb(var(--color-surface))',
    border: '1px solid rgb(var(--color-border))',
  }),
  control: (base) => ({
    ...base,
    cursor: 'pointer',
    backgroundColor: 'rgb(var(--color-surface))',
    borderColor: 'rgb(var(--color-border))',
    color: 'rgb(var(--color-ink))',
    boxShadow: 'none',
    minHeight: '42px',
    borderRadius: '0.5rem',
  }),
  singleValue: (base) => ({
    ...base,
    color: 'rgb(var(--color-ink))',
  }),
  input: (base) => ({
    ...base,
    color: 'rgb(var(--color-ink))',
  }),
  option: (base, state) => ({
    ...base,
    cursor: 'pointer',
    backgroundColor: state.isSelected
      ? 'rgb(var(--color-primary))'
      : state.isFocused
        ? 'rgb(var(--color-surface-subtle))'
        : 'rgb(var(--color-surface))',
    color: state.isSelected
      ? 'rgb(var(--color-canvas))'
      : 'rgb(var(--color-ink))',
  }),
};

const jobTypesOptions: SelectOption[] = [
  { value: 'all', label: 'ALL' },
  ...Object.values(constants.JOB_TYPE).map((value) => ({
    value,
    label: value.toUpperCase(),
  })),
];

const sortingOptions: SelectOption[] = Object.values(constants.JOB_SORT_BY).map(
  (value) => ({
    value,
    label: value.toUpperCase(),
  })
);

export default function SearchJobsContainer() {
  const navigate = useNavigate();
  const { searchValues } = useAllJobsContext();
  const { search = '', jobType = 'all', sort = 'newest' } = searchValues ?? {};

  const [formObject, setFormObject] = useState<UserJobSearchParams>({
    search,
    jobType,
    sort,
  });
  const debounce = useDebounce(500);

  useEffect(() => {
    setFormObject({
      search: searchValues?.search || '',
      jobType: searchValues?.jobType || 'all',
      sort: searchValues?.sort || 'newest',
    });
  }, [searchValues]);

  function pushFilterParams(next: UserJobSearchParams) {
    const params = new URLSearchParams();
    if (next.search?.trim()) params.set('search', next.search.trim());
    if (next.jobType && next.jobType !== 'all')
      params.set('jobType', next.jobType);
    if (next.sort && next.sort !== 'newest') params.set('sort', next.sort);
    const qs = params.toString();
    navigate(qs ? `/post-jobs/jobs?${qs}` : '/post-jobs/jobs');
  }

  function handleChange(value: string, key: keyof UserJobSearchParams) {
    const newFormObject = { ...formObject, [key]: value };
    setFormObject(newFormObject);
    pushFilterParams(newFormObject);
  }

  function handleReset() {
    const defaults: UserJobSearchParams = {
      search: '',
      jobType: 'all',
      sort: 'newest',
    };
    setFormObject(defaults);
    pushFilterParams(defaults);
  }

  return (
    <form onSubmit={(e) => e.preventDefault()} className='mb-6'>
      <div className='p-5 sm:p-6 bg-surface border border-border rounded-2xl shadow-sm'>
        <h2 className='text-base font-semibold text-ink mb-4'>Filter Jobs</h2>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end'>
          <Input
            label='Search'
            type='search'
            name='search'
            onChange={(e) => {
              const value = e.target.value;
              const next = { ...formObject, search: value };
              setFormObject(next);
              debounce(() => {
                pushFilterParams(next);
              });
            }}
            value={formObject.search ?? ''}
          />
          <div>
            <label className='block text-sm font-medium text-muted mb-1.5'>
              Job Type
            </label>
            <Select<SelectOption>
              value={
                jobTypesOptions.find(
                  (option) => option.value === formObject.jobType
                ) ?? jobTypesOptions[0]
              }
              placeholder='Select Job Type'
              options={jobTypesOptions}
              onChange={(option: SelectOption | null) =>
                handleChange(option?.value || 'all', 'jobType')
              }
              styles={styles}
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-muted mb-1.5'>
              Sort By
            </label>
            <Select<SelectOption>
              value={
                sortingOptions.find(
                  (option) => option.value === formObject.sort
                ) ?? sortingOptions[0]
              }
              placeholder='Sort By'
              options={sortingOptions}
              onChange={(option: SelectOption | null) =>
                handleChange(option?.value || 'newest', 'sort')
              }
              styles={styles}
            />
          </div>

          <div className='flex flex-col justify-end'>
            <Button
              type='button'
              category='outlined'
              classname='w-full py-2.5 rounded-lg text-sm font-semibold'
              onClick={handleReset}
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
