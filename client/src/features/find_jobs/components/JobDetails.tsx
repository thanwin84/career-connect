'use client';

import { useState } from 'react';
import dayjs from 'dayjs';
import { useNavigate } from '@/lib/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FiArrowLeft,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiDollarSign,
  FiMapPin,
  FiTrendingUp,
  FiUsers,
} from 'react-icons/fi';
import RichTextContent from '@/components/ui/RichTextContent';
import { useCreateJobApplication } from '@/hooks/api';
import { fetchAppliedJobIdListRequest } from '@/lib/api';
import { useUserStore } from '@/lib/store/userStore';
import { Job } from '@/lib/types';
import { useFindJobsContext } from '../pages/FindJobs';
import ApplyWithResumeModal from './ApplyWithResumeModal';

type Props = {
  className?: string;
};

const formatLabel = (val?: string) =>
  (val || '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function JobDetails({ className = '' }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useUserStore((s) => s.user);
  const { currentJobDetails, toggleOpenDetails } = useFindJobsContext();
  const [applyModalOpen, setApplyModalOpen] = useState(false);

  const job = currentJobDetails as Job;
  const {
    _id: jobId,
    company,
    position,
    description,
    jobType,
    jobLocation,
    salary,
    experianceLevel,
    openRoles,
    applicationDeadline,
    matchScore,
  } = job;

  const { data: appliedIds = [] } = useQuery({
    queryKey: ['appliedJobIds'],
    queryFn: async () => {
      const res = await fetchAppliedJobIdListRequest();
      return res.data?.ids ?? [];
    },
    enabled: Boolean(user?._id),
  });

  const { createJobApplication, isPending } = useCreateJobApplication();
  const [justAppliedJobIds, setJustAppliedJobIds] = useState<string[]>([]);

  const isApplied =
    appliedIds.includes(jobId) || justAppliedJobIds.includes(jobId);

  const handleOpenApply = () => {
    if (!user?._id) {
      navigate('/login');
      return;
    }
    setApplyModalOpen(true);
  };

  const handleConfirmApply = async (resumeId?: string) => {
    try {
      await createJobApplication({
        jobId,
        ...(resumeId ? { resumeId } : {}),
      });
      setJustAppliedJobIds((prev) =>
        prev.includes(jobId) ? prev : [...prev, jobId]
      );
      queryClient.invalidateQueries({ queryKey: ['appliedJobIds'] });
      setApplyModalOpen(false);
    } catch {
      // Error toast is handled inside useCreateJobApplication
    }
  };

  const companyInitial = (company?.name || 'C').slice(0, 1).toUpperCase();

  return (
    <section
      className={`w-full min-h-full bg-surface text-ink flex flex-col ${className}`}
    >
      {/* Sticky Top Action Bar */}
      <div className="sticky top-0 z-10 px-5 py-3.5 bg-surface/95 backdrop-blur-sm border-b border-border flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={toggleOpenDetails}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to jobs
        </button>

        {isApplied ? (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
            <FiCheckCircle className="w-3.5 h-3.5" />
            Applied
          </span>
        ) : (
          <button
            type="button"
            disabled={isPending}
            onClick={handleOpenApply}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isPending ? 'Submitting...' : 'Apply Now'}
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="p-5 sm:p-6 space-y-6 flex-1">
        {/* Title & Company */}
        <div className="flex items-start gap-4">
          <div className="w-13 h-13 rounded-2xl bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-bold text-xl flex items-center justify-center shrink-0">
            {companyInitial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-ink leading-snug">
                {position}
              </h2>
              {typeof matchScore === 'number' && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  {matchScore}% match
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-muted mt-1">
              {company?.name}
            </p>
          </div>
        </div>

        {/* Key Facts Grid */}
        <div className="grid grid-cols-2 gap-3">
          <MetaTile
            icon={<FiBriefcase className="w-4 h-4" />}
            label="Job Type"
            value={formatLabel(jobType)}
          />
          <MetaTile
            icon={<FiTrendingUp className="w-4 h-4" />}
            label="Experience"
            value={formatLabel(experianceLevel)}
          />
          <MetaTile
            icon={<FiMapPin className="w-4 h-4" />}
            label="Location"
            value={`${jobLocation.city}, ${jobLocation.country}`}
          />
          <MetaTile
            icon={<FiDollarSign className="w-4 h-4" />}
            label="Salary Range"
            value={`$${salary.min.toLocaleString()} – $${salary.max.toLocaleString()}`}
          />
          {openRoles > 0 && (
            <MetaTile
              icon={<FiUsers className="w-4 h-4" />}
              label="Open Roles"
              value={`${openRoles} ${openRoles === 1 ? 'position' : 'positions'}`}
            />
          )}
          {applicationDeadline && (
            <MetaTile
              icon={<FiCalendar className="w-4 h-4" />}
              label="Deadline"
              value={dayjs(applicationDeadline).format('MMM D, YYYY')}
            />
          )}
        </div>

        {/* Job Description */}
        <div className="pt-2 border-t border-border">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted mb-3">
            Job Description
          </h3>
          <div className="text-sm text-ink leading-relaxed">
            <RichTextContent html={description} />
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="pt-4 border-t border-border flex justify-end">
          {isApplied ? (
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              <FiCheckCircle className="w-4 h-4" />
              Application Submitted
            </span>
          ) : (
            <button
              type="button"
              disabled={isPending}
              onClick={handleOpenApply}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {isPending ? 'Submitting...' : 'Apply with Resume'}
            </button>
          )}
        </div>
      </div>

      <ApplyWithResumeModal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        job={job}
        isSubmitting={isPending}
        onConfirmApply={handleConfirmApply}
      />
    </section>
  );
}

function MetaTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface-subtle/50 p-3 flex items-start gap-2.5">
      <span className="text-muted mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
          {label}
        </p>
        <p className="text-sm font-semibold text-ink truncate mt-0.5">
          {value}
        </p>
      </div>
    </div>
  );
}
