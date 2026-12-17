'use client';

import NotificationContainer from '@/features/notifications/components/NotificationContainer';
import { Logo, ThemeToggle } from '@/components/ui';
import { Link, NavLink } from '@/lib/navigation';
import HomeMobileNavbar from './HomeMobileNavbar';
import LoginAndLogoutContainer from './LoginAndLogoutContainer';

type Props = {
  isLoggedIn: boolean;
  className?: string;
};

export default function HomeNavbar({ isLoggedIn, className }: Props) {
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
    }`;

  return (
    <nav
      className={`bg-surface border-b border-border transition-colors duration-200 ${className ?? ''}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center gap-4">
        {/* Left: Logo + Mobile Menu */}
        <div className="flex items-center gap-3">
          <HomeMobileNavbar className="md:hidden" />
          <Link to="/" className="flex items-center focus:outline-none">
            <Logo size="md" />
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <NavLink to="/jobs" className={navLinkClass}>
            Find Jobs
          </NavLink>
          <NavLink to="/resume-builder" className={navLinkClass}>
            Resume Builder
          </NavLink>
          {isLoggedIn ? (
            <NavLink to="/dashboard" end className={navLinkClass}>
              Dashboard
            </NavLink>
          ) : (
            <Link
              to="/register"
              className="text-sm font-medium text-muted hover:text-ink transition-colors"
            >
              For Employers
            </Link>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isLoggedIn && <NotificationContainer />}
          <ThemeToggle />
          <LoginAndLogoutContainer />
          {!isLoggedIn && (
            <Link
              className="font-semibold text-sm px-4 py-2 bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 rounded-lg shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 dark:focus-visible:ring-zinc-300/30 active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
              to="/register"
            >
              Get Started
            </Link>
          )}

          {isLoggedIn && (
            <>
              <div className="hidden sm:block border-l border-border h-6 my-auto" />
              <Link
                className="hidden sm:inline-flex px-4 py-2 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-subtle transition-colors whitespace-nowrap"
                to="/post-jobs"
              >
                Post Job
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
