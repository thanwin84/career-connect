'use client';

import { useUserStore } from '@/lib/store/userStore';
import ResumeDashboard from './ResumeDashboard';
import ResumeBuilderLanding from './ResumeBuilderLanding';

export default function ResumeBuilderHome() {
  const isLoggedIn = useUserStore((s) => s.isLoggedIn);

  if (!isLoggedIn) {
    return <ResumeBuilderLanding />;
  }

  return <ResumeDashboard />;
}
