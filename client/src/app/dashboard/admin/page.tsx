import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui';
import { permissions } from '@/config/permissions';
import ProtectedRoute from '@/routes/ProtectedRoute';
import Admin from '@/features/dashboard/pages/Admin';

export default function AdminPage() {
  return (
    <ProtectedRoute allowedPermissions={[permissions.VIEW_ADMIN_DASHBOARD]}>
      <Suspense fallback={<LoadingPage />}>
        <Admin />
      </Suspense>
    </ProtectedRoute>
  );
}
