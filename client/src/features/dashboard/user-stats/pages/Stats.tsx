'use client';

import { useQuery } from '@tanstack/react-query';
import { LoadingPage } from '@/components/ui';
import { getJobApplicationStatsRequest } from '@/lib/api';
import { StatsContainer, ChartsContainers } from '../components';

export default function Stats() {
  const { data, isLoading } = useQuery({
    queryKey: ['job-application-stats'],
    queryFn: getJobApplicationStatsRequest,
  });

  if (isLoading || !data?.data) {
    return <LoadingPage />;
  }

  const { defaultStats, monthlyApplications } = data.data;
  return (
    <div>
      <StatsContainer defaultStats={defaultStats} />
      {monthlyApplications?.length > 1 && (
        <ChartsContainers data={monthlyApplications} />
      )}
    </div>
  );
}
