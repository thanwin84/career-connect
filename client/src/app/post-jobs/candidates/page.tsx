import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui';
import Candidate from '@/features/manage-job-post/pages/Candidate';

export default function CandidatesPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <Candidate />
    </Suspense>
  );
}
