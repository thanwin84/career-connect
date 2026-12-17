'use client';

import { Link } from '@/lib/navigation';

type Props = {
  error?: Error & { digest?: string };
  reset?: () => void;
};

export default function ErrorPage({ error, reset }: Props) {
  return (
    <section className="min-h-screen flex items-center justify-center bg-canvas text-ink px-4">
      <div className="max-w-md text-center space-y-4">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="text-sm text-muted">
          {error?.message || 'An unexpected error occurred. Please try again.'}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          {reset && (
            <button
              type="button"
              onClick={reset}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              Try Again
            </button>
          )}
          <Link
            to="/"
            className="px-4 py-2 rounded-lg text-sm font-medium border border-border text-ink hover:bg-surface-subtle"
          >
            Back Home
          </Link>
        </div>
      </div>
    </section>
  );
}
