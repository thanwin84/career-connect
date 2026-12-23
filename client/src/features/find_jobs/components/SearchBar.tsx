'use client';

import { FormEvent, useEffect, useState } from 'react';
import { FiMapPin, FiSearch, FiZap } from 'react-icons/fi';
import { useLocation, useNavigate } from '@/lib/navigation';

type SearchMode = 'semantic' | 'keyword';

type Props = {
  className?: string;
  defaultSearch?: string;
  defaultLocation?: string;
  action?: (e: FormEvent<HTMLFormElement>) => void;
};

export default function SearchBar({
  className,
  defaultSearch,
  defaultLocation,
  action,
}: Props) {
  const navigate = useNavigate();
  const { search } = useLocation();

  const urlMode = new URLSearchParams(search).get('mode');
  const [mode, setMode] = useState<SearchMode>(
    urlMode === 'keyword' ? 'keyword' : 'semantic'
  );

  useEffect(() => {
    const current = new URLSearchParams(search).get('mode');
    setMode(current === 'keyword' ? 'keyword' : 'semantic');
  }, [search]);

  const handleModeChange = (nextMode: SearchMode) => {
    setMode(nextMode);
    if (action) return;
    const params = new URLSearchParams(search);
    if (params.get('search')) {
      params.set('mode', nextMode);
      params.delete('page');
      navigate(`/jobs?${params.toString()}`);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (action) {
      action(e);
      return;
    }
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params = new URLSearchParams(search);
    const query = ((formData.get('search') as string) || '').trim();
    const loc = ((formData.get('location') as string) || '').trim();

    params.delete('search');
    params.delete('location');
    params.delete('page');
    params.delete('mode');
    if (query) {
      params.delete('resumeId');
      params.set('search', query);
      params.set('mode', mode);
    }
    if (loc) params.set('location', loc);

    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl bg-surface border border-border shadow-sm p-3 sm:p-4 ${className ?? ''}`}
    >
      <input type="hidden" name="mode" value={mode} />
      <div className="flex flex-col md:flex-row gap-2.5">
        {/* Search Query Input */}
        <div className="relative flex-1">
          <FiSearch className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            name="search"
            type="search"
            defaultValue={defaultSearch}
            key={`search-${defaultSearch ?? ''}`}
            placeholder={
              mode === 'semantic'
                ? 'Describe your ideal role (e.g. Node.js backend engineer building APIs)'
                : 'Job title, skill, or company name'
            }
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400"
          />
        </div>

        {/* Location Input */}
        <div className="relative md:w-64 lg:w-72">
          <FiMapPin className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            name="location"
            type="search"
            defaultValue={defaultLocation}
            key={`location-${defaultLocation ?? ''}`}
            placeholder="City or country"
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity shrink-0"
        >
          <FiSearch className="w-4 h-4" />
          Search
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mt-3 pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Search mode"
          className="inline-flex items-center p-0.5 rounded-lg bg-surface-subtle border border-border"
        >
          <button
            type="button"
            onClick={() => handleModeChange('semantic')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              mode === 'semantic'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            <FiZap className="w-3.5 h-3.5" />
            AI Smart Search
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('keyword')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              mode === 'keyword'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            <FiSearch className="w-3.5 h-3.5" />
            Keyword
          </button>
        </div>

        <p className="text-xs text-muted">
          {mode === 'semantic'
            ? 'Understands skills, roles, and intent — even without exact keywords.'
            : 'Matches exact keywords in job title, company, and description.'}
        </p>
      </div>
    </form>
  );
}
