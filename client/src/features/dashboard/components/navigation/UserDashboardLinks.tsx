'use client';

import { useSheetContext } from '@/components/ui/sheet/Sheet';
import { permissions } from '@/config/permissions';
import { useUserStore } from '@/lib/store/userStore';
import { NavLink } from '@/lib/navigation';
import {
  FiBarChart2,
  FiBriefcase,
  FiCompass,
  FiFileText,
  FiPlusCircle,
  FiSettings,
  FiShield,
} from 'react-icons/fi';

type Props = {
  className?: string;
  collapsed?: boolean;
};

const workspaceItems = [
  { label: 'Overview', path: '/dashboard', icon: FiBarChart2, end: true },
  { label: 'My Jobs', path: '/dashboard/my-jobs', icon: FiBriefcase, end: false },
  {
    label: 'Admin',
    path: '/dashboard/admin',
    icon: FiShield,
    end: false,
    requiredPermission: permissions.VIEW_ADMIN_DASHBOARD,
  },
  { label: 'Settings', path: '/dashboard/setting', icon: FiSettings, end: false },
];

const exploreItems = [
  { label: 'Find Jobs', path: '/jobs', icon: FiCompass },
  { label: 'Resume Builder', path: '/resume-builder', icon: FiFileText },
  { label: 'Post a Job', path: '/post-jobs', icon: FiPlusCircle },
];

export default function UserDashboardLinks({
  className,
  collapsed = false,
}: Props) {
  const { toggleOpen, showSmallSidebar } = useSheetContext();
  const userStore = useUserStore();

  const baseClass =
    'group w-full flex items-center rounded-lg text-sm font-medium transition-all duration-150';
  const paddingClass = collapsed
    ? 'justify-center px-2 py-2.5'
    : 'gap-3 px-3 py-2';
  const inactiveClass = 'text-muted hover:text-ink hover:bg-surface-subtle';
  const activeClass =
    'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-semibold shadow-sm';

  const handleItemClick = () => {
    if (showSmallSidebar) {
      toggleOpen();
    }
  };

  return (
    <nav className={`w-full space-y-6 ${className ?? ''}`} aria-label='Dashboard navigation'>
      {/* Workspace section */}
      <div>
        {!collapsed && (
          <p className='px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle'>
            Workspace
          </p>
        )}
        <div className='space-y-1'>
          {workspaceItems.map((item) => {
            if (
              item.requiredPermission &&
              !userStore.permissions.includes(item.requiredPermission)
            ) {
              return null;
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                title={collapsed ? item.label : undefined}
                onClick={handleItemClick}
                className={({ isActive }) =>
                  `${baseClass} ${paddingClass} ${
                    isActive ? activeClass : inactiveClass
                  }`
                }
              >
                <Icon className='w-4 h-4 shrink-0' />
                {!collapsed && <span className='truncate'>{item.label}</span>}
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Explore section */}
      <div>
        {!collapsed ? (
          <p className='px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle'>
            Explore
          </p>
        ) : (
          <div className='mx-2 my-3 border-t border-border' />
        )}
        <div className='space-y-1'>
          {exploreItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={collapsed ? item.label : undefined}
                onClick={handleItemClick}
                className={({ isActive }) =>
                  `${baseClass} ${paddingClass} ${
                    isActive ? activeClass : inactiveClass
                  }`
                }
              >
                <Icon className='w-4 h-4 shrink-0' />
                {!collapsed && <span className='truncate'>{item.label}</span>}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
