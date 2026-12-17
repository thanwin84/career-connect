import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui';
import MyJob from '@/features/dashboard/pages/MyJob';

export default function MyJobsPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <MyJob />
    </Suspense>
  );
}
