'use client';

import { FormEvent, ReactNode } from 'react';
import { Link, useNavigate } from '@/lib/navigation';
import { motion } from 'motion/react';
import {
  FiArrowRight,
  FiBarChart2,
  FiBell,
  FiBriefcase,
  FiCheckCircle,
  FiCode,
  FiCpu,
  FiLayers,
  FiTrendingUp,
  FiUsers,
} from 'react-icons/fi';
import { SearchBar } from '@/features/find_jobs/components';
import { Logo } from '@/components/ui';
import AuroraGridBackdrop from '@/components/ui/AuroraGridBackdrop';
import CardSpotlight from '@/components/ui/CardSpotlight';
import { useUserStore } from '@/lib/store/userStore';
import {
  JOB_CATEGORIES,
  TRENDING_SEARCHES,
  TRUST_STATS,
} from '@/features/homepage/data/landingData';

type Props = {
  className?: string;
};

const CATEGORY_ICONS: Record<string, ReactNode> = {
  engineering: <FiCode className="w-4 h-4" />,
  'product-design': <FiLayers className="w-4 h-4" />,
  'data-ai': <FiCpu className="w-4 h-4" />,
  operations: <FiTrendingUp className="w-4 h-4" />,
};

export default function HomePage({ className }: Props) {
  const navigate = useNavigate();
  const isLoggedIn = useUserStore((s) => s.isLoggedIn);

  function handleSearchAction(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    const formData = new FormData(e.currentTarget);
    const location = (formData.get('location') as string)?.trim();
    const query = (formData.get('search') as string)?.trim();
    const mode = (formData.get('mode') as string)?.trim();

    if (query) {
      params.set('search', query);
      if (mode === 'semantic' || mode === 'keyword') {
        params.set('mode', mode);
      }
    }
    if (location) params.set('location', location);

    navigate(params.toString() ? `/jobs?${params}` : '/jobs');
  }

  function handleQuickSearch(term: string) {
    const params = new URLSearchParams();
    if (term.toLowerCase() === 'remote') {
      params.append('jobType[]', 'remote');
    } else {
      params.set('search', term);
      params.set('mode', 'semantic');
    }
    navigate(`/jobs?${params}`);
  }

  return (
    <main
      className={`-mx-4 md:-mx-8 bg-canvas text-ink transition-colors duration-200 ${className ?? ''}`}
    >
      {/* SECTION 1: Centered Modern Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <AuroraGridBackdrop interactive />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="text-center space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-success-soft text-success-ink text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-success" />
              12,400+ verified roles hiring this week
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-ink max-w-3xl mx-auto">
                Where great talent meets its{' '}
                <span className="text-primary">next chapter.</span>
              </h1>

              <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl mx-auto">
                Discover curated roles from top hiring teams and manage every
                application, interview, and real-time update from one calm
                workspace.
              </p>
            </div>

            {/* Integrated Search Bar */}
            <div className="max-w-4xl mx-auto text-left pt-2">
              <SearchBar
                action={handleSearchAction}
                className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-lg shadow-black/5 dark:shadow-black/40"
              />
            </div>

            {/* Trending Quick Filters */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-medium text-muted mr-1">
                Popular:
              </span>
              {TRENDING_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleQuickSearch(term)}
                  className="px-3 py-1 rounded-full bg-surface/80 backdrop-blur-sm border border-border text-xs font-medium text-muted hover:text-ink hover:border-primary/50 hover:bg-primary-soft/60 transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: Trust Metrics Strip */}
      <section className="border-b border-border bg-surface/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {TRUST_STATS.map((stat) => (
              <div key={stat.label} className="space-y-1">
                <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm font-medium text-muted">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Browse by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Explore Tracks
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Browse roles by discipline
            </h2>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
          >
            View all categories
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {JOB_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => handleQuickSearch(category.query)}
              className="group relative overflow-hidden text-left p-5 rounded-2xl bg-surface border border-border hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
            >
              <CardSpotlight />
              <div className="relative h-full flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-primary-soft text-primary-ink flex items-center justify-center">
                  {CATEGORY_ICONS[category.id]}
                </span>
                <FiArrowRight className="w-4 h-4 text-subtle group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </div>
              <div className="space-y-1">
                <div className="font-display text-base font-bold text-ink">
                  {category.title}
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  {category.description}
                </p>
              </div>
              <div className="text-xs font-semibold text-primary-ink">
                {category.rolesCount}
              </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 4: Dual Track — For Candidates & For Hiring Teams */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* For Candidates */}
          <div className="group relative overflow-hidden p-6 sm:p-8 rounded-2xl bg-surface border border-border hover:-translate-y-1 hover:shadow-lg transition-all duration-300 flex flex-col justify-between gap-6">
            <CardSpotlight />
            <div className="relative space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-primary-ink text-xs font-semibold">
                <FiBarChart2 className="w-3.5 h-3.5" />
                For Candidates
              </span>
              <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
                Track every application with calm precision
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Ditch scattered spreadsheets. CareerConnect gives you a unified
                dashboard with status analytics, monthly trends, and live
                notifications the moment a hiring team responds.
              </p>
              <ul className="space-y-2.5 pt-1 text-sm text-ink">
                <li className="flex items-center gap-2.5">
                  <FiCheckCircle className="w-4 h-4 text-primary shrink-0" />
                  Visual charts for pending, interview &amp; offer velocity
                </li>
                <li className="flex items-center gap-2.5">
                  <FiBell className="w-4 h-4 text-primary shrink-0" />
                  Instant real-time status notifications across sessions
                </li>
                <li className="flex items-center gap-2.5">
                  <FiBriefcase className="w-4 h-4 text-primary shrink-0" />
                  One-click apply and clean application history
                </li>
              </ul>
            </div>

            <div className="relative">
              <Link
                to={isLoggedIn ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 text-sm font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 dark:focus-visible:ring-zinc-300/30 active:scale-[0.98] transition-all duration-150"
              >
                {isLoggedIn ? 'Open My Dashboard' : 'Create Free Workspace'}
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* For Hiring Teams */}
          <div className="group relative overflow-hidden p-6 sm:p-8 rounded-2xl bg-surface border border-border hover:-translate-y-1 hover:shadow-lg transition-all duration-300 flex flex-col justify-between gap-6">
            <CardSpotlight rgb="34 197 94" />
            <div className="relative space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-soft text-success-ink text-xs font-semibold">
                <FiUsers className="w-3.5 h-3.5" />
                For Hiring Teams
              </span>
              <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
                Post roles and connect with ready talent faster
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Publish detailed vacancies in minutes, manage incoming
                applicants in one structured queue, and keep candidates informed
                with transparent status updates.
              </p>
              <ul className="space-y-2.5 pt-1 text-sm text-ink">
                <li className="flex items-center gap-2.5">
                  <FiCheckCircle className="w-4 h-4 text-success shrink-0" />
                  Fast role publishing with clear salary &amp; work-mode tags
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheckCircle className="w-4 h-4 text-success shrink-0" />
                  Streamlined applicant review and status transitions
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheckCircle className="w-4 h-4 text-success shrink-0" />
                  Automated candidate alerts that boost response rates
                </li>
              </ul>
            </div>

            <div className="relative">
              <Link
                to={isLoggedIn ? '/post-jobs' : '/register'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-subtle hover:bg-border/60 border border-border text-ink text-sm font-semibold transition-colors"
              >
                {isLoggedIn ? 'Post a New Vacancy' : 'Start Hiring Today'}
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Bottom CTA Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-zinc-950 dark:bg-zinc-900 border border-zinc-800 text-zinc-50 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl shadow-black/15">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to find your next role?
            </h2>
            <p className="text-sm sm:text-base text-zinc-400">
              Join thousands of professionals discovering transparent jobs and
              tracking every step on CareerConnect.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/jobs"
              className="px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors"
            >
              Explore Open Roles
            </Link>
            {!isLoggedIn && (
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white font-semibold text-sm hover:bg-white/20 transition-colors"
              >
                Sign Up Free
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 6: Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <Logo size="sm" />
              <p className="text-xs text-muted max-w-xs">
                Clean job discovery and calm application tracking for modern
                careers and hiring teams.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-muted">
              <Link to="/jobs" className="hover:text-ink transition-colors">
                Find Jobs
              </Link>
              <Link
                to={isLoggedIn ? '/dashboard' : '/login'}
                className="hover:text-ink transition-colors"
              >
                Dashboard
              </Link>
              <Link
                to={isLoggedIn ? '/post-jobs' : '/register'}
                className="hover:text-ink transition-colors"
              >
                Post a Job
              </Link>
              <Link to="/login" className="hover:text-ink transition-colors">
                Log In
              </Link>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-subtle">
            <span>© {new Date().getFullYear()} CareerConnect. All rights reserved.</span>
            <span>Built for clear, human hiring.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
