'use client';

import { Link } from '@/lib/navigation';
import { useLogout } from '../../../hooks/api/auth/useLogout';
import { motion } from 'motion/react';
import { useUserStore } from '@/lib/store/userStore';

type Props = {
  className?: string;
  isDropDownOpen: boolean;
  toggleDropdown: () => void;
};

export default function DropDownList({
  isDropDownOpen,
  toggleDropdown,
}: Props) {
  const { logout } = useLogout();
  const { user } = useUserStore();
  return (
    <>
      {isDropDownOpen && (
        <motion.ul
          initial={{ scale: 0.8, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          id='dropdown-menu'
          role='menu'
          aria-label='user options menu'
          className='grid gap-1 w-full bg-surface border border-border rounded-xl shadow-lg absolute left-0 mt-2 z-10 p-2'
        >
          <li
            role='menuitem'
            className='text-ink text-sm font-medium text-center py-1.5 hover:bg-surface-subtle rounded-lg transition-colors'
          >
            <Link to={`/users/${user?._id}`} onClick={toggleDropdown}>
              Profile
            </Link>
          </li>
          <li
            role='menuitem'
            className='text-ink text-sm font-medium text-center py-1.5 hover:bg-surface-subtle rounded-lg transition-colors'
          >
            <Link to='/dashboard'>Dashboard</Link>
          </li>
          <li
            role='menuitem'
            className='text-danger-ink text-sm font-medium text-center py-1.5 hover:bg-danger-soft rounded-lg transition-colors'
          >
            <button type='button' onClick={() => logout({})}>
              Logout
            </button>
          </li>
        </motion.ul>
      )}
    </>
  );
}
