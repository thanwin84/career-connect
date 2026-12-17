'use client';

import { links } from '@/config/homeLinks';
import { NavLink } from '@/lib/navigation';
import { Logo } from '@/components/ui';
import { CrossIcon } from '@/assets/icons/Icons';

type Props = {
  closeFn: () => void;
};

export default function HomeMobileNavbarLinks({ closeFn }: Props) {
  const styles = {
    active: 'font-semibold text-primary-ink bg-primary-soft px-3 py-2 rounded-lg',
    normal: 'text-muted hover:text-ink hover:bg-surface-subtle px-3 py-2 rounded-lg transition-colors',
  };
  return (
    <nav className='bg-surface px-4 h-screen border-r border-border'>
      <div className='flex justify-between'>
        <Logo className='w-36 mt-5' />
        <button
          onClick={closeFn}
          className='self-end text-muted hover:text-ink text-xl transition-colors'
        >
          <CrossIcon />
        </button>
      </div>
      <span className='block border-b border-border mt-8'></span>
      <ul className='flex flex-col gap-2 pt-8'>
        {links.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            className={({ isActive }) => {
              return isActive ? styles.active : styles.normal;
            }}
            onClick={closeFn}
          >
            {link.name}
          </NavLink>
        ))}
      </ul>
    </nav>
  );
}
