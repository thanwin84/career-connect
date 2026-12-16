import {
  BigSidebar,
  Navbar,
  SmallSidebar,
} from '@/app/dashboard/components/navigation';
import {
  Sidebar,
  Sheet,
  SideContent,
  SidebarModal,
} from '@/components/ui/sheet';
import { Outlet } from 'react-router-dom';

export default function DashboardLayout() {
  return (
    <Sheet className='bg-canvas text-ink'>
      <Sidebar className='bg-surface border-r border-border'>
        <BigSidebar />
      </Sidebar>
      <SideContent className='bg-canvas'>
        <Navbar />
        <main className='flex-1 min-w-0 w-full max-w-full overflow-x-hidden bg-canvas transition-colors duration-200'>
          <Outlet />
        </main>
      </SideContent>
      <SidebarModal>
        <SmallSidebar />
      </SidebarModal>
    </Sheet>
  );
}
