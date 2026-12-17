'use client';

import { FaCaretDown } from 'react-icons/fa';
import UserIcon from '../UserIcon';
import { useUserStore } from '../../../lib/store/userStore';

type Props = {
  className?: string;
  toggleDropdown: () => void;
  isDropdownOpen: boolean;
};

export default function DropDownButton({
  className,
  toggleDropdown,
  isDropdownOpen,
}: Props) {
  const userStore = useUserStore();
  return (
    <button
      type='button'
      className={`w-full px-3 py-1.5 rounded-lg flex items-center justify-between gap-2 bg-surface border border-border hover:border-primary/60 text-ink transition-colors ${className ?? ''}`}
      onClick={() => toggleDropdown()}
      aria-label={
        isDropdownOpen
          ? 'close user options dropdown'
          : 'Open user options dropdown'
      }
      aria-haspopup='true'
      aria-expanded={isDropdownOpen}
      aria-controls='dropdown-menu'
    >
      <UserIcon url={userStore.user?.avatar?.url || ''} />
      <span className='my-auto'>{userStore.user?.firstName}</span>
      <span className='my-auto'>
        <FaCaretDown />
      </span>
    </button>
  );
}
