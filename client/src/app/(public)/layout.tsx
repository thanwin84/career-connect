import { ReactNode } from 'react';
import HomePageLayout from '@/layout/HomePageLayout';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <HomePageLayout>{children}</HomePageLayout>;
}
