'use client';

import MenuContainer from '@/components/ui/menu';
import { useUserStore } from '@/lib/store/userStore';
import { Link } from '@/lib/navigation';

type Props = {
  className?: string;
};

export default function LoginAndLogoutContainer({ className }: Props) {
  const userStore = useUserStore();
  const isLoggedIn = userStore.isLoggedIn;
  return (
    <div className={`my-auto ${className}`}>
      {isLoggedIn ? (
        <MenuContainer />
      ) : (
        <Link
          to='/login'
          className='font-semibold text-sm text-muted hover:text-ink px-4 py-2 rounded-lg hover:bg-surface-subtle transition-colors'
        >
          Log In
        </Link>
      )}
    </div>
  );
}
