import { ReactNode } from 'react';

type Props = {
  icon: ReactNode;
  count: number;
  title: string;
  color: 'orange' | 'blue' | 'red' | 'green';
  className?: string;
  id?: string;
};

export default function StatItem({
  icon,
  count,
  title,
  color,
  className,
  id,
}: Props) {
  const colors = {
    orange: {
      border: 'border-border',
      badgeBg: 'bg-warning-soft',
      badgeText: 'text-warning-ink',
      dot: 'bg-warning',
      countText: 'text-ink',
    },
    blue: {
      border: 'border-border',
      badgeBg: 'bg-primary-soft',
      badgeText: 'text-primary-ink',
      dot: 'bg-primary',
      countText: 'text-ink',
    },
    red: {
      border: 'border-border',
      badgeBg: 'bg-danger-soft',
      badgeText: 'text-danger-ink',
      dot: 'bg-danger',
      countText: 'text-ink',
    },
    green: {
      border: 'border-border',
      badgeBg: 'bg-success-soft',
      badgeText: 'text-success-ink',
      dot: 'bg-success',
      countText: 'text-ink',
    },
  };

  const palette = colors[color] ?? colors.blue;

  return (
    <div
      className={`w-full p-5 bg-surface rounded-xl border ${palette.border} shadow-sm flex flex-col gap-3 transition-colors duration-200 ${className ?? ''}`}
    >
      <div className='flex items-center justify-between gap-3'>
        <span
          id={id}
          className='text-sm font-medium text-muted truncate'
        >
          {title}
        </span>
        <div
          className={`rounded-lg p-2.5 shrink-0 ${palette.badgeBg} ${palette.badgeText}`}
        >
          <span className='block text-lg'>{icon}</span>
        </div>
      </div>
      <div className='flex items-center justify-between'>
        <span className={`text-3xl font-bold tracking-tight ${palette.countText}`}>
          {count}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${palette.badgeBg} ${palette.badgeText}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${palette.dot}`} />
          Active
        </span>
      </div>
    </div>
  );
}
