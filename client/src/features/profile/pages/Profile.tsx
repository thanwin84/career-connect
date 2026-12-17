'use client';

import { LoadingPage, Modal, CrossButton } from '@/components/ui';
import { useProfileStore } from '@/lib/store/ProfileStore';
import {
  BasicInformation,
  EducationContainer,
  ProfileHeader,
  ProfileUpload,
} from '@/features/profile/components';
import { useGetUserById } from '@/hooks/api';
import EditProfile from './EditProfile';
import { useUserStore } from '@/lib/store/userStore';
import { User } from '@/lib/types';
import {
  FiCheckCircle,
  FiCircle,
  FiLock,
  FiShield,
  FiActivity,
  FiBriefcase,
} from 'react-icons/fi';

function ProfileSummaryCard({ user }: { user: User }) {
  const checklist = [
    { label: 'Profile photo', done: Boolean(user.avatar?.url) },
    { label: 'Email verified', done: Boolean(user.isEmailVerified) },
    { label: 'Phone number', done: Boolean(user.phoneNumber?.trim()) },
    {
      label: 'Location set',
      done: Boolean(user.location?.city && user.location?.country),
    },
    {
      label: 'Education added',
      done: Boolean(user.educationRecords && user.educationRecords.length > 0),
    },
  ];
  const completedCount = checklist.filter((item) => item.done).length;
  const percent = Math.round((completedCount / checklist.length) * 100);

  return (
    <aside className='space-y-6'>
      {/* Profile Completeness Card */}
      <div className='rounded-2xl border border-border bg-surface shadow-sm p-5 sm:p-6'>
        <div className='flex items-center justify-between mb-3'>
          <h2 className='text-sm font-semibold text-ink tracking-tight'>
            Profile Strength
          </h2>
          <span className='text-xs font-semibold text-ink tabular-nums px-2 py-0.5 rounded-md bg-surface-subtle border border-border'>
            {percent}%
          </span>
        </div>

        <div className='w-full h-2 rounded-full bg-surface-subtle overflow-hidden mb-4'>
          <div
            className='h-full rounded-full bg-zinc-900 dark:bg-zinc-100 transition-all duration-300'
            style={{ width: `${percent}%` }}
          />
        </div>

        <ul className='space-y-2.5'>
          {checklist.map((item) => (
            <li
              key={item.label}
              className='flex items-center justify-between text-xs'
            >
              <span
                className={`inline-flex items-center gap-2 ${
                  item.done ? 'text-ink font-medium' : 'text-muted'
                }`}
              >
                {item.done ? (
                  <FiCheckCircle className='w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0' />
                ) : (
                  <FiCircle className='w-3.5 h-3.5 text-subtle shrink-0' />
                )}
                {item.label}
              </span>
              <span className='text-[11px] text-muted'>
                {item.done ? 'Done' : 'Missing'}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Account Overview Card */}
      <div className='rounded-2xl border border-border bg-surface shadow-sm p-5 sm:p-6'>
        <h2 className='text-sm font-semibold text-ink tracking-tight mb-4'>
          Account Overview
        </h2>

        <dl className='space-y-3.5 text-xs'>
          <div className='flex items-center justify-between gap-3'>
            <dt className='inline-flex items-center gap-2 text-muted'>
              <FiActivity className='w-3.5 h-3.5 text-subtle shrink-0' />
              Status
            </dt>
            <dd>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-medium border ${
                  user.accessStatus
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                    : 'bg-danger-soft text-danger-ink border-danger/20'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    user.accessStatus ? 'bg-emerald-500' : 'bg-danger'
                  }`}
                />
                {user.accessStatus ? 'Active' : 'Restricted'}
              </span>
            </dd>
          </div>

          <div className='flex items-center justify-between gap-3 pt-3 border-t border-border'>
            <dt className='inline-flex items-center gap-2 text-muted'>
              <FiShield className='w-3.5 h-3.5 text-subtle shrink-0' />
              Email
            </dt>
            <dd className='font-medium text-ink'>
              {user.isEmailVerified ? 'Verified' : 'Unverified'}
            </dd>
          </div>

          <div className='flex items-center justify-between gap-3 pt-3 border-t border-border'>
            <dt className='inline-flex items-center gap-2 text-muted'>
              <FiLock className='w-3.5 h-3.5 text-subtle shrink-0' />
              2-Step Auth
            </dt>
            <dd className='font-medium text-ink'>
              {user.twoStepAuthentication ? 'Enabled' : 'Off'}
            </dd>
          </div>

          {user.company?.name && (
            <div className='flex items-center justify-between gap-3 pt-3 border-t border-border'>
              <dt className='inline-flex items-center gap-2 text-muted'>
                <FiBriefcase className='w-3.5 h-3.5 text-subtle shrink-0' />
                Workspace
              </dt>
              <dd className='font-medium text-ink truncate max-w-[150px]'>
                {user.company.name}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </aside>
  );
}

export default function Profile({ className = '' }: { className?: string }) {
  const profileStore = useProfileStore();
  const userStore = useUserStore();
  const { isLoading } = useGetUserById();

  if (isLoading || !userStore.currentSelectedUser) {
    return <LoadingPage />;
  }

  const user = userStore.currentSelectedUser;

  return (
    <div className={`min-h-[calc(100vh-4rem)] bg-canvas py-6 sm:py-8 ${className}`}>
      <div className='max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'>
        <ProfileHeader user={user} />

        <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'>
          <div className='lg:col-span-4 order-2 lg:order-1'>
            <ProfileSummaryCard user={user} />
          </div>

          <div className='lg:col-span-8 order-1 lg:order-2 space-y-6'>
            <BasicInformation user={user} />
            <EducationContainer />
          </div>
        </div>
      </div>

      {/* Upload Profile Photo Modal */}
      <Modal isOpen={profileStore.profilePhotoUploadModal}>
        <div className='relative w-full max-w-md mx-auto'>
          <CrossButton
            className='absolute right-4 top-4 z-10'
            action={profileStore.toggleProfileUploadModal}
          />
          <ProfileUpload />
        </div>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal isOpen={profileStore.editUserModal}>
        <div className='relative w-full max-w-2xl mx-auto'>
          <CrossButton
            className='absolute right-5 top-5 z-10'
            action={profileStore.toggleEditUserModal}
          />
          <EditProfile isModal />
        </div>
      </Modal>
    </div>
  );
}
