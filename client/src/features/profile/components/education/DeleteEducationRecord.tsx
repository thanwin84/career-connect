'use client';

import { Button } from '@/components/ui';
import { useDeleteEducationRecord } from '@/hooks/api';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { useUserStore } from '@/lib/store/userStore';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FiTrash2 } from 'react-icons/fi';

type Props = {
  closeModal: () => void;
  className?: string;
};

export default function DeleteEducationRecord({
  closeModal,
  className = '',
}: Props) {
  const { isPending, deleteEducationRecord, isSuccess } =
    useDeleteEducationRecord();
  const profileStore = useProfileStore();
  const userStore = useUserStore();
  let id = '';
  const educationRecord = profileStore.selectedEducationRecord;
  if (educationRecord) {
    const { _id } = educationRecord;
    id = _id as string;
  }
  const { handleSubmit } = useForm();

  useEffect(() => {
    if (isSuccess) {
      closeModal();
      userStore.deleteEducationRecord(id);
    }
  }, [isSuccess]);

  return (
    <form
      className={className}
      onSubmit={handleSubmit(deleteEducationRecord)}
    >
      <Button
        category='lightDanger'
        type='submit'
        loading={isPending}
        loadingText='Deleting...'
        classname='!rounded-xl text-sm font-medium w-full inline-flex items-center justify-center gap-2'
      >
        <FiTrash2 className='w-4 h-4' />
        Delete Education Record
      </Button>
    </form>
  );
}
