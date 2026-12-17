import { JobStatus } from '@/lib/types';
import { formatDate } from '@/utils';
import JobStatusIcon from './JobStatusIcon';

type Props = {
  className?: string;
  statusLabel: JobStatus;
  date: string;
};
const types: Record<JobStatus, string> = {
  applied: 'Applied ',
  hired: 'Hired ',
  interview: 'Interveiw ',
  declined: 'Declined ',
  shortListed: 'Shorted listed ',
  all: '',
};

export default function JobStatusBadge({
  className,
  statusLabel,
  date,
}: Props) {
  return (
    <p className={`flex items-center gap-2 text-xs font-medium ${className ?? ''}`}>
      <JobStatusIcon status={statusLabel} />
      <span className='text-ink'>
        {types[statusLabel]}{' '}
      </span>
      <span className='text-muted'>
        {formatDate(date)}
      </span>
    </p>
  );
}
