'use client';

import { CanAccess } from '@/auth';
import { Button } from '@/components/ui';
import { permissions } from '@/config/permissions';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { useUserStore } from '@/lib/store/userStore';
import { FiBookOpen, FiPlus } from 'react-icons/fi';
import EducationInfo from './EducationInfo';

type Props = {
  className?: string;
};

export default function EducationRecordList({ className = '' }: Props) {
  const userStore = useUserStore();
  const profileStore = useProfileStore();
  const records = userStore.currentSelectedUser?.educationRecords ?? [];

  if (records.length === 0) {
    return (
      <div className='py-10 px-4 text-center rounded-xl border border-dashed border-border bg-canvas/40'>
        <div className='w-11 h-11 rounded-2xl bg-surface-subtle border border-border text-muted mx-auto flex items-center justify-center mb-3'>
          <FiBookOpen className='w-5 h-5' />
        </div>
        <h3 className='text-sm font-semibold text-ink'>
          No education history added yet
        </h3>
        <p className='text-xs text-muted mt-1 max-w-sm mx-auto'>
          Showcase your degrees, schools, and academic achievements so recruiters can learn about your background.
        </p>
        <CanAccess requiredPermissions={[permissions.OTHER_USER_EDIT]}>
          <div className='mt-4'>
            <Button
              type='button'
              category='outlined'
              onClick={profileStore.toggleAddEducationModal}
              classname='!rounded-xl !px-3.5 !py-2 text-xs font-medium inline-flex items-center gap-1.5'
            >
              <FiPlus className='w-3.5 h-3.5' />
              Add your first education
            </Button>
          </div>
        </CanAccess>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {records.map((record, index) => (
        <EducationInfo
          key={record._id || `${record.school}-${index}`}
          record={record}
        />
      ))}
    </div>
  );
}
