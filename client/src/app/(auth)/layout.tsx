import { ReactNode } from 'react';
import PublicRoute from '@/routes/PublicRoute';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <PublicRoute>{children}</PublicRoute>;
}
