'use client';

import {
  FiArrowRight,
  FiBriefcase,
  FiClock,
  FiDollarSign,
  FiMapPin,
  FiUsers,
  FiZap,
} from 'react-icons/fi';
import { Job, MatchLabel } from '@/lib/types';
import { formatDate } from '@/utils';
import { useFindJobsContext } from '../pages/FindJobs';

type Props = {
  className?: string;
  job: Job;
};

const stripHtml = (html: string): string =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();

const formatLabel = (val?: string) =>
  (val || '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatSalary = (min?: number, max?: number) => {
  if (!min && !max) return null;
  const fmt = (n: number) => n.toLocaleString();
  if (min && max) return `$${fmt(min)} – $${fmt(max)}`;
  if (min) return `From $${fmt(min)}`;
  return `Up to $${fmt(max || 0)}`;
};

const getMatchBadgeStyles = (label?: MatchLabel): string => {
  if (label === 'Strong Match') {
    return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25';
  }
  if (label === 'Good Match') {
    return 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25';
  }
  return 'bg-surface-subtle text-muted border-border';
};

export default function JobCard({ className = '', job }: Props) {
  const { currentJobDetails, openJobDetails, activeResumeId } =
    useFindJobsContext();

  const isSelected = job._id === currentJobDetails?._id;
  const date = formatDate(job.createdAt.toString());
  const salaryText = formatSalary(job.salary?.min, job.salary?.max);
  const snippet = job.description ? stripHtml(job.description) : '';
  const companyInitial = (job.company?.name || 'C').slice(0, 1).toUpperCase();

  return (
    <article
      role="listitem"
      onClick={() => openJobDetails(job)}
      aria-labelledby={`job-title-${job._id}`}
      className={`group rounded-2xl border bg-surface p-5 transition-all cursor-pointer ${
        isSelected
          ? 'border-zinc-900 dark:border-zinc-100 ring-1 ring-zinc-900 dark:ring-zinc-100 shadow-md'
          : 'border-border hover:border-zinc-400 dark:hover:border-zinc-500 hover:shadow-md'
      } ${className}`}
    >
      {/* Top Row: Company Avatar + Title + Match Badge */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-bold text-base flex items-center justify-center shrink-0">
            {companyInitial}
          </div>
          <div className="min-w-0">
            <h2
              id={`job-title-${job._id}`}
              className="text-base font-semibold text-ink group-hover:underline underline-offset-4 leading-snug"
            >
              {job.position}
            </h2>
            <p className="text-sm text-muted font-medium mt-0.5 truncate">
              {job.company?.name}
            </p>
          </div>
        </div>

        {typeof job.matchScore === 'number' && (
          <span
            title="Estimated relevance based on semantic similarity and skill overlap (not a hiring probability)."
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${getMatchBadgeStyles(job.matchLabel)}`}
          >
            {job.matchLabel
              ? `${job.matchScore}% — ${job.matchLabel}`
              : `${job.matchScore}% relevance`}
          </span>
        )}
      </div>

      {/* Description Snippet */}
      {snippet && (
        <p className="mt-3 text-sm text-muted line-clamp-2 leading-relaxed">
          {snippet}
        </p>
      )}

      {/* Metadata Pills */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        {job.jobType && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-subtle border border-border text-ink font-medium">
            <FiBriefcase className="w-3.5 h-3.5 text-muted" />
            {formatLabel(job.jobType)}
          </span>
        )}
        {job.experianceLevel && (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-surface-subtle border border-border text-ink font-medium">
            {formatLabel(job.experianceLevel)}
          </span>
        )}
        {job.jobLocation && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-subtle border border-border text-muted">
            <FiMapPin className="w-3.5 h-3.5" />
            {job.jobLocation.city}, {job.jobLocation.country}
          </span>
        )}
        {salaryText && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-subtle border border-border text-ink font-medium">
            <FiDollarSign className="w-3.5 h-3.5 text-muted" />
            {salaryText.replace(/^\$/, '')}
          </span>
        )}
        {job.openRoles > 0 && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-subtle border border-border text-muted">
            <FiUsers className="w-3.5 h-3.5" />
            {job.openRoles} {job.openRoles === 1 ? 'opening' : 'openings'}
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3.5 border-t border-border/80 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <FiClock className="w-3.5 h-3.5" />
          Posted {date}
        </span>

        <div className="flex items-center gap-3">
          {activeResumeId && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openJobDetails(job, { autoExplain: true });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
            >
              <FiZap className="w-3.5 h-3.5" />
              Explain Match
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openJobDetails(job);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink group-hover:translate-x-0.5 transition-transform"
          >
            View Details
            <FiArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
