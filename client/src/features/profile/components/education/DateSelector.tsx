'use client';

import { Select } from '@/components/ui';
import { months } from '@/lib/constants/constant';
import { generateYears } from '@/utils';
import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';

type Props = {
  title: string;
  monthName: string;
  yearName: string;
};

export default function DateSelector({ title, monthName, yearName }: Props) {
  const { register, formState } = useFormContext();
  const { errors } = formState;
  const years = useMemo(() => generateYears(1980), []);

  return (
    <div>
      <p className='mb-1.5 text-[13px] font-medium text-ink/85'>{title}</p>
      <div className='grid grid-cols-2 gap-3'>
        <Select
          {...register(monthName)}
          errorMessage={errors?.[monthName]?.message as string}
          options={['Select Month', ...months]}
          className='w-full'
        />
        <Select
          options={['Select Year', ...years]}
          className='w-full'
          {...register(yearName)}
          errorMessage={errors?.[yearName]?.message as string}
        />
      </div>
    </div>
  );
}
