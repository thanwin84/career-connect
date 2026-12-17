'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from '@/lib/navigation';
import {
  FiArrowLeft,
  FiCheck,
  FiDownload,
  FiEdit3,
  FiEye,
  FiPrinter,
  FiSave,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useGetResume, useUpdateResume } from '@/hooks/api/resume/useResumes';
import { useResumeEditorStore } from '@/lib/store/ResumeEditorStore';
import SectionReorderSidebar from '@/features/resumes/components/editor/SectionReorderSidebar';
import {
  DesignCustomizerPanel,
  PersonalInfoEditor,
} from '@/features/resumes/components/editor/PersonalInfoAndDesignEditors';
import {
  CertificationsEditor,
  CustomSectionEditor,
  EducationEditor,
  ExperienceEditor,
  LanguagesEditor,
  ProjectsEditor,
  ReferencesEditor,
  SkillsEditor,
  SummaryEditor,
} from '@/features/resumes/components/editor/ContentSectionEditors';
import ResumePreviewCanvas from '@/features/resumes/components/preview/ResumePreviewCanvas';
import ResumePreviewModal from '@/features/resumes/components/preview/ResumePreviewModal';
import { getSectionDisplayTitle } from '@/features/resumes/utils/resumeHelpers';

export default function ResumeEditor() {
  const { resumeId } = useParams<{ resumeId: string }>();
  const navigate = useNavigate();

  const { data: fetchedResume, isLoading, isError } = useGetResume(resumeId);
  const silentUpdate = useUpdateResume({ silent: true });
  const explicitUpdate = useUpdateResume({ silent: false });

  const {
    draft,
    activeSection,
    saveStatus,
    initDraft,
    clearDraft,
    setActiveSection,
    setSaveStatus,
    markSaved,
    setTitle,
  } = useResumeEditorStore();

  const initializedIdRef = useRef<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);

  // Initialize editor draft once per resumeId
  useEffect(() => {
    if (fetchedResume && initializedIdRef.current !== fetchedResume.id) {
      initDraft(fetchedResume);
      initializedIdRef.current = fetchedResume.id;
    }
  }, [fetchedResume, initDraft]);

  useEffect(() => {
    return () => {
      initializedIdRef.current = null;
      clearDraft();
    };
  }, [clearDraft]);

  const persistDraft = useCallback(
    async (explicit: boolean) => {
      const current = useResumeEditorStore.getState().draft;
      if (!current) return;
      setSaveStatus('saving');
      try {
        const mutation = explicit ? explicitUpdate : silentUpdate;
        const res = await mutation.mutateAsync({
          resumeId: current.id,
          data: {
            title: current.title.trim() || 'Untitled Resume',
            templateId: current.templateId,
            themeConfig: current.themeConfig,
            sectionOrder: current.sectionOrder,
            hiddenSections: current.hiddenSections,
            content: current.content,
          },
        });
        markSaved(res.data.resume.updatedAt);
      } catch {
        setSaveStatus('error');
      }
    },
    [explicitUpdate, silentUpdate, setSaveStatus, markSaved]
  );

  // Debounced auto-save whenever draft becomes unsaved
  useEffect(() => {
    if (saveStatus !== 'unsaved' || !draft) return;
    const timer = setTimeout(() => {
      persistDraft(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, [saveStatus, draft, persistDraft]);

  const handleDownloadPdf = async () => {
    if (!draft) return;
    try {
      setIsExportingPdf(true);
      const { exportResumeToPdf } = await import(
        '@/features/resumes/pdf/exportResumeToPdf'
      );
      await exportResumeToPdf(draft);
    } catch (err) {
      console.error('PDF export failed:', err);
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  if (isLoading || (!draft && !isError)) {
    return (
      <div className="h-screen flex items-center justify-center bg-canvas text-muted text-sm">
        Loading Resume Builder...
      </div>
    );
  }

  if (isError || !draft) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-canvas px-4 text-center">
        <h2 className="text-lg font-semibold text-ink">Resume not found</h2>
        <p className="text-sm text-muted mt-1">
          This resume may have been deleted or you do not have access to it.
        </p>
        <button
          type="button"
          onClick={() => navigate('/resume-builder')}
          className="mt-4 px-4 py-2 rounded-lg text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Back to My Resumes
        </button>
      </div>
    );
  }

  const renderActiveEditor = () => {
    switch (activeSection) {
      case 'personal':
        return <PersonalInfoEditor />;
      case 'design':
        return <DesignCustomizerPanel />;
      case 'summary':
        return <SummaryEditor />;
      case 'experience':
        return <ExperienceEditor />;
      case 'education':
        return <EducationEditor />;
      case 'skills':
        return <SkillsEditor />;
      case 'projects':
        return <ProjectsEditor />;
      case 'certifications':
        return <CertificationsEditor />;
      case 'languages':
        return <LanguagesEditor />;
      case 'references':
        return <ReferencesEditor />;
      default:
        return <CustomSectionEditor sectionId={activeSection} />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-canvas overflow-hidden">
      {/* Top Editor Header */}
      <header className="no-print h-14 shrink-0 border-b border-border bg-surface px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/resume-builder')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted hover:text-ink hover:bg-surface-subtle transition-colors shrink-0"
          >
            <FiArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Resumes</span>
          </button>

          <div className="h-5 w-px bg-border shrink-0" />

          <input
            type="text"
            value={draft.title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            aria-label="Resume title"
            className="min-w-0 w-40 sm:w-64 px-2 py-1 rounded-md text-sm font-semibold text-ink bg-transparent hover:bg-surface-subtle focus:bg-surface focus:outline-none focus:ring-2 focus:ring-zinc-400 truncate"
          />

          <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-muted shrink-0">
            {saveStatus === 'saving' && 'Saving...'}
            {saveStatus === 'saved' && (
              <>
                <FiCheck className="w-3.5 h-3.5 text-emerald-600" />
                Saved
              </>
            )}
            {saveStatus === 'unsaved' && 'Unsaved'}
            {saveStatus === 'error' && (
              <span className="text-red-500">Save failed</span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={saveStatus === 'saving'}
            onClick={() => persistDraft(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border text-ink hover:bg-surface-subtle disabled:opacity-50 transition-colors"
          >
            <FiSave className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            title="Print resume"
            className="hidden sm:inline-flex items-center justify-center p-2 rounded-lg border border-border text-ink hover:bg-surface-subtle transition-colors"
          >
            <FiPrinter className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={isExportingPdf}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <FiDownload className="w-3.5 h-3.5" />
            {isExportingPdf ? 'Exporting...' : 'Download PDF'}
          </button>
        </div>
      </header>

      {/* Mobile Edit / Preview Toggle */}
      <div className="no-print xl:hidden flex items-center justify-between gap-2 px-3 py-2 border-b border-border bg-surface-subtle/50 shrink-0">
        <div className="flex rounded-lg bg-surface border border-border p-0.5">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              mobileTab === 'edit'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-muted hover:text-ink'
            }`}
          >
            <FiEdit3 className="w-3.5 h-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              mobileTab === 'preview'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-muted hover:text-ink'
            }`}
          >
            <FiEye className="w-3.5 h-3.5" /> Preview
          </button>
        </div>

        {/* Mobile Section Dropdown */}
        {mobileTab === 'edit' && (
          <select
            value={activeSection}
            onChange={(e) => setActiveSection(e.target.value)}
            aria-label="Select section"
            className="md:hidden flex-1 max-w-[200px] px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-ink"
          >
            <option value="personal">Personal & Photo</option>
            <option value="design">Templates & Layout</option>
            {draft.sectionOrder.map((secId) => (
              <option key={secId} value={secId}>
                {getSectionDisplayTitle(secId, draft.content)}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Main 3-Pane Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Section & Drag-Reorder Sidebar (md+) */}
        <div
          className={`no-print hidden md:block h-full shrink-0 ${
            mobileTab === 'preview' ? 'md:hidden xl:block' : ''
          }`}
        >
          <SectionReorderSidebar />
        </div>

        {/* Center Active Section Form */}
        <div
          className={`no-print flex-1 xl:flex-none xl:w-[460px] 2xl:w-[520px] shrink-0 border-r border-border bg-surface overflow-y-auto p-5 sm:p-6 ${
            mobileTab === 'preview' ? 'hidden xl:block' : 'block'
          }`}
        >
          {renderActiveEditor()}
        </div>

        {/* Right Live A4 Preview */}
        <div
          className={`flex-1 min-w-0 h-full ${
            mobileTab === 'edit' ? 'hidden xl:block' : 'block'
          }`}
        >
          <ResumePreviewCanvas
            resume={draft}
            printable={!fullPreviewOpen}
            onFullscreen={() => setFullPreviewOpen(true)}
          />
        </div>
      </div>

      <ResumePreviewModal
        resume={fullPreviewOpen ? draft : null}
        onClose={() => setFullPreviewOpen(false)}
      />
    </div>
  );
}
