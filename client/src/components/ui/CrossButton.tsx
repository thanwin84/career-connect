'use client';

import { RxCross2 } from 'react-icons/rx';

type Props = {
  className?: string;
  action: () => void;
};

export default function CrossButton({ className = '', action }: Props) {
  return (
    <button
      type='button'
      onClick={action}
      aria-label='Close modal'
      className={`w-8 h-8 rounded-lg inline-flex items-center justify-center text-muted hover:text-ink hover:bg-surface-subtle transition-colors duration-150 ${className}`}
    >
      <RxCross2 size={18} />
    </button>
  );
}
