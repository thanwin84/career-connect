'use client';

import { NavLink } from '@/lib/navigation';
import { links } from '@/config/homeLinks';

type Props = {
  className?: string;
  isLoggedIn: boolean;
};
export default function HomeNavLinks({ className, isLoggedIn }: Props) {
  const styles = {
    active:
      ' dark:text-zinc-100 font-medium border-b-2 border-zinc-900 dark:border-zinc-100 pb-4',
    normal: ' pb-2 dark:text-slate-200',
  };
  return (
    <div className={`w-full flex gap-6  ${className}`}>
      {links.map((link) => {
        if (!isLoggedIn && link.name === 'DASHBOARD') {
          return;
        } else {
          return (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                isActive ? styles.active : styles.normal
              }
              end
            >
              {link.name}
            </NavLink>
          );
        }
      })}
    </div>
  );
}
