'use client';

import { useRef, useState } from 'react';
import { FiAlertCircle, FiFileText, FiUploadCloud, FiX } from 'react-icons/fi';
import {
  Resume,
  RESUME_TEMPLATE_LIST,
  ResumeTemplateId,
} from '@/lib/types';
import { useImportResume } from '@/hooks/api/resume/useResumes';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

type UploadResumeModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: (resume: Resume) => void;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const isSupportedResumeFile = (file: File): boolean => {
  const lower = file.name.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
};

export default function UploadResumeModal({
  open,
  onClose,
  onSuccess,
}: UploadResumeModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const importMutation = useImportResume();

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [templateId, setTemplateId] =
    useState<ResumeTemplateId>('traditional_bd');
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!open) return null;

  const resetAndClose = () => {
    if (importMutation.isPending) return;
    setFile(null);
    setTitle('');
    setTemplateId('traditional_bd');
    setValidationError(null);
    setIsDragging(false);
    onClose();
  };

  const handleSelectFile = (candidate: File | null | undefined) => {
    if (!candidate) return;
    setValidationError(null);

    if (!isSupportedResumeFile(candidate)) {
      setValidationError(
        'Only PDF (.pdf) and Word (.docx) resume files are supported.'
      );
      return;
    }

    if (candidate.size > MAX_FILE_SIZE_BYTES) {
      setValidationError('File is too large. Maximum supported size is 5 MB.');
      return;
    }

    setFile(candidate);
    if (!title.trim()) {
      const cleanedName = candidate.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim();
      setTitle(cleanedName.slice(0, 120));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    handleSelectFile(droppedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setValidationError('Please select a PDF or DOCX resume file to upload.');
      return;
    }

    try {
      const res = await importMutation.mutateAsync({
        file,
        title: title.trim() || undefined,
        templateId,
      });
      const importedResume = res.data.resume;
      setFile(null);
      setTitle('');
      setValidationError(null);
      onClose();
      onSuccess(importedResume);
    } catch {
      // Error toast is handled by useImportResume
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-surface z-10">
          <div>
            <h2 className="text-lg font-semibold text-ink">
              Upload Existing Resume
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Upload a PDF or Word (.docx) CV to extract its sections into the
              Career Connect editor.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={importMutation.isPending}
            className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle disabled:opacity-50"
            aria-label="Close modal"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* File Dropzone */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
              Resume File (.pdf or .docx)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(e) => {
                handleSelectFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            {!file ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-zinc-900 dark:border-zinc-100 bg-surface-subtle'
                    : 'border-border hover:border-zinc-400 hover:bg-surface-subtle/50'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-surface-subtle border border-border flex items-center justify-center mx-auto mb-3 text-ink">
                  <FiUploadCloud className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-ink">
                  Click to browse or drag and drop your resume
                </p>
                <p className="text-xs text-muted mt-1">
                  Supports text-based PDF and Word (.docx) files up to 5 MB
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-surface-subtle">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-surface border border-border flex items-center justify-center text-ink shrink-0">
                    <FiFileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={importMutation.isPending}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-md text-xs font-medium border border-border bg-surface text-ink hover:bg-surface-subtle disabled:opacity-50"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    disabled={importMutation.isPending}
                    onClick={() => setFile(null)}
                    className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-surface disabled:opacity-50"
                    title="Remove file"
                  >
                    <FiX className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {validationError && (
              <div className="mt-2 flex items-start gap-2 text-xs text-red-600 dark:text-red-400">
                <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          {/* Optional Resume Title */}
          <div>
            <label
              htmlFor="upload-resume-title"
              className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
            >
              Resume Title (optional)
            </label>
            <input
              id="upload-resume-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Software Engineer CV - 2026"
              maxLength={120}
              disabled={importMutation.isPending}
              className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400 disabled:opacity-50"
            />
          </div>

          {/* Template Picker */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
              Starting Template
            </label>
            <div className="space-y-2">
              {RESUME_TEMPLATE_LIST.map((tpl) => {
                const selected = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    disabled={importMutation.isPending}
                    onClick={() => setTemplateId(tpl.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all ${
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

          <p className="text-xs text-muted bg-surface-subtle border border-border rounded-lg px-3.5 py-2.5 leading-relaxed">
            Tip: Text-based PDFs and Word documents give the best results. You
            can review, fix any fields, upload a profile photo, and switch
            templates immediately after import.
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
            <button
              type="button"
              onClick={resetAndClose}
              disabled={importMutation.isPending}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-border text-ink hover:bg-surface-subtle disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!file || importMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50"
            >
              <FiUploadCloud className="w-4 h-4" />
              {importMutation.isPending ? 'Importing...' : 'Import & Edit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
