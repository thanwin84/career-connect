import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui';
import FindJobs from '@/features/find_jobs/pages/FindJobs';
import { JobListResponse } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Find Jobs',
  description:
    'Search and filter verified full-time, remote, hybrid, and internship opportunities on Career Connect.',
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function buildQueryString(
  rawParams: Record<string, string | string[] | undefined>
): string {
  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(rawParams)) {
    if (Array.isArray(val)) {
      val.forEach((v) => {
        if (v !== undefined) qs.append(key, v);
      });
    } else if (val !== undefined) {
      qs.set(key, val);
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

async function fetchInitialJobs(
  queryString: string
): Promise<JobListResponse | undefined> {
  const apiBase =
    process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:5100/api/v1';
  try {
    const res = await fetch(`${apiBase}/jobs/all-jobs${queryString}`, {
      cache: 'no-store',
    });
    if (!res.ok) return undefined;
    return (await res.json()) as JobListResponse;
  } catch {
    return undefined;
  }
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const resolved = await searchParams;
  const queryString = buildQueryString(resolved);
  const initialData = await fetchInitialJobs(queryString);

  return (
    <Suspense fallback={<LoadingPage />}>
      <FindJobs initialData={initialData} initialSearch={queryString} />
    </Suspense>
  );
}
