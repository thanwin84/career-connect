'use client';

import { FiFileText, FiX, FiZap } from 'react-icons/fi';
import { Link, useLocation, useNavigate } from '@/lib/navigation';
import { useUserStore } from '@/lib/store/userStore';
import { useGetResumes } from '@/hooks/api/resume/useResumes';

type Props = {
  activeResumeId: string;
  activeResumeTitle?: string;
};

export default function ResumeMatchBar({
  activeResumeId,
  activeResumeTitle,
}: Props) {
  const isLoggedIn = useUserStore((s) => s.isLoggedIn);
  const { data: resumes = [], isLoading } = useGetResumes(isLoggedIn);
  const { search } = useLocation();
  const navigate = useNavigate();

  if (!isLoggedIn) {
    return null;
  }

  const handleSelectResume = (resumeId: string) => {
    const params = new URLSearchParams(search);
    params.delete('page');
    params.delete('search');
    params.delete('mode');
    if (resumeId) {
      params.set('resumeId', resumeId);
    } else {
      params.delete('resumeId');
    }
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  };

  const handleClearResumeMatch = () => {
    const params = new URLSearchParams(search);
    params.delete('resumeId');
    params.delete('page');
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  };

  const selectedResume = resumes.find((r) => r.id === activeResumeId);
  const displayTitle =
    selectedResume?.title || activeResumeTitle || 'Selected Resume';

  return (
    <div
      className={`mb-6 rounded-2xl border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
        activeResumeId
          ? 'border-emerald-500/30 bg-emerald-500/5'
          : 'border-border bg-surface shadow-sm'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
            activeResumeId
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
              : 'bg-surface-subtle border-border text-ink'
          }`}
        >
          <FiZap className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          {activeResumeId ? (
            <>
              <p className="text-sm font-semibold text-ink truncate">
                Matched to: {displayTitle}
              </p>
              <p className="text-xs text-muted mt-0.5">
                Jobs are ranked by semantic relevance to your resume. Existing
                sidebar filters remain active.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-ink">
                Match with My Resume
              </p>
              <p className="text-xs text-muted mt-0.5">
                Pick one of your saved resumes to discover roles aligned with
                your skills, projects, and experience.
              </p>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isLoading ? (
          <span className="text-xs text-muted">Loading resumes...</span>
        ) : resumes.length === 0 ? (
          <Link
            to="/resume-builder"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors"
          >
            <FiFileText className="w-3.5 h-3.5" />
            Create or Upload Resume
          </Link>
        ) : (
          <>
            <select
              aria-label="Select resume to match jobs"
              value={activeResumeId}
              onChange={(e) => handleSelectResume(e.target.value)}
              className="px-3 py-2 rounded-xl border border-border bg-surface text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-zinc-400 max-w-[220px]"
            >
              <option value="">Choose a saved resume...</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                  {r.isDefault ? ' (Default)' : ''}
                </option>
              ))}
            </select>

            {activeResumeId && (
              <button
                type="button"
                onClick={handleClearResumeMatch}
                aria-label="Exit resume match mode"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium border border-border bg-surface text-muted hover:text-ink hover:bg-surface-subtle transition-colors"
              >
                <FiX className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
