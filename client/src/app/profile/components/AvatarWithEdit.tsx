import { CanAccess } from '@/auth';
import { permissions } from '@/config/permissions';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { CiEdit } from 'react-icons/ci';
import { FaUserCircle } from 'react-icons/fa';
import { useState } from 'react';

type Props = {
  className?: string;
  avatarUrl: string;
};

export default function AvatarWithEdit({ avatarUrl, className }: Props) {
  const profileStore = useProfileStore();
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`relative ${className}`}>
      {!imgError && avatarUrl ? (
        <img
          className='w-28 h-28 object-cover rounded-full'
          src={avatarUrl}
          alt='Profile'
          onError={() => setImgError(true)}
        />
      ) : (
        <FaUserCircle className='w-28 h-28 text-slate-400' />
      )}

      <CanAccess requiredPermissions={[permissions.PROFILE_UPDATE]}>
        <button
          onClick={profileStore.toggleProfileUploadModal}
          className='text-lg p-1 rounded-full absolute bottom-1 left-1/2 transform -translate-x-1/2 text-zinc-700 bg-zinc-200 hover:text-zinc-950 dark:text-zinc-200 dark:bg-zinc-800 dark:hover:text-white transition-colors'
        >
          <CiEdit strokeWidth={2} />
        </button>
      </CanAccess>
    </div>
  );
}
