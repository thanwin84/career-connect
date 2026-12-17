import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui';
import HomePage from '@/features/homepage/pages/HomePage';

export const metadata: Metadata = {
  title: 'Career Connect — Where Great Talent Meets Its Next Chapter',
  description:
    'Discover curated roles from top hiring teams, build Bangladeshi & ATS-friendly resumes, and manage every job application from one calm workspace.',
};

export default function Home() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <HomePage />
    </Suspense>
  );
}
