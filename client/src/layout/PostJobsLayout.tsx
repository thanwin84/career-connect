import BigSidebar from '@/app/manage-job-post/components/navigation/BigSidebar';
import MainNavbar from '@/app/manage-job-post/components/navigation/MainNavbar';
import MobileSidebar from '@/app/manage-job-post/components/navigation/MobileSideBar';
import { PostLayoutProvider } from '@/app/manage-job-post/context/postLayoutContext';
import {
  Sheet,
  Sidebar,
  SidebarModal,
  SideContent,
} from '@/components/ui/sheet';
import { Outlet } from 'react-router-dom';

export default function PostJobsLayout() {
  return (
    <PostLayoutProvider>
      <Sheet className='bg-canvas text-ink'>
        <Sidebar className='bg-surface border-r border-border'>
          <BigSidebar />
        </Sidebar>
        <SideContent className='bg-canvas'>
          <MainNavbar />
          <main className='flex-1 min-w-0 w-full max-w-full overflow-x-hidden bg-canvas p-4 sm:p-6 transition-colors duration-200'>
            <Outlet />
          </main>
        </SideContent>
        <SidebarModal>
          <MobileSidebar />
        </SidebarModal>
      </Sheet>
    </PostLayoutProvider>
  );
}
