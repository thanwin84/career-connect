'use client';

import { Logo } from '@/components/ui';
import { TriggerButton } from '@/components/ui/sheet';
import NavbarActions from '@/features/dashboard/components/navigation/navbar/NavbarActions';
import { FaAlignLeft } from 'react-icons/fa';
import { Link } from '@/lib/navigation';

type Props = {
  className?: string;
};

export default function MainNavbar({ className }: Props) {
  return (
    <nav
      className={`sticky top-0 z-20 w-full h-16 flex justify-between items-center px-4 sm:px-6 bg-surface/90 backdrop-blur-md border-b border-border transition-colors duration-200 ${className ?? ''}`}
    >
      <TriggerButton className='p-2 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle transition-colors'>
        <FaAlignLeft size={16} />
      </TriggerButton>

      <div>
        <Logo className='lg:hidden w-36' size='sm' />
        <h1 className='hidden lg:block text-lg text-ink font-semibold tracking-tight'>
          Hiring Studio
        </h1>
      </div>

      <div className='flex items-center gap-3'>
        <NavbarActions />
        <div className='border-l border-border h-6 my-auto' />
        <Link
          className='px-4 py-2 text-sm font-semibold bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 rounded-lg shadow-sm active:scale-[0.98] transition-all duration-150 whitespace-nowrap'
          to='/dashboard'
        >
          Dashboard
        </Link>
      </div>
    </nav>
  );
}
