import { Logo } from '@/components/ui';
import { Link } from 'react-router-dom';
import NavbarActions from './NavbarActions';
import { TriggerButton } from '@/components/ui/sheet';
import { FaAlignLeft } from 'react-icons/fa';

export default function Navbar({ className }: { className?: string }) {
  return (
    <nav
      className={`w-full flex justify-between items-center px-6 py-3.5 bg-surface border-b border-border transition-colors duration-200 ${className ?? ''}`}
    >
      <TriggerButton className='text-muted hover:text-ink transition-colors'>
        <FaAlignLeft size={18} />
      </TriggerButton>
      <div>
        <Logo className='lg:hidden w-36' />
        <h1 className='hidden lg:block text-lg text-ink font-semibold tracking-tight'>
          Dashboard
        </h1>
      </div>
      <div className='flex items-center gap-3'>
        <NavbarActions />
        <div className='border-l border-border h-6 my-auto' />
        <Link
          className='px-4 py-2 text-sm font-semibold bg-primary hover:bg-primary-hover text-white rounded-lg shadow-sm transition-colors'
          to={'/post-jobs'}
        >
          Post Job
        </Link>
      </div>
    </nav>
  );
}
