'use client';

import { useAddEducationRecord } from '@/hooks/api';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { useUserStore } from '@/lib/store/userStore';
import { Education } from '@/lib/types';
import { useState, useEffect } from 'react';
import EducationForm from './EducationForm';
import { generateId } from '@/utils';

type Props = {
  className?: string;
};

const emptyRecord = {
  school: '',
  degree: '',
  department: '',
  startMonth: 'Select Month',
  startYear: 'Select Year',
  endMonth: 'Select Month',
  endYear: 'Select Year',
  currentlyStudying: false,
} as unknown as Education;

export default function AddEducation({ className }: Props) {
  const { isPending, addEducationRecord, isSuccess } = useAddEducationRecord();
  const profileStore = useProfileStore();
  const userStore = useUserStore();
  const [record, setRecord] = useState<Education>();

  useEffect(() => {
    if (isSuccess && record) {
      userStore.addEducationRecord(record);
      profileStore.toggleAddEducationModal();
    }
  }, [isSuccess, record, userStore, profileStore]);

  function handleOnSave(formData: Education) {
    const newRecord = { ...formData, _id: generateId() };
    addEducationRecord(newRecord);
    setRecord(newRecord);
  }

  return (
    <EducationForm
      title='Add Education'
      submitButtonText='Add Record'
      isPending={isPending}
      closeModal={profileStore.toggleAddEducationModal}
      onSave={handleOnSave}
      record={emptyRecord}
      className={className}
    />
  );
}
