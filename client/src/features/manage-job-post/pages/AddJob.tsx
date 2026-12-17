'use client';

import { useQuery } from '@tanstack/react-query';
import { LoadingPage } from '@/components/ui';
import { CreateJobForm } from '../components/common';
import { getCountryListRequest } from '@/lib/api';
import { useCreateJob } from '@/hooks/api';

export default function AddJob() {
  const { data: countries = [], isLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: getCountryListRequest,
  });
  const { createJob, isPending } = useCreateJob();

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <CreateJobForm
      countries={countries}
      title='Add Job'
      buttonText='Create Job'
      onSave={createJob}
      isLoading={isPending}
    />
  );
}
