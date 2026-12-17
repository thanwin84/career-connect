'use client';

import { Logo } from '@/components/ui';
import { TriggerButton } from '@/components/ui/sheet';
import { useSheetContext } from '@/components/ui/sheet/Sheet';
import { useLogout } from '@/hooks/api/auth/useLogout';
import { useUserStore } from '@/lib/store/userStore';
import { Link, NavLink } from '@/lib/navigation';
import {
  FiBriefcase,
  FiCalendar,
  FiCompass,
  FiGrid,
  FiLogOut,
  FiPlusSquare,
  FiUsers,
  FiX,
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

export default function MobileSidebar({ className }: Props) {
  const { user } = useUserStore();
  const { toggleOpen } = useSheetContext();
  const { logout } = useLogout();

  const initials =
    `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() ||
    'U';
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Account';

  const baseClass =
    'group w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150';
  const inactiveClass = 'text-muted hover:text-ink hover:bg-surface-subtle';
  const activeClass =
    'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-semibold shadow-sm';

  return (
    <div
      className={`w-full h-full flex flex-col bg-surface text-ink ${className ?? ''}`}
    >
      {/* Header */}
      <div className='h-16 px-4 border-b border-border flex items-center justify-between shrink-0'>
        <Link to='/' onClick={toggleOpen} className='flex items-center'>
          <Logo size='sm' />
        </Link>
        <TriggerButton className='p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle transition-colors'>
          <FiX className='w-5 h-5' />
        </TriggerButton>
      </div>

      {/* Links */}
      <div className='flex-1 overflow-y-auto px-3 py-4'>
        <nav className='w-full space-y-6' aria-label='Mobile hiring navigation'>
          <div>
            <p className='px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle'>
              Hiring
            </p>
            <div className='space-y-1'>
              {hiringItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={toggleOpen}
                    className={({ isActive }) =>
                      `${baseClass} ${isActive ? activeClass : inactiveClass}`
                    }
                  >
                    <Icon className='w-4 h-4 shrink-0' />
                    <span className='truncate'>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>

          <div>
            <p className='px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle'>
              Switch View
            </p>
            <div className='space-y-1'>
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={toggleOpen}
                    className={({ isActive }) =>
                      `${baseClass} ${isActive ? activeClass : inactiveClass}`
                    }
                  >
                    <Icon className='w-4 h-4 shrink-0' />
                    <span className='truncate'>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Footer */}
      <div className='p-3 border-t border-border shrink-0'>
        <div className='flex items-center justify-between gap-2 p-1.5 rounded-lg'>
          <Link
            to={user?._id ? `/users/${user._id}` : '/dashboard/setting'}
            onClick={toggleOpen}
            className='flex items-center gap-2.5 min-w-0 flex-1'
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
            <div className='min-w-0 leading-tight'>
              <p className='text-sm font-semibold text-ink truncate'>
                {fullName}
              </p>
              {user?.email && (
                <p className='text-xs text-muted truncate'>{user.email}</p>
              )}
            </div>
          </Link>

          <button
            type='button'
            onClick={() => {
              toggleOpen();
              logout({});
            }}
            aria-label='Log out'
            title='Log out'
            className='p-2 rounded-lg text-muted hover:text-danger-ink hover:bg-danger-soft transition-colors shrink-0'
          >
            <FiLogOut className='w-4 h-4' />
          </button>
        </div>
      </div>
    </div>
  );
}
