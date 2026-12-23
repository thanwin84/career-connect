'use client';

import { useState } from 'react';
import { useNavigate } from '@/lib/navigation';
import dayjs from 'dayjs';
import {
  FiBriefcase,
  FiCheck,
  FiCopy,
  FiDownload,
  FiEdit2,
  FiEye,
  FiFileText,
  FiPlus,
  FiStar,
  FiTrash2,
  FiUpload,
  FiUserCheck,
  FiX,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import {
  Resume,
  RESUME_TEMPLATE_LIST,
  ResumeTemplateId,
} from '@/lib/types';
import {
  useCreateResume,
  useDeleteResume,
  useDuplicateResume,
  useGetResumes,
  useUpdateResume,
} from '@/hooks/api/resume/useResumes';
import ResumeTemplateRenderer from '@/features/resumes/components/templates/ResumeTemplateRenderer';
import ResumePreviewModal from '@/features/resumes/components/preview/ResumePreviewModal';
import UploadResumeModal from '@/features/resumes/components/UploadResumeModal';
import { getTemplateBadgeLabel } from '@/features/resumes/utils/resumeHelpers';

export default function ResumeDashboard() {
  const navigate = useNavigate();
  const { data: resumes = [], isLoading } = useGetResumes();
  const createMutation = useCreateResume();
  const updateMutation = useUpdateResume();
  const duplicateMutation = useDuplicateResume();
  const deleteMutation = useDeleteResume();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [createSource, setCreateSource] = useState<'profile' | 'blank'>(
    'profile'
  );
  const [createTemplate, setCreateTemplate] =
    useState<ResumeTemplateId>('traditional_bd');
  const [createTitle, setCreateTitle] = useState('');

  const [previewResume, setPreviewResume] = useState<Resume | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Resume | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const openCreateModal = (source: 'profile' | 'blank') => {
    setCreateSource(source);
    setCreateTitle('');
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createMutation.mutateAsync({
      source: createSource,
      templateId: createTemplate,
      title: createTitle.trim() || undefined,
    });
    setCreateModalOpen(false);
    navigate(`/resume-builder/${res.data.resume.id}/edit`);
  };

  const handleStartRename = (resume: Resume) => {
    setRenamingId(resume.id);
    setRenameValue(resume.title);
  };

  const handleConfirmRename = async (resumeId: string) => {
    const trimmed = renameValue.trim();
    if (!trimmed) {
      setRenamingId(null);
      return;
    }
    await updateMutation.mutateAsync({
      resumeId,
      data: { title: trimmed },
    });
    setRenamingId(null);
  };

  const handleSetDefault = async (resume: Resume) => {
    if (resume.isDefault) return;
    await updateMutation.mutateAsync({
      resumeId: resume.id,
      data: { isDefault: true },
    });
  };

  const handleDownloadPdf = async (resume: Resume) => {
    try {
      setDownloadingId(resume.id);
      const { exportResumeToPdf } = await import(
        '@/features/resumes/pdf/exportResumeToPdf'
      );
      await exportResumeToPdf(resume);
    } catch (err) {
      console.error('PDF export failed:', err);
      toast.error('Failed to export PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Resumes</h1>
          <p className="text-sm text-muted mt-0.5">
            Create, edit, and export A4 PDF resumes for your job applications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openCreateModal('profile')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity"
          >
            <FiUserCheck className="w-4 h-4" />
            New from Profile
          </button>
          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors"
          >
            <FiUpload className="w-4 h-4" />
            Upload Resume
          </button>
          <button
            type="button"
            onClick={() => openCreateModal('blank')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors"
          >
            <FiPlus className="w-4 h-4" />
            Blank Resume
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-6">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-surface overflow-hidden animate-pulse"
            >
              <div className="h-56 bg-surface-subtle" />
              <div className="p-4 space-y-3">
                <div className="h-5 bg-surface-subtle rounded w-2/3" />
                <div className="h-4 bg-surface-subtle rounded w-1/2" />
                <div className="h-9 bg-surface-subtle rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : resumes.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-surface p-10 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-surface-subtle border border-border flex items-center justify-center mx-auto mb-4 text-ink">
            <FiFileText className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-ink">
            Create your first Career Connect resume
          </h2>
          <p className="text-sm text-muted mt-1.5 max-w-md mx-auto">
            Import your existing Career Connect profile and education records in
            one click, or start fresh with a Bangladeshi CV, Modern, or
            ATS-friendly template.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openCreateModal('profile')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity"
            >
              <FiUserCheck className="w-4 h-4" />
              Use My Profile Information
            </button>
            <button
              type="button"
              onClick={() => setUploadModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors"
            >
              <FiUpload className="w-4 h-4" />
              Upload Existing Resume
            </button>
            <button
              type="button"
              onClick={() => openCreateModal('blank')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors"
            >
              <FiPlus className="w-4 h-4" />
              Create Blank Resume
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-6">
          {resumes.map((resume) => (
            <article
              key={resume.id}
              className="group rounded-xl border border-border bg-surface overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Miniature Scaled A4 Thumbnail */}
              <div
                onClick={() => navigate(`/resume-builder/${resume.id}/edit`)}
                className="relative h-60 bg-zinc-100 dark:bg-zinc-900 overflow-hidden cursor-pointer border-b border-border flex justify-center pt-3"
              >
                <div
                  style={{
                    width: 794,
                    transform: 'scale(0.31)',
                    transformOrigin: 'top center',
                  }}
                  className="pointer-events-none select-none shadow-md bg-white shrink-0"
                >
                  <ResumeTemplateRenderer resume={resume} />
                </div>

                {/* Badges overlay */}
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-surface/95 text-ink border border-border shadow-sm backdrop-blur-sm">
                    {getTemplateBadgeLabel(resume.templateId)}
                  </span>
                  {resume.isDefault && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-600 text-white shadow-sm">
                      <FiStar className="w-3 h-3" />
                      Default
                    </span>
                  )}
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="px-3.5 py-1.5 rounded-lg bg-surface text-ink text-xs font-semibold shadow-lg">
                    Open in Editor
                  </span>
                </div>
              </div>

              {/* Card Details */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  {renamingId === resume.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleConfirmRename(resume.id);
                          if (e.key === 'Escape') setRenamingId(null);
                        }}
                        autoFocus
                        maxLength={120}
                        className="flex-1 min-w-0 px-2.5 py-1 text-sm rounded-md border border-primary bg-surface text-ink focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleConfirmRename(resume.id)}
                        className="p-1.5 rounded-md bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
                        title="Save title"
                      >
                        <FiCheck className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenamingId(null)}
                        className="p-1.5 rounded-md border border-border text-muted hover:text-ink"
                        title="Cancel"
                      >
                        <FiX className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-ink text-base leading-snug truncate">
                        {resume.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleStartRename(resume)}
                        title="Rename resume"
                        className="p-1 rounded text-muted hover:text-ink hover:bg-surface-subtle transition-colors shrink-0"
                      >
                        <FiEdit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-muted mt-1">
                    Updated {dayjs(resume.updatedAt).format('MMM D, YYYY · h:mm A')}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/resume-builder/${resume.id}/edit`)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity"
                    >
                      <FiEdit2 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={downloadingId === resume.id}
                      onClick={() => handleDownloadPdf(resume)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border text-ink hover:bg-surface-subtle disabled:opacity-50 transition-colors"
                    >
                      <FiDownload className="w-3.5 h-3.5" />
                      {downloadingId === resume.id ? '...' : 'PDF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/jobs?resumeId=${resume.id}`)}
                      title="Find matching jobs for this resume"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                    >
                      <FiBriefcase className="w-3.5 h-3.5" />
                      Match Jobs
                    </button>
                  </div>

                  <div className="flex items-center gap-0.5 text-muted">
                    <button
                      type="button"
                      onClick={() => setPreviewResume(resume)}
                      title="Preview"
                      className="p-1.5 rounded-md hover:bg-surface-subtle hover:text-ink transition-colors"
                    >
                      <FiEye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={duplicateMutation.isPending}
                      onClick={() => duplicateMutation.mutate(resume.id)}
                      title="Duplicate"
                      className="p-1.5 rounded-md hover:bg-surface-subtle hover:text-ink transition-colors"
                    >
                      <FiCopy className="w-3.5 h-3.5" />
                    </button>
                    {!resume.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(resume)}
                        title="Set as default"
                        className="p-1.5 rounded-md hover:bg-surface-subtle hover:text-ink transition-colors"
                      >
                        <FiStar className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(resume)}
                      title="Delete"
                      className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 transition-colors"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create Resume Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h2 className="text-lg font-semibold text-ink">
                  Create New Resume
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Choose a starting point and template. You can switch templates
                  anytime without losing information.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-5">
              {/* Source */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Starting Content
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCreateSource('profile')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      createSource === 'profile'
                        ? 'border-zinc-900 dark:border-zinc-100 bg-surface-subtle ring-1 ring-zinc-900 dark:ring-zinc-100'
                        : 'border-border hover:bg-surface-subtle/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm text-ink">
                      <FiUserCheck className="w-4 h-4" />
                      Career Connect Profile
                    </div>
                    <p className="text-xs text-muted mt-1">
                      Prefill name, contact, photo & education records.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateSource('blank')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      createSource === 'blank'
                        ? 'border-zinc-900 dark:border-zinc-100 bg-surface-subtle ring-1 ring-zinc-900 dark:ring-zinc-100'
                        : 'border-border hover:bg-surface-subtle/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm text-ink">
                      <FiFileText className="w-4 h-4" />
                      Blank Resume
                    </div>
                    <p className="text-xs text-muted mt-1">
                      Start from a clean slate and enter details manually.
                    </p>
                  </button>
                </div>
              </div>

              {/* Title */}
              <div>
                <label
                  htmlFor="resume-title-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
                >
                  Resume Title (optional)
                </label>
                <input
                  id="resume-title-input"
                  type="text"
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  placeholder="e.g., Software Engineer CV - Dhaka 2026"
                  maxLength={120}
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400"
                />
              </div>

              {/* Template Picker */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Select Template
                </label>
                <div className="space-y-2.5">
                  {RESUME_TEMPLATE_LIST.map((tpl) => {
                    const selected = createTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setCreateTemplate(tpl.id)}
                        className={`w-full p-3.5 rounded-xl border text-left transition-all ${
                          selected
                            ? 'border-zinc-900 dark:border-zinc-100 bg-surface-subtle ring-1 ring-zinc-900 dark:ring-zinc-100'
                            : 'border-border hover:bg-surface-subtle/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-ink">
                            {tpl.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface border border-border text-muted">
                            {tpl.badge}
                          </span>
                        </div>
                        <p className="text-xs text-muted mt-1 leading-relaxed">
                          {tpl.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-border text-ink hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 rounded-lg text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create & Edit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-ink">Delete Resume?</h2>
            <p className="text-sm text-muted mt-2">
              Are you sure you want to permanently delete{' '}
              <strong className="text-ink">{deleteTarget.title}</strong>? Past
              job applications will keep their submitted snapshot safely.
            </p>
            <div className="flex items-center justify-end gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-border text-ink hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Existing Resume Modal */}
      <UploadResumeModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onSuccess={(resume) => navigate(`/resume-builder/${resume.id}/edit`)}
      />

      {/* Full Preview Modal */}
      <ResumePreviewModal
        resume={previewResume}
        onClose={() => setPreviewResume(null)}
        subtitle={
          previewResume
            ? `${getTemplateBadgeLabel(previewResume.templateId)} · Last updated ${dayjs(previewResume.updatedAt).format('MMM D, YYYY')}`
            : undefined
        }
      />
    </section>
  );
}
