'use client';

import { Modal } from '@/components/ui';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { useUserStore } from '@/lib/store/userStore';
import { FiBookOpen, FiPlus } from 'react-icons/fi';
import { Heading } from '../user_information';
import AddEducation from './AddEducation';
import EditEducation from './EditEducation';
import EducationRecordList from './EducationRecordList';
import { CanAccess } from '@/auth';
import { permissions } from '@/config/permissions';

type Props = {
  className?: string;
};

export default function EducationContainer({ className = '' }: Props) {
  const profileStore = useProfileStore();
  const userStore = useUserStore();
  const recordCount =
    userStore.currentSelectedUser?.educationRecords?.length ?? 0;

  return (
    <section
      className={`rounded-2xl border border-border bg-surface shadow-sm p-5 sm:p-6 ${className}`}
    >
      <div className='flex items-start sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-border'>
        <Heading
          icon={<FiBookOpen className='w-4 h-4' />}
          content='Education'
          subtitle='Academic background and qualifications'
          count={recordCount}
        />
        <CanAccess requiredPermissions={[permissions.OTHER_USER_EDIT]}>
          <button
            type='button'
            className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-sm transition-colors shrink-0'
            onClick={profileStore.toggleAddEducationModal}
            aria-label='Click to add Education record'
          >
            <FiPlus className='w-3.5 h-3.5' />
            Add Education
          </button>
        </CanAccess>
      </div>

      <EducationRecordList />

      {/* Add education modal */}
      <Modal isOpen={profileStore.addEducationModal}>
        <div className='w-full max-w-xl mx-auto'>
          <AddEducation />
        </div>
      </Modal>

      {/* Edit education modal */}
      <Modal isOpen={profileStore.editEducationModal}>
        <div className='w-full max-w-xl mx-auto'>
          <EditEducation />
        </div>
      </Modal>
    </section>
  );
}
