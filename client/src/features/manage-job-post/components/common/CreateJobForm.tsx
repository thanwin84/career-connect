'use client';

import { FormInput, FormSelect, RichTextEditor } from '@/components/forms';
import { SelectSingleOptionBox, Button, LoadingButton } from '@/components/ui';
import { jobFormType, jobFormSchema } from '@/lib/schemas';
import { CountryList } from '@/lib/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider } from 'react-hook-form';
import SalaryRange from './SalaryRange';
import { constants } from '@/config/appConfig';

type Props = {
  countries: CountryList;
  job?: jobFormType;
  title: string;
  buttonText: string;
  onSave: (formData: jobFormType) => void;
  isLoading: boolean;
};

const jobTypeOptions = Object.values(constants.JOB_TYPE).map((item) => ({
  value: item,
  label: item.toUpperCase(),
}));

export default function CreateJobForm({
  job,
  title,
  buttonText,
  onSave,
  isLoading,
}: Props) {
  const methods = useForm<jobFormType>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: {
      position: job?.position || '',
      description: job?.description || '',
      jobLocation: {
        country: job?.jobLocation.country,
        city: job?.jobLocation.city,
      },
      experianceLevel: job?.experianceLevel,
      openRoles: job?.openRoles,
      salary: job?.salary,
      applicationDeadline: job?.applicationDeadline
        ? new Date(job.applicationDeadline).toISOString().split('T')[0]
        : '',
      jobType: job?.jobType,
    },
  });

  return (
    <FormProvider {...methods}>
      <form
        method='post'
        onSubmit={methods.handleSubmit(onSave)}
        className='max-w-3xl mx-auto w-full'
      >
        <div className='p-6 sm:p-8 bg-surface border border-border rounded-2xl shadow-sm'>
          <div className='pb-5 mb-6 border-b border-border'>
            <h2 className='font-display text-2xl font-bold tracking-tight text-ink'>
              {title}
            </h2>
            <p className='text-sm text-muted mt-1'>
              Fill in the role details below to publish your opening to
              candidates.
            </p>
          </div>

          <div className='space-y-5'>
            <div>
              <FormInput label='Position' name='position' />
            </div>

            <div>
              <RichTextEditor name='description' label='Job Description' />
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <FormInput label='Country' name='jobLocation.country' />
              <FormInput label='City' name='jobLocation.city' />
            </div>

            <div>
              <FormSelect
                name='jobType'
                label='Job Type'
                options={jobTypeOptions}
                placeholder='Please select an option'
              />
            </div>

            <SelectSingleOptionBox
              options={Object.values(constants.experianceLevel)}
              name='experianceLevel'
              title='Select Experience Level'
            />

            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <FormInput
                label='Application Deadline'
                type='date'
                name='applicationDeadline'
              />
              <FormInput
                label='Open Roles'
                type='number'
                name='openRoles'
              />
            </div>

            <SalaryRange />

            <div className='pt-2 flex justify-end'>
              {isLoading ? (
                <LoadingButton buttonText='Saving changes...' />
              ) : (
                <Button
                  type='submit'
                  classname='w-full py-2.5 rounded-xl font-semibold'
                >
                  {buttonText}
                </Button>
              )}
            </div>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
