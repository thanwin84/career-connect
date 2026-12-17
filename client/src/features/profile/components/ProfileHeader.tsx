'use client';

import { CanAccess } from '@/auth';
import { Button } from '@/components/ui';
import { permissions } from '@/config/permissions';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { User } from '@/lib/types';
import { Link } from '@/lib/navigation';
import {
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiEdit2,
  FiFileText,
  FiMapPin,
  FiPlus,
} from 'react-icons/fi';
import AvatarWithEdit from './AvatarWithEdit';

type Props = {
  className?: string;
  user: User;
};

function formatMemberSince(dateValue?: Date | string) {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export default function ProfileHeader({ user, className = '' }: Props) {
  const { toggleEditUserModal, toggleAddEducationModal } = useProfileStore();
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  const locationParts = [user.location?.city, user.location?.country].filter(
    Boolean
  );
  const locationText = locationParts.join(', ');
  const memberSince = formatMemberSince(user.createdAt);
  const roles = user.role || [];

  return (
    <section
      className={`rounded-2xl border border-border bg-surface shadow-sm overflow-hidden ${className}`}
    >
      {/* Monochrome architectural cover banner */}
      <div className='relative h-36 sm:h-44 w-full overflow-hidden bg-zinc-950 dark:bg-zinc-900'>
        {user.coverPhoto?.url ? (
          <img
            className='w-full h-full object-cover opacity-85'
            src={user.coverPhoto.url}
            alt='Profile cover'
          />
        ) : (
          <>
            <div
              className='absolute inset-0 opacity-25'
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />
            <div
              className='absolute inset-0'
              style={{
                background:
                  'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.14), transparent 55%), radial-gradient(circle at 85% 75%, rgba(255,255,255,0.08), transparent 50%)',
              }}
            />
          </>
        )}
        <div className='absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent' />
      </div>

      {/* Identity & Actions Row */}
      <div className='px-5 sm:px-8 pb-6 sm:pb-7'>
        <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 relative z-10'>
          <div className='flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-5'>
            <AvatarWithEdit
              avatarUrl={user?.avatar?.url}
              fullName={fullName}
            />

            <div className='pt-1 sm:pb-1'>
              <div className='flex flex-wrap items-center gap-2'>
                <h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-ink capitalize'>
                  {fullName || 'Unnamed User'}
                </h1>
                {user.isEmailVerified && (
                  <span className='inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'>
                    <FiCheckCircle className='w-3.5 h-3.5' />
                    Verified
                  </span>
                )}
              </div>

              {/* Role pills */}
              {roles.length > 0 && (
                <div className='flex flex-wrap items-center gap-1.5 mt-2'>
                  {roles.map((item, idx) => (
                    <span
                      key={item._id || `${item.role}-${idx}`}
                      className='inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wider bg-surface-subtle text-ink border border-border'
                    >
                      {item.role}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Primary Actions */}
          <CanAccess requiredPermissions={[permissions.OTHER_USER_EDIT]}>
            <div className='flex flex-wrap items-center gap-2.5 sm:pb-1'>
              <Link
                to='/resume-builder'
                className='rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors inline-flex items-center gap-1.5'
              >
                <FiFileText className='w-4 h-4' />
                Resume Builder
              </Link>
              <Button
                type='button'
                category='outlined'
                onClick={toggleAddEducationModal}
                classname='!rounded-xl !px-3.5 !py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5'
              >
                <FiPlus className='w-4 h-4' />
                Add Education
              </Button>
              <Button
                type='button'
                category='primary'
                onClick={toggleEditUserModal}
                classname='!rounded-xl !px-4 !py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5'
              >
                <FiEdit2 className='w-3.5 h-3.5' />
                Edit Profile
              </Button>
            </div>
          </CanAccess>
        </div>

        {/* Inline Metadata Strip */}
        {(locationText || user.company?.name || memberSince) && (
          <div className='mt-5 pt-4 border-t border-border flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-muted'>
            {locationText && (
              <span className='inline-flex items-center gap-1.5'>
                <FiMapPin className='w-4 h-4 text-subtle shrink-0' />
                <span className='capitalize'>{locationText}</span>
              </span>
            )}
            {user.company?.name && (
              <span className='inline-flex items-center gap-1.5'>
                <FiBriefcase className='w-4 h-4 text-subtle shrink-0' />
                <span>{user.company.name}</span>
              </span>
            )}
            {memberSince && (
              <span className='inline-flex items-center gap-1.5'>
                <FiCalendar className='w-4 h-4 text-subtle shrink-0' />
                <span>Joined {memberSince}</span>
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
