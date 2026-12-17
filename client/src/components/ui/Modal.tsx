'use client';

import { ReactNode, useEffect } from 'react';

type Props = {
  className?: string;
  children: ReactNode;
  isOpen: boolean;
  titleId?: string;
};

export default function Modal({
  className = '',
  children,
  isOpen,
  titleId = 'id',
}: Props) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-labelledby={titleId}
      className={`fixed inset-0 z-50 overflow-y-auto bg-black/55 backdrop-blur-[2px] p-4 sm:p-6 flex items-center justify-center transition-opacity duration-200 ease-out ${className}`}
    >
      <div className='w-full my-auto transition-transform duration-200 ease-out'>
        {children}
      </div>
    </div>
  );
}
