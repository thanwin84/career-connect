'use client';

import { ReactNode } from 'react';
import BigSidebar from '@/features/manage-job-post/components/navigation/BigSidebar';
import MainNavbar from '@/features/manage-job-post/components/navigation/MainNavbar';
import MobileSidebar from '@/features/manage-job-post/components/navigation/MobileSideBar';
import { PostLayoutProvider } from '@/features/manage-job-post/context/postLayoutContext';
import {
  Sheet,
  Sidebar,
  SidebarModal,
  SideContent,
} from '@/components/ui/sheet';

export default function PostJobsLayout({ children }: { children?: ReactNode }) {
  return (
    <PostLayoutProvider>
      <Sheet className='bg-canvas text-ink'>
        <Sidebar className='bg-surface border-r border-border'>
          <BigSidebar />
        </Sidebar>
        <SideContent className='bg-canvas'>
          <MainNavbar />
          <main className='flex-1 min-w-0 w-full max-w-full overflow-x-hidden bg-canvas p-4 sm:p-6 transition-colors duration-200'>
            {children}
          </main>
        </SideContent>
        <SidebarModal>
          <MobileSidebar />
        </SidebarModal>
      </Sheet>
    </PostLayoutProvider>
  );
}
