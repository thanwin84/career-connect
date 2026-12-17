'use client';

import { Logo } from '@/components/ui';
import { useSheetContext } from '@/components/ui/sheet/Sheet';
import { useLogout } from '@/hooks/api/auth/useLogout';
import { useUserStore } from '@/lib/store/userStore';
import { Link, NavLink } from '@/lib/navigation';
import {
  FiBriefcase,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiCompass,
  FiGrid,
  FiLogOut,
  FiPlusSquare,
  FiUsers,
} from 'react-icons/fi';

type Props = {
  className?: string;
};

const hiringItems = [
  { label: 'Create Job', path: '/post-jobs', icon: FiPlusSquare, end: true },
  { label: 'Posted Jobs', path: '/post-jobs/jobs', icon: FiBriefcase, end: false },
  { label: 'Candidates', path: '/post-jobs/candidates', icon: FiUsers, end: false },
  { label: 'Interviews', path: '/post-jobs/interviews', icon: FiCalendar, end: false },
];

const navigationItems = [
  { label: 'Main Dashboard', path: '/dashboard', icon: FiGrid },
  { label: 'Browse Jobs', path: '/jobs', icon: FiCompass },
];

export default function BigSidebar({ className }: Props) {
  const { isCollapsed, toggleCollapse } = useSheetContext();
  const { user } = useUserStore();
  const { logout } = useLogout();

  const initials =
    `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() ||
    'U';
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Account';

  const baseClass =
    'group w-full flex items-center rounded-lg text-sm font-medium transition-all duration-150';
  const paddingClass = isCollapsed
    ? 'justify-center px-2 py-2.5'
    : 'gap-3 px-3 py-2';
  const inactiveClass = 'text-muted hover:text-ink hover:bg-surface-subtle';
  const activeClass =
    'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-semibold shadow-sm';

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
        <nav className='w-full space-y-6' aria-label='Hiring studio navigation'>
          <div>
            {!isCollapsed && (
              <p className='px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle'>
                Hiring
              </p>
            )}
            <div className='space-y-1'>
              {hiringItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    title={isCollapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `${baseClass} ${paddingClass} ${
                        isActive ? activeClass : inactiveClass
                      }`
                    }
                  >
                    <Icon className='w-4 h-4 shrink-0' />
                    {!isCollapsed && (
                      <span className='truncate'>{item.label}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>

          <div>
            {!isCollapsed ? (
              <p className='px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle'>
                Switch View
              </p>
            ) : (
              <div className='mx-2 my-3 border-t border-border' />
            )}
            <div className='space-y-1'>
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={isCollapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `${baseClass} ${paddingClass} ${
                        isActive ? activeClass : inactiveClass
                      }`
                    }
                  >
                    <Icon className='w-4 h-4 shrink-0' />
                    {!isCollapsed && (
                      <span className='truncate'>{item.label}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Bottom user card + logout */}
      <div className='p-3 border-t border-border shrink-0'>
        <div
          className={`flex items-center rounded-lg p-1.5 ${
            isCollapsed
              ? 'justify-center flex-col gap-2'
              : 'justify-between gap-2'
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
