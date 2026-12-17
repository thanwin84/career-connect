'use client';

import { ReactNode, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useUserStore } from '@/lib/store/userStore';
import { useCurrentUser } from '@/hooks/api';
import { LoadingPage } from '@/components/ui';

type Props = {
  className?: string;
  children?: ReactNode;
  allowedPermissions?: string[];
  redirectTo?: string;
};

export default function ProtectedRoute({
  children,
  allowedPermissions,
  redirectTo = '/',
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const userStore = useUserStore();
  const { isLoading } = useCurrentUser();

  const isUnauthorized =
    !isLoading &&
    userStore.isLoggedIn &&
    Boolean(allowedPermissions) &&
    !allowedPermissions!.some((item) => userStore.permissions.includes(item));

  useEffect(() => {
    if (!isLoading && !userStore.isLoggedIn) {
      const target = pathname
        ? `/login?from=${encodeURIComponent(pathname)}`
        : '/login';
      router.replace(target);
    } else if (isUnauthorized) {
      router.replace(redirectTo);
    }
  }, [isLoading, userStore.isLoggedIn, isUnauthorized, pathname, redirectTo, router]);

  if (isLoading || !userStore.isLoggedIn || isUnauthorized) {
    return <LoadingPage />;
  }

  return <>{children}</>;
}
