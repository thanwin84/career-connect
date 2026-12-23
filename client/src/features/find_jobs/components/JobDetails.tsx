'use client';

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { useNavigate } from '@/lib/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FiAlertCircle,
  FiArrowLeft,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiDollarSign,
  FiInfo,
  FiMapPin,
  FiTrendingUp,
  FiUsers,
  FiZap,
} from 'react-icons/fi';
import RichTextContent from '@/components/ui/RichTextContent';
import { useCreateJobApplication } from '@/hooks/api';
import { useGetResumes } from '@/hooks/api/resume/useResumes';
import {
  fetchAppliedJobIdListRequest,
  getJobFitExplanationRequest,
} from '@/lib/api';
import { useUserStore } from '@/lib/store/userStore';
import { Job, MatchLabel } from '@/lib/types';
import { useFindJobsContext } from '../pages/FindJobs';
import ApplyWithResumeModal from './ApplyWithResumeModal';

type Props = {
  className?: string;
};

const formatLabel = (val?: string) =>
  (val || '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const getMatchBadgeStyles = (label?: MatchLabel): string => {
  if (label === 'Strong Match') {
    return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25';
  }
  if (label === 'Good Match') {
    return 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25';
  }
  return 'bg-surface-subtle text-muted border-border';
};

export default function JobDetails({ className = '' }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useUserStore((s) => s.user);
  const isLoggedIn = Boolean(user?._id);
  const {
    currentJobDetails,
    toggleOpenDetails,
    activeResumeId,
    autoExplainFit,
  } = useFindJobsContext();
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
    matchLabel,
  } = job;

  const { data: resumes = [] } = useGetResumes(isLoggedIn);
  const [selectedResumeId, setSelectedResumeId] = useState<string>(
    activeResumeId || ''
  );
  const [explainRequested, setExplainRequested] = useState<boolean>(
    Boolean(autoExplainFit && activeResumeId)
  );

  useEffect(() => {
    const defaultResumeId =
      activeResumeId ||
      resumes.find((r) => r.isDefault)?.id ||
      resumes[0]?.id ||
      '';
    setSelectedResumeId(defaultResumeId);
    setExplainRequested(Boolean(autoExplainFit && defaultResumeId));
  }, [jobId, activeResumeId, autoExplainFit, resumes]);

  const {
    data: fitResponse,
    isLoading: isExplaining,
    isError: isExplainError,
    refetch: refetchExplanation,
  } = useQuery({
    queryKey: ['job-fit-explanation', jobId, selectedResumeId],
    queryFn: () =>
      getJobFitExplanationRequest({
        jobId,
        resumeId: selectedResumeId,
      }),
    enabled: Boolean(isLoggedIn && selectedResumeId && explainRequested),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const explanation = fitResponse?.data?.explanation;

  const { data: appliedIds = [] } = useQuery({
    queryKey: ['appliedJobIds'],
    queryFn: async () => {
      const res = await fetchAppliedJobIdListRequest();
      return res.data?.ids ?? [];
    },
    enabled: isLoggedIn,
  });

  const { createJobApplication, isPending } = useCreateJobApplication();
  const [justAppliedJobIds, setJustAppliedJobIds] = useState<string[]>([]);

  const isApplied =
    appliedIds.includes(jobId) || justAppliedJobIds.includes(jobId);

  const handleOpenApply = () => {
    if (!isLoggedIn) {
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
                <span
                  title="Estimated relevance based on semantic similarity and skill overlap (not a hiring probability)."
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getMatchBadgeStyles(matchLabel)}`}
                >
                  {matchLabel
                    ? `${matchScore}% — ${matchLabel}`
                    : `${matchScore}% relevance`}
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-muted mt-1">
              {company?.name}
            </p>
          </div>
        </div>

        {/* AI Fit Breakdown Panel (Logged-in candidates with saved resumes) */}
        {isLoggedIn && resumes.length > 0 && (
          <div className="rounded-2xl border border-border bg-surface-subtle/40 overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex flex-wrap items-center justify-between gap-2 bg-surface">
              <div className="flex items-center gap-2">
                <FiZap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-sm font-semibold text-ink">
                  AI Fit Breakdown
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Resume for fit explanation"
                  value={selectedResumeId}
                  onChange={(e) => {
                    setSelectedResumeId(e.target.value);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-border bg-surface text-xs text-ink max-w-[170px]"
                >
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
                {!explainRequested && (
                  <button
                    type="button"
                    disabled={!selectedResumeId}
                    onClick={() => setExplainRequested(true)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50"
                  >
                    <FiZap className="w-3 h-3" />
                    Explain Match
                  </button>
                )}
              </div>
            </div>

            <div className="p-4">
              {!explainRequested ? (
                <p className="text-xs text-muted">
                  Click <strong className="text-ink">Explain Match</strong> to
                  see how your selected resume aligns with this role, including
                  matched skills, missing skills, and an actionable tip.
                </p>
              ) : isExplaining ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-3.5 bg-surface-subtle rounded w-5/6" />
                  <div className="h-3.5 bg-surface-subtle rounded w-2/3" />
                  <div className="flex gap-2 pt-1">
                    <div className="h-6 bg-surface-subtle rounded-full w-20" />
                    <div className="h-6 bg-surface-subtle rounded-full w-24" />
                    <div className="h-6 bg-surface-subtle rounded-full w-16" />
                  </div>
                </div>
              ) : isExplainError ? (
                <div className="flex items-center justify-between gap-2 text-xs text-red-600 dark:text-red-400">
                  <span className="inline-flex items-center gap-1.5">
                    <FiAlertCircle className="w-4 h-4 shrink-0" />
                    Could not generate fit breakdown right now.
                  </span>
                  <button
                    type="button"
                    onClick={() => refetchExplanation()}
                    className="font-semibold underline underline-offset-4"
                  >
                    Retry
                  </button>
                </div>
              ) : explanation ? (
                <div className="space-y-4">
                  {/* Match Summary */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
                      Match Summary
                    </p>
                    <p className="text-sm text-ink leading-relaxed">
                      {explanation.summary}
                    </p>
                  </div>

                  {/* Matched Skills */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-1.5">
                      Matched Skills
                    </p>
                    {explanation.matchedSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {explanation.matchedSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted">
                        No direct skill overlap explicitly listed.
                      </p>
                    )}
                  </div>

                  {/* Missing Skills */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-1.5">
                      Missing Skills
                    </p>
                    {explanation.missingSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {explanation.missingSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted">
                        No major technical skill gaps identified from the job
                        posting.
                      </p>
                    )}
                  </div>

                  {/* Improvement Tip */}
                  <div className="rounded-xl border border-border bg-surface p-3 flex items-start gap-2.5">
                    <FiInfo className="w-4 h-4 text-ink mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Improvement Tip
                      </p>
                      <p className="text-xs text-ink mt-0.5 leading-relaxed">
                        {explanation.improvementTip}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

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
