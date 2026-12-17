import { ReactNode } from 'react';

type Props = {
  className?: string;
  icon: ReactNode;
  content: string;
  subtitle?: string;
  count?: number;
};

export default function Heading({
  className = '',
  icon,
  content,
  subtitle,
  count,
}: Props) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        aria-hidden='true'
        className='w-9 h-9 rounded-xl bg-surface-subtle border border-border text-ink flex items-center justify-center shrink-0 text-base'
      >
        {icon}
      </div>
      <div className='min-w-0'>
        <div className='flex items-center gap-2'>
          <h2 className='text-base sm:text-lg font-semibold tracking-tight text-ink'>
            {content}
          </h2>
          {typeof count === 'number' && (
            <span className='inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-surface-subtle text-muted border border-border tabular-nums'>
              {count}
            </span>
          )}
        </div>
        {subtitle && (
          <p className='text-xs text-muted mt-0.5'>{subtitle}</p>
        )}
      </div>
    </div>
  );
}
