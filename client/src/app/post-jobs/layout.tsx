import { ReactNode } from 'react';
import ProtectedRoute from '@/routes/ProtectedRoute';
import PostJobsLayout from '@/layout/PostJobsLayout';

export default function PostJobsRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute>
      <PostJobsLayout>{children}</PostJobsLayout>
    </ProtectedRoute>
  );
}
