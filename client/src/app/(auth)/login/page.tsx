import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui';
import Login from '@/features/auth/pages/Login';

export const metadata: Metadata = {
  title: 'Sign In',
};

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <Login />
    </Suspense>
  );
}
