import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui';
import VerifyEmail from '@/views/VerifyEmail';

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <VerifyEmail />
    </Suspense>
  );
}
