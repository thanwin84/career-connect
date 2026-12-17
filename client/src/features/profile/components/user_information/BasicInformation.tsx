'use client';

import { User } from '@/lib/types';
import BasicInfo from './BasicInfo';
import Heading from './Heading';
import { CanAccess } from '@/auth';
import { permissions } from '@/config/permissions';
import { useProfileStore } from '@/lib/store/ProfileStore';
import {
  FiBriefcase,
  FiEdit2,
  FiGlobe,
  FiMail,
  FiMapPin,
  FiPhone,
  FiShield,
  FiUser,
} from 'react-icons/fi';

type Props = {
  className?: string;
  user: User;
};

export default function BasicInformation({ user, className = '' }: Props) {
  const { email, location, role = [], phoneNumber, company } = user;
  const { toggleEditUserModal } = useProfileStore();

  return (
    <section
      className={`rounded-2xl border border-border bg-surface shadow-sm p-5 sm:p-6 ${className}`}
    >
      <div className='flex items-start sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-border'>
        <Heading
          icon={<FiUser className='w-4 h-4' />}
          content='Contact & Details'
          subtitle='Personal information and workspace roles'
        />
        <CanAccess requiredPermissions={[permissions.OTHER_USER_EDIT]}>
          <button
            type='button'
            onClick={toggleEditUserModal}
            aria-label='Edit basic information'
            className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-ink border border-border bg-surface hover:bg-surface-subtle transition-colors shrink-0'
          >
            <FiEdit2 className='w-3.5 h-3.5' />
            Edit
          </button>
        </CanAccess>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
        <BasicInfo
          icon={<FiMail className='w-4 h-4' />}
          label='Email Address'
          text={email}
        />
        <BasicInfo
          icon={<FiPhone className='w-4 h-4' />}
          label='Phone Number'
          text={phoneNumber}
          fallback='Not added yet'
        />
        <BasicInfo
          icon={<FiMapPin className='w-4 h-4' />}
          label='City'
          text={location?.city}
          capitalize
        />
        <BasicInfo
          icon={<FiGlobe className='w-4 h-4' />}
          label='Country'
          text={location?.country}
          capitalize
        />

        {company?.name && (
          <BasicInfo
            icon={<FiBriefcase className='w-4 h-4' />}
            label='Company'
            text={company.name}
          />
        )}

        <div
          className={`p-3.5 rounded-xl bg-canvas/60 border border-border flex items-start gap-3 ${
            company?.name ? '' : 'sm:col-span-2'
          }`}
        >
          <span className='mt-0.5 text-subtle shrink-0' aria-hidden='true'>
            <FiShield className='w-4 h-4' />
          </span>
          <div className='min-w-0 flex-1'>
            <span className='block text-[11px] font-semibold uppercase tracking-wider text-muted'>
              Assigned Roles
            </span>
            {role.length > 0 ? (
              <ul className='flex flex-wrap gap-1.5 mt-1.5'>
                {role.map((item, idx) => (
                  <li
                    key={item._id || `${item.role}-${idx}`}
                    className='inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wide bg-surface text-ink border border-border'
                  >
                    {item.role}
                  </li>
                ))}
              </ul>
            ) : (
              <span className='block mt-1 text-sm text-muted italic'>
                No roles assigned
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
