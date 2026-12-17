import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui';
import PostedJobs from '@/features/manage-job-post/pages/PostedJobs';

export default function PostedJobsPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <PostedJobs />
    </Suspense>
  );
}
