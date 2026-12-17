'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import HomeNavbar from '@/features/homepage/components/navigation/HomeNavbar';
import { useCurrentUser } from '@/hooks/api';
import { useUserStore } from '@/lib/store/userStore';

type Props = {
  className?: string;
  children?: ReactNode;
};

export default function PublicRoute({ children }: Props) {
  const router = useRouter();
  const { user } = useUserStore();
  const { isLoading } = useCurrentUser();

  useEffect(() => {
    if (user) {
      router.replace('/');
    }
  }, [user, router]);

  if (user || isLoading) {
    return null;
  }

  return (
    <div className='relative w-full min-h-screen bg-canvas text-ink transition-colors duration-200'>
      <HomeNavbar
        className='fixed top-0 left-0 w-full z-20 bg-surface/85 backdrop-blur-md border-b border-border'
        isLoggedIn={false}
      />
      <div className='pt-16'>{children}</div>
    </div>
  );
}
