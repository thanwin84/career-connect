'use client';

import { CanAccess } from '@/auth';
import { permissions } from '@/config/permissions';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { FiCamera } from 'react-icons/fi';
import { useEffect, useState } from 'react';

type Props = {
  className?: string;
  avatarUrl?: string;
  fullName?: string;
};

function getInitials(name?: string) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AvatarWithEdit({
  avatarUrl,
  fullName,
  className = '',
}: Props) {
  const profileStore = useProfileStore();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  return (
    <div className={`relative inline-block shrink-0 ${className}`}>
      <div className='w-24 h-24 sm:w-28 sm:h-28 rounded-2xl ring-4 ring-surface shadow-md overflow-hidden bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center'>
        {!imgError && avatarUrl ? (
          <img
            className='w-full h-full object-cover'
            src={avatarUrl}
            alt={fullName ? `${fullName} profile photo` : 'Profile'}
            onError={() => setImgError(true)}
          />
        ) : (
          <span className='text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50 dark:text-zinc-900 select-none'>
            {getInitials(fullName)}
          </span>
        )}
      </div>

      <CanAccess requiredPermissions={[permissions.PROFILE_UPDATE]}>
        <button
          type='button'
          onClick={profileStore.toggleProfileUploadModal}
          aria-label='Change profile photo'
          title='Change profile photo'
          className='absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 border-2 border-surface shadow-sm flex items-center justify-center transition-all duration-150 active:scale-95'
        >
          <FiCamera className='w-3.5 h-3.5' />
        </button>
      </CanAccess>
    </div>
  );
}
