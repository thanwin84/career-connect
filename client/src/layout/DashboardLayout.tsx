'use client';

import { ReactNode } from 'react';
import {
  BigSidebar,
  Navbar,
  SmallSidebar,
} from '@/features/dashboard/components/navigation';
import {
  Sidebar,
  Sheet,
  SideContent,
  SidebarModal,
} from '@/components/ui/sheet';

export default function DashboardLayout({
  children,
}: {
  children?: ReactNode;
}) {
  return (
    <Sheet className='bg-canvas text-ink'>
      <Sidebar className='bg-surface border-r border-border'>
        <BigSidebar />
      </Sidebar>
      <SideContent className='bg-canvas'>
        <Navbar />
        <main className='flex-1 min-w-0 w-full max-w-full overflow-x-hidden bg-canvas transition-colors duration-200'>
          {children}
        </main>
      </SideContent>
      <SidebarModal>
        <SmallSidebar />
      </SidebarModal>
    </Sheet>
  );
}
