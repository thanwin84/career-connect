'use client';

import { useLocation, useNavigate } from '@/lib/navigation';

const privatePaths = ['/dashboard', '/post-jobs', '/posted-jobs'];

export const usePostLogoutRedirect = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const redirectIfNeeded = () => {
    const isPrivatePath = privatePaths.some((path) =>
      location.pathname.includes(path)
    );
    if (isPrivatePath) {
      navigate('/', { replace: true });
    }
  };

  return redirectIfNeeded;
};
