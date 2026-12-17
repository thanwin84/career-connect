import { ReactNode } from 'react';
import ProtectedRoute from '@/routes/ProtectedRoute';
import DashboardLayout from '@/layout/DashboardLayout';

export default function DashboardRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
}
