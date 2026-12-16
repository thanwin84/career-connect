import { useState } from 'react';
import { Input, Button } from '@/components/ui';
import { useAllJobsContext } from '../../pages/PostedJobs';
import { Form, useSubmit } from 'react-router-dom';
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

export default function SearchJobsContainer() {
  const submit = useSubmit();
  const { searchValues } = useAllJobsContext();
  const { search, jobType, sort } = searchValues;
  const [formObject, setFormObject] = useState<UserJobSearchParams>({
    search: search,
    jobType: jobType || 'all',
    sort: sort || 'newest',
  });
  const debounce = useDebounce(500);

  const jobTypesOptions: SelectOption[] = Object.values(constants.JOB_TYPE).map(
    (value) => ({
      value: value,
      label: value.toUpperCase(),
    })
  );

  const sortingOptions: SelectOption[] = Object.values(
    constants.JOB_SORT_BY
  ).map((value) => ({
    value: value,
    label: value.toUpperCase(),
  }));

  function handleChange(value: string, key: string) {
    const newFormObject = { ...formObject, [key]: value };
    setFormObject(newFormObject);
    submit(newFormObject);
  }

  function handleClick() {
    const defaults = {
      search: '',
      jobType: 'all',
      sort: 'newest',
    };
    setFormObject(defaults);
    submit(defaults);
  }

  return (
    <Form className='mb-6'>
      <div className='p-5 sm:p-6 bg-surface border border-border rounded-2xl shadow-sm'>
        <h2 className='text-base font-semibold text-ink mb-4'>Filter Jobs</h2>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end'>
          <Input
            label='Search'
            type='search'
            name='search'
            onChange={(e) => {
              setFormObject((prev) => ({ ...prev, search: e.target.value }));
              debounce(() => submit(e.target.form));
            }}
            value={formObject.search}
          />
          <div>
            <label className='block text-sm font-medium text-muted mb-1.5'>
              Job Type
            </label>
            <Select<SelectOption>
              value={jobTypesOptions.find(
                (option) => option.value === formObject.jobType
              )}
              placeholder='Select Job Type'
              options={jobTypesOptions}
              onChange={(option: SelectOption | null) =>
                handleChange(option?.value || '', 'jobType')
              }
              styles={styles}
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-muted mb-1.5'>
              Sort By
            </label>
            <Select<SelectOption>
              value={sortingOptions.find(
                (option) => option.value === formObject.sort
              )}
              placeholder='Sort By'
              options={sortingOptions}
              onChange={(option: SelectOption | null) =>
                handleChange(option?.value || '', 'sort')
              }
              styles={styles}
            />
          </div>

          <div className='flex flex-col justify-end'>
            <Button
              type='button'
              category='outlined'
              classname='w-full py-2.5 rounded-lg text-sm font-semibold'
              onClick={handleClick}
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </div>
    </Form>
  );
}
