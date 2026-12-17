'use client';

import { BsFillSunFill, BsMoonFill } from 'react-icons/bs';
import { useTheme } from '../../hooks/useTheme';

export default function ThemeToggle() {
  const { toggleTheme, theme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      className='cursor-pointer my-auto p-2 rounded-lg border border-border bg-surface text-muted hover:text-ink hover:bg-surface-subtle transition-colors'
      aria-label={
        theme === 'dark' ? 'switch to light mode' : 'switch to dark mode'
      }
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {theme === 'dark' ? (
        <BsFillSunFill className='text-warning' />
      ) : (
        <BsMoonFill />
      )}
    </button>
  );
}
