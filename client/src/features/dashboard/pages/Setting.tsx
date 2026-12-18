'use client';

import { useState } from 'react';
import dayjs from 'dayjs';
import {
  FiCheckCircle,
  FiAlertCircle,
  FiEdit3,
  FiMail,
  FiPhone,
  FiShield,
  FiUser,
  FiCalendar,
} from 'react-icons/fi';
import { Spinner } from '@/components/ui';
import { useCurrentUser } from '@/hooks/api';
import { useUserStore } from '@/lib/store/userStore';
import { Link } from '@/lib/navigation';
import {
  DeleteAccount,
  ChangePassword,
  TwoStepAuthentication,
} from '../components/setting';

type SettingTab = 'account' | 'security';

const NAV_ITEMS: Array<{
  id: SettingTab;
  label: string;
  description: string;
  icon: typeof FiUser;
}> = [
  {
    id: 'account',
    label: 'Account',
    description: 'Profile summary and account deletion',
    icon: FiUser,
  },
  {
    id: 'security',
    label: 'Password & Security',
    description: 'Password updates and two-factor auth',
    icon: FiShield,
  },
];

export default function SettingPageLayout() {
  const { isLoading } = useCurrentUser();
  const { user } = useUserStore();
  const [activeTab, setActiveTab] = useState<SettingTab>('account');

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center">
        <Spinner size="h-9 w-9" color="text-muted" />
      </div>
    );
  }

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Your Account';
  const initials =
    `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() ||
    'U';

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Page Header */}
      <div className="pb-6 border-b border-border">
        <h1 className="text-2xl font-bold text-ink tracking-tight">Settings</h1>
        <p className="text-sm text-muted mt-1">
          Manage your account details, password, and security preferences.
        </p>
      </div>

      {/* Main Layout: Sidebar Nav + Content */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <nav
            aria-label="Settings sections"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-start gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all shrink-0 lg:w-full border ${
                    isActive
                      ? 'bg-surface border-border shadow-sm text-ink'
                      : 'border-transparent text-muted hover:text-ink hover:bg-surface-subtle/70'
                  }`}
                >
                  <span
                    className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                      isActive
                        ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                        : 'bg-surface-subtle text-muted'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-tight">
                      {item.label}
                    </span>
                    <span className="hidden lg:block text-xs text-muted mt-0.5 leading-snug">
                      {item.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Panel */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          {activeTab === 'account' ? (
            <>
              {/* Account Overview Card */}
              <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden">
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border">
                  <div className="flex items-center gap-4 min-w-0">
                    {user?.avatar?.url ? (
                      <img
                        src={user.avatar.url}
                        alt={fullName}
                        className="w-14 h-14 rounded-full object-cover border border-border shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-semibold text-lg flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold text-ink truncate">
                        {fullName}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-xs text-muted truncate">
                          {user?.email || 'No email on file'}
                        </span>
                        {user?.isEmailVerified ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                            <FiCheckCircle className="w-3 h-3" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                            <FiAlertCircle className="w-3 h-3" />
                            Unverified
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/dashboard/profile/edit"
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors shrink-0"
                  >
                    <FiEdit3 className="w-3.5 h-3.5" />
                    Edit Profile
                  </Link>
                </div>

                <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-surface-subtle/30">
                  <div className="flex items-start gap-2.5">
                    <FiMail className="w-4 h-4 text-muted mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                        Email
                      </p>
                      <p className="text-sm text-ink truncate mt-0.5">
                        {user?.email || '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FiPhone className="w-4 h-4 text-muted mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                        Phone
                      </p>
                      <p className="text-sm text-ink truncate mt-0.5">
                        {user?.phoneNumber || 'Not added'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FiCalendar className="w-4 h-4 text-muted mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                        Member Since
                      </p>
                      <p className="text-sm text-ink truncate mt-0.5">
                        {user?.createdAt
                          ? dayjs(user.createdAt).format('MMM D, YYYY')
                          : '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Danger Zone */}
              <DeleteAccount />
            </>
          ) : (
            <>
              <ChangePassword />
              <TwoStepAuthentication />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
