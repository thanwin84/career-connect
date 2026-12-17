import { ReactNode } from 'react';

type Props = {
  className?: string;
  label: string;
  text?: string;
  icon?: ReactNode;
  fallback?: string;
  capitalize?: boolean;
};

export default function BasicInfo({
  className = '',
  label,
  text,
  icon,
  fallback = 'Not provided',
  capitalize = false,
}: Props) {
  const hasValue = Boolean(text && text.trim());

  return (
    <div
      className={`p-3.5 rounded-xl bg-canvas/60 border border-border flex items-start gap-3 ${className}`}
    >
      {icon && (
        <span className='mt-0.5 text-subtle shrink-0' aria-hidden='true'>
          {icon}
        </span>
      )}
      <div className='min-w-0 flex-1'>
        <span className='block text-[11px] font-semibold uppercase tracking-wider text-muted'>
          {label}
        </span>
        <span
          className={`block mt-1 text-sm break-words ${
            hasValue
              ? `font-medium text-ink ${capitalize ? 'capitalize' : ''}`
              : 'text-muted italic'
          }`}
        >
          {hasValue ? text : fallback}
        </span>
      </div>
    </div>
  );
}
