'use client';

import { FormHeader, FormInput } from '@/components/forms';
import { Checkbox, Button, LoadingButton } from '@/components/ui';
import { Education } from '@/lib/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider } from 'react-hook-form';
import DateSelector from './DateSelector';
import { educationSchema } from '@/lib/schemas';

type Props = {
  title: string;
  onSave: (formData: Education) => void;
  record: Education;
  isPending: boolean;
  closeModal: () => void;
  submitButtonText: string;
  id?: string;
  className?: string;
};

export default function EducationForm({
  title,
  onSave,
  record,
  isPending,
  closeModal,
  submitButtonText,
  id = 'id',
  className = '',
}: Props) {
  const methods = useForm<Education>({
    defaultValues: record,
    resolver: zodResolver(educationSchema),
  });
  const { handleSubmit, register, watch } = methods;

  const isChecked = watch('currentlyStudying');

  return (
    <section
      className={`rounded-2xl border border-border bg-surface shadow-xl p-6 sm:p-7 ${className}`}
    >
      <FormHeader
        title={title}
        subtitle='Add your institution, field of study, and attendance dates.'
        id={id}
        closeModal={closeModal}
      />
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSave)}
          className='flex flex-col gap-4 pt-5'
          aria-labelledby={id}
        >
          <FormInput
            label='School / University'
            placeholder='e.g. Massachusetts Institute of Technology'
            name='school'
          />
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <FormInput label='Degree' placeholder='e.g. B.Sc' name='degree' />
            <FormInput
              label='Department'
              placeholder='e.g. Computer Science'
              name='department'
            />
          </div>

          <DateSelector
            title='Start Date'
            monthName='startMonth'
            yearName='startYear'
          />

          <Checkbox
            label='I am currently studying here'
            {...register('currentlyStudying')}
          />

          {!isChecked && (
            <DateSelector
              title='End Date'
              monthName='endMonth'
              yearName='endYear'
            />
          )}

          <div className='flex items-center justify-end gap-2.5 pt-3 mt-1 border-t border-border'>
            <Button
              type='button'
              category='outlined'
              onClick={closeModal}
              classname='!rounded-xl text-sm font-medium'
            >
              Cancel
            </Button>
            {isPending ? (
              <LoadingButton buttonText='Saving...' />
            ) : (
              <Button
                type='submit'
                category='primary'
                classname='!rounded-xl text-sm font-medium'
                aria-label={submitButtonText}
              >
                {submitButtonText}
              </Button>
            )}
          </div>
        </form>
      </FormProvider>
    </section>
  );
}
