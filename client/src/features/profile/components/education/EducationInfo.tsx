'use client';

import { UniversityIcon } from '@/assets/icons/Icons';
import { CanAccess } from '@/auth';
import { permissions } from '@/config/permissions';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { Education } from '@/lib/types';
import { FiCalendar, FiEdit2 } from 'react-icons/fi';

type Props = {
  record: Education;
  className?: string;
};

export default function EducationInfo({ record, className = '' }: Props) {
  const profileStore = useProfileStore();

  function handleClick() {
    profileStore.handleSetEducationRecord(record);
    profileStore.toggleEditEducationModal();
  }

  const endDateLabel = record.currentlyStudying
    ? 'Present'
    : [record.endMonth, record.endYear].filter(Boolean).join(' ');

  return (
    <article
      className={`group p-4 rounded-xl border border-border bg-canvas/50 hover:bg-surface-subtle/50 transition-colors flex items-start gap-3.5 ${className}`}
    >
      <div className='w-10 h-10 rounded-xl bg-surface border border-border text-ink flex items-center justify-center shrink-0 mt-0.5 shadow-2xs'>
        <UniversityIcon size='1.15rem' />
      </div>

      <div className='min-w-0 flex-1'>
        <div className='flex items-start justify-between gap-3'>
          <div className='min-w-0'>
            <h3 className='font-semibold text-sm sm:text-base text-ink leading-snug'>
              {record.school}
            </h3>
            <p className='text-xs sm:text-sm text-muted mt-0.5'>
              <span className='font-medium text-ink/85'>{record.degree}</span>
              {record.department && (
                <>
                  <span className='mx-1.5 text-subtle'>•</span>
                  <span>{record.department}</span>
                </>
              )}
            </p>
          </div>

          <CanAccess requiredPermissions={[permissions.OTHER_USER_EDIT]}>
            <button
              type='button'
              onClick={handleClick}
              aria-label={`Edit ${record.school}`}
              title='Edit education'
              className='p-2 rounded-lg text-muted hover:text-ink hover:bg-surface border border-transparent hover:border-border transition-colors shrink-0'
            >
              <FiEdit2 className='w-3.5 h-3.5' />
            </button>
          </CanAccess>
        </div>

        <div className='flex flex-wrap items-center gap-2 mt-2.5'>
          <span className='inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs text-muted bg-surface border border-border'>
            <FiCalendar className='w-3 h-3 text-subtle' />
            <span>
              {record.startMonth} {record.startYear}
              {endDateLabel ? ` – ${endDateLabel}` : ''}
            </span>
          </span>
          {record.currentlyStudying && (
            <span className='inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'>
              Current
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
