import { StatItem } from '@/components/ui';
import { jobStatusIcons } from '@/lib/constants/jobstatusIcons';
import { JobApplicationStats } from '@/lib/types';

export default function StatsContainer({
  defaultStats,
}: Omit<JobApplicationStats, 'monthlyApplications'>) {
  const { applied, interview, shortListed, declined, hired } = defaultStats;

  return (
    <ul
      className='p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-4 sm:gap-5 w-full'
      aria-label='Job application statistics'
    >
      <li className='min-w-0'>
        <StatItem
          title='Applied Applications'
          count={applied}
          color='blue'
          icon={jobStatusIcons.applied}
        />
      </li>
      <li className='min-w-0'>
        <StatItem
          title='Shortlisted Applications'
          count={shortListed}
          color='orange'
          icon={jobStatusIcons.shortListed}
        />
      </li>
      <li className='min-w-0'>
        <StatItem
          title='Upcoming Interviews'
          count={interview}
          color='orange'
          icon={jobStatusIcons.interview}
        />
      </li>
      <li className='min-w-0'>
        <StatItem
          title='Hired'
          count={hired}
          color='green'
          icon={jobStatusIcons.hired}
        />
      </li>
      <li className='min-w-0'>
        <StatItem
          title='Declined Applications'
          count={declined}
          color='red'
          icon={jobStatusIcons.declined}
        />
      </li>
    </ul>
  );
}
