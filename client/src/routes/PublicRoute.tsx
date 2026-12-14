import HomeNavbar from '@/app/homepage/components/navigation/HomeNavbar';
import { useCurrentUser } from '@/hooks/api';
import { useUserStore } from '@/lib/store/userStore';
import { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

type Props = {
  className?: string;
  children?: ReactNode;
};

export default function PublicRoute({ children }: Props) {
  const { user } = useUserStore();
  const { isLoading } = useCurrentUser();

  if (user) {
    return <Navigate to='/' replace />;
  }

  if (!isLoading && !user) {
    return (
      <div className='relative w-full min-h-screen bg-canvas text-ink transition-colors duration-200'>
        <HomeNavbar
          className='fixed top-0 left-0 w-full z-20 bg-surface/85 backdrop-blur-md border-b border-border'
          isLoggedIn={false}
        />
        <div className='pt-16'>{children ? children : <Outlet />}</div>
      </div>
    );
  }

  return null;
}
