'use client';

import { Logo } from '@/components/ui';
import { useSheetContext } from '@/components/ui/sheet/Sheet';
import { useLogout } from '@/hooks/api/auth/useLogout';
import { useUserStore } from '@/lib/store/userStore';
import { Link } from '@/lib/navigation';
import { FiChevronLeft, FiChevronRight, FiLogOut } from 'react-icons/fi';
import UserDashboardLinks from './UserDashboardLinks';

type Props = {
  className?: string;
};

export default function BigSidebar({ className }: Props) {
  const { isCollapsed, toggleCollapse } = useSheetContext();
  const { user } = useUserStore();
  const { logout } = useLogout();

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() || 'U';
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Account';

  return (
    <section
      className={`h-full w-full flex flex-col bg-surface text-ink select-none ${className ?? ''}`}
    >
      {/* Top brand + collapse button */}
      <div
        className={`h-16 border-b border-border flex items-center shrink-0 ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link
          to='/'
          className='flex items-center min-w-0 focus:outline-none'
          title='Back to Home'
        >
          <Logo size='sm' showWordmark={!isCollapsed} />
        </Link>

        {!isCollapsed && (
          <button
            type='button'
            onClick={toggleCollapse}
            aria-label='Collapse sidebar'
            title='Collapse sidebar'
            className='p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle transition-colors'
          >
            <FiChevronLeft className='w-4 h-4' />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {isCollapsed && (
        <div className='flex justify-center pt-3'>
          <button
            type='button'
            onClick={toggleCollapse}
            aria-label='Expand sidebar'
            title='Expand sidebar'
            className='p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle transition-colors'
          >
            <FiChevronRight className='w-4 h-4' />
          </button>
        </div>
      )}

      {/* Navigation links */}
      <div className='flex-1 overflow-y-auto px-3 py-4'>
        <UserDashboardLinks collapsed={isCollapsed} />
      </div>

      {/* Bottom user card + logout */}
      <div className='p-3 border-t border-border shrink-0'>
        <div
          className={`flex items-center rounded-lg p-1.5 ${
            isCollapsed ? 'justify-center flex-col gap-2' : 'justify-between gap-2'
          }`}
        >
          <Link
            to={user?._id ? `/users/${user._id}` : '/dashboard/setting'}
            title={isCollapsed ? fullName : 'View profile'}
            className={`flex items-center gap-2.5 min-w-0 rounded-md hover:opacity-85 transition-opacity ${
              isCollapsed ? 'justify-center' : 'flex-1'
            }`}
          >
            {user?.avatar?.url ? (
              <img
                src={user.avatar.url}
                alt={fullName}
                className='w-8 h-8 rounded-full object-cover border border-border shrink-0'
              />
            ) : (
              <span className='w-8 h-8 rounded-full bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 text-xs font-bold flex items-center justify-center shrink-0'>
                {initials}
              </span>
            )}

            {!isCollapsed && (
              <div className='min-w-0 leading-tight'>
                <p className='text-sm font-semibold text-ink truncate'>
                  {fullName}
                </p>
                {user?.email && (
                  <p className='text-xs text-muted truncate'>{user.email}</p>
                )}
              </div>
            )}
          </Link>

          <button
            type='button'
            onClick={() => logout({})}
            aria-label='Log out'
            title='Log out'
            className='p-2 rounded-lg text-muted hover:text-danger-ink hover:bg-danger-soft transition-colors shrink-0'
          >
            <FiLogOut className='w-4 h-4' />
          </button>
        </div>
      </div>
    </section>
  );
}
