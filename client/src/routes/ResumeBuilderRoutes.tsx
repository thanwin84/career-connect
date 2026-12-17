import { LoadingPage } from '@/components/ui';
import HomePageLayout from '@/layout/HomePageLayout';
import { lazy, Suspense } from 'react';
import { Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

const ResumeBuilderHome = lazy(
  () => import('@/app/resumes/pages/ResumeBuilderHome')
);
const ResumeEditor = lazy(() => import('@/app/resumes/pages/ResumeEditor'));

const ResumeBuilderRoutes = (
  <>
    <Route path="/resume-builder" element={<HomePageLayout />}>
      <Route
        index
        element={
          <Suspense fallback={<LoadingPage />}>
            <ResumeBuilderHome />
          </Suspense>
        }
      />
    </Route>

    <Route element={<ProtectedRoute />}>
      <Route
        path="/resume-builder/:resumeId/edit"
        element={
          <Suspense fallback={<LoadingPage />}>
            <ResumeEditor />
          </Suspense>
        }
      />
    </Route>
  </>
);

export default ResumeBuilderRoutes;
