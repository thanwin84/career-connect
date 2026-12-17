'use client';

import { useQuery } from '@tanstack/react-query';
import { LoadingPage } from '@/components/ui';
import { useParams } from '@/lib/navigation';
import { CreateJobForm } from '../components/common';
import { useUpdateJob } from '../hooks/useUpdateJob';
import { getCountryListRequest } from '@/lib/api';
import { getJobRequest } from '@/lib/api/job';

export default function EditJob() {
  const { jobId } = useParams<{ jobId: string }>();
  const { updateJob, isPending } = useUpdateJob();

  const { data: jobRes, isLoading: isJobLoading } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => getJobRequest(jobId as string),
    enabled: Boolean(jobId),
  });

  const { data: countries = [], isLoading: isCountriesLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: getCountryListRequest,
  });

  if (isJobLoading || isCountriesLoading || !jobRes?.data?.job) {
    return <LoadingPage />;
  }

  return (
    <main className='p-6'>
      <CreateJobForm
        countries={countries}
        job={jobRes.data.job}
        title='Edit Job'
        buttonText='Save Changes'
        onSave={updateJob}
        isLoading={isPending}
      />
    </main>
  );
}
