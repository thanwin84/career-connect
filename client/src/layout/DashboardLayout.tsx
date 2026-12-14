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
        <div className='bg-canvas min-h-screen transition-colors duration-200'>
          <Outlet />
        </div>
      </SideContent>
      <SidebarModal>
        <SmallSidebar />
      </SidebarModal>
    </Sheet>
  );
}
