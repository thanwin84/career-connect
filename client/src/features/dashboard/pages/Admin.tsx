'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { FaSuitcaseRolling, FaCalendarCheck } from 'react-icons/fa';
import { LoadingPage, StatItem } from '@/components/ui';
import { getApplicationStatsRequest } from '@/lib/api';
import { useNavigate } from '@/lib/navigation';
import UsersContainer from '../components/admin/UsersContainer';

export default function Admin() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-application-stats'],
    queryFn: getApplicationStatsRequest,
    retry: false,
  });

  useEffect(() => {
    if (isError) {
      toast.error('You are not allowed to access this route', {
        autoClose: 3000,
      });
      navigate('/dashboard', { replace: true });
    }
  }, [isError, navigate]);

  if (isLoading || !data?.data) {
    return <LoadingPage />;
  }

  const { jobs, users } = data.data;

  return (
    <section className=''>
      <ul className='p-6 flex flex-col md:flex-row gap-4'>
        <StatItem
          count={users}
          title='Current User'
          icon={<FaSuitcaseRolling />}
          color='orange'
        />
        <StatItem
          count={jobs}
          title='Total Jobs'
          icon={<FaCalendarCheck />}
          color='blue'
        />
      </ul>
      <UsersContainer />
    </section>
  );
}
