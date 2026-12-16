import Candidate from '@/app/manage-job-post/pages/Candidate';
import Interviews from '@/app/manage-job-post/pages/Interviews';
import PostedJobs, {
  loader as postedJobsLoader,
} from '@/app/manage-job-post/pages/PostedJobs';
import PostJobsLayout from '@/layout/PostJobsLayout';
import { LoadingPage } from '@/components/ui';
import Error from '@/pages/Error';
import { lazy, Suspense } from 'react';
import { Route } from 'react-router-dom';
import AddJob, {
  loader as addJobLoader,
} from '../app/manage-job-post/pages/AddJob';
import ProtectedRoute from './ProtectedRoute';
import { action as deleteJobAction } from '@/app/manage-job-post/pages/DeleteJob';

const EditJob = lazy(() => import('@/app/manage-job-post/pages/EditJob'));

const PostJobsRoutes = (
  <Route element={<ProtectedRoute />} errorElement={<Error />}>
    <Route path='post-jobs' element={<PostJobsLayout />} errorElement={<Error />}>
      <Route index element={<AddJob />} loader={addJobLoader} />
      <Route path='jobs' element={<PostedJobs />} loader={postedJobsLoader} />
      <Route
        path='edit/:jobId'
        element={
          <Suspense fallback={<LoadingPage />}>
            <EditJob />
          </Suspense>
        }
        loader={async (args) => {
          const { loader } = await import(
            '../app/manage-job-post/pages/EditJob'
          );
          return loader(args);
        }}
      />
      <Route path='candidates' element={<Candidate />} />
      <Route path='interviews' element={<Interviews />} />
      <Route path='delete-job/:id' action={deleteJobAction} />
    </Route>
  </Route>
);

export default PostJobsRoutes;
