import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui';
import EmailConfirmation from '@/views/EmailConfirmation';

export default function EmailConfirmationPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <EmailConfirmation />
    </Suspense>
  );
}
