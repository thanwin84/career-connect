import { FiCalendar } from 'react-icons/fi';

type Props = {
  className?: string;
};

export default function Interviews({ className }: Props) {
  return (
    <section
      className={`p-10 rounded-2xl bg-surface border border-border text-center flex flex-col items-center gap-3 ${className ?? ''}`}
    >
      <span className='w-12 h-12 rounded-xl bg-surface-subtle text-muted flex items-center justify-center'>
        <FiCalendar className='w-5 h-5' />
      </span>
      <h2 className='font-display text-xl font-bold text-ink'>
        No interviews scheduled
      </h2>
      <p className='text-sm text-muted max-w-sm'>
        Upcoming candidate interviews will appear here once scheduled from the
        Candidates queue.
      </p>
    </section>
  );
}
