'use client';

import { ReactNode } from 'react';
import HomeNavbar from '@/features/homepage/components/navigation/HomeNavbar';
import { useCurrentUser } from '@/hooks/api';
import { useUserStore } from '@/lib/store/userStore';

export default function HomePageLayout({ children }: { children?: ReactNode }) {
  const userStore = useUserStore();
  const isLoggedIn = userStore.isLoggedIn;

  useCurrentUser();

  return (
    <main className='relative w-full min-h-screen bg-canvas text-ink transition-colors duration-200'>
      <HomeNavbar
        className='fixed top-0 left-0 w-full z-20 bg-surface/85 backdrop-blur-md border-b border-border'
        isLoggedIn={isLoggedIn}
      />

      <div className='pt-16 px-4 md:px-8'>{children}</div>
    </main>
  );
}
