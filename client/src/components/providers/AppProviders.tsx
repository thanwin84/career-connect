'use client';

import { ReactNode, useState } from 'react';
import { enableMapSet } from 'immer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthBroadcast from '@/auth/AuthBroadCast';
import { useNotification } from '@/features/notifications/hooks/useNotification';

enableMapSet();

function NotificationBridge() {
  useNotification();
  return null;
}

export default function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <NotificationBridge />
      {children}
      <AuthBroadcast />
      <ToastContainer position="top-center" />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
