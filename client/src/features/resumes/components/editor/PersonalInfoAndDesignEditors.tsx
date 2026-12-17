'use client';

import { useState } from 'react';
import { FiCamera, FiCheck, FiTrash2 } from 'react-icons/fi';
import {
  ACCENT_COLOR_PRESETS,
  PhotoPosition,
  PhotoShape,
  RESUME_TEMPLATE_LIST,
  ResumeFontSize,
} from '@/lib/types';
import { useResumeEditorStore } from '@/lib/store/ResumeEditorStore';
import { useUserStore } from '@/lib/store/userStore';
import {
  useDeleteResumePhoto,
  useUploadResumePhoto,
} from '@/hooks/api/resume/useResumes';
import ProfilePhotoCropModal from '@/features/resumes/components/photo/ProfilePhotoCropModal';

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-shadow';
const labelCls = 'block text-xs font-medium text-muted mb-1.5';

export function PersonalInfoEditor() {
  const { draft, updateContent, updateThemeConfig, setPhotoUrl } =
    useResumeEditorStore();
  const currentUser = useUserStore((s) => s.user);
  const uploadPhoto = useUploadResumePhoto();
  const deletePhoto = useDeleteResumePhoto();

  const [cropModalOpen, setCropModalOpen] = useState(false);

  if (!draft) return null;
  const info = draft.content.personalInfo;
  const theme = draft.themeConfig;

  const handleUploadCroppedBlob = async (blob: Blob) => {
    const res = await uploadPhoto.mutateAsync({
      resumeId: draft.id,
      file: blob,
    });
    setPhotoUrl(res.data.resume.photoUrl);
  };

  const handleRemovePhoto = async () => {
    await deletePhoto.mutateAsync(draft.id);
    setPhotoUrl(null);
  };

  const setField = <K extends keyof typeof info>(
    key: K,
    value: (typeof info)[K]
  ) => {
    updateContent((content) => {
      content.personalInfo[key] = value;
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-ink">
          Personal Information
        </h2>
        <p className="text-xs text-muted mt-0.5">
          Contact details and optional profile photo.
        </p>
      </div>

      {/* Simplified Photo Row */}
      <div className="flex items-center gap-4 p-3.5 rounded-xl border border-border bg-surface-subtle/30">
        <button
          type="button"
          onClick={() => setCropModalOpen(true)}
          className="w-14 h-16 rounded-lg border border-border bg-surface overflow-hidden flex items-center justify-center shrink-0 hover:opacity-85 transition-opacity"
          title="Upload or crop photo"
        >
          {draft.photoUrl ? (
            <img
              src={draft.photoUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <FiCamera className="w-5 h-5 text-subtle" />
          )}
        </button>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCropModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90"
            >
              {draft.photoUrl ? 'Change / Crop' : 'Upload Photo'}
            </button>
            {draft.photoUrl && (
              <button
                type="button"
                disabled={deletePhoto.isPending}
                onClick={handleRemovePhoto}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted hover:text-red-600 transition-colors"
              >
                <FiTrash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={theme.showPhoto}
              onChange={(e) =>
                updateThemeConfig({ showPhoto: e.target.checked })
              }
              className="rounded border-border accent-zinc-900 dark:accent-zinc-100"
            />
            Show photo on resume
          </label>
        </div>
      </div>

      {/* Core Personal Fields */}
      <div className="space-y-3.5">
        <div>
          <label className={labelCls}>Full Name</label>
          <input
            type="text"
            value={info.fullName}
            onChange={(e) => setField('fullName', e.target.value)}
            placeholder="e.g., Tanvir Ahmed"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Job Title / Headline</label>
          <input
            type="text"
            value={info.headline}
            onChange={(e) => setField('headline', e.target.value)}
            placeholder="e.g., Software Engineer"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={labelCls}>Email</label>
            <input
              type="email"
              value={info.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="you@example.com"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              type="tel"
              value={info.phone}
              onChange={(e) => setField('phone', e.target.value)}
              placeholder="+880 17XX-XXXXXX"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Address</label>
          <input
            type="text"
            value={info.address}
            onChange={(e) => setField('address', e.target.value)}
            placeholder="Dhanmondi, Dhaka, Bangladesh"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={labelCls}>LinkedIn</label>
            <input
              type="text"
              value={info.linkedin}
              onChange={(e) => setField('linkedin', e.target.value)}
              placeholder="linkedin.com/in/username"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>GitHub</label>
            <input
              type="text"
              value={info.github}
              onChange={(e) => setField('github', e.target.value)}
              placeholder="github.com/username"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Portfolio / Website</label>
          <input
            type="text"
            value={info.portfolio}
            onChange={(e) => setField('portfolio', e.target.value)}
            placeholder="https://yourportfolio.com"
            className={inputCls}
          />
        </div>
      </div>

      {/* Optional Bangladeshi CV Personal Details */}
      <div className="pt-4 border-t border-border space-y-3">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <span className="text-xs font-semibold text-ink block">
              Additional Personal Details
            </span>
            <span className="text-[11px] text-muted">
              Date of birth, nationality &amp; permanent address (for
              Bangladeshi CVs)
            </span>
          </div>
          <input
            type="checkbox"
            checked={info.showPersonalDetails}
            onChange={(e) => setField('showPersonalDetails', e.target.checked)}
            className="rounded border-border accent-zinc-900 dark:accent-zinc-100 shrink-0"
          />
        </label>

        {info.showPersonalDetails && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Date of Birth</label>
                <input
                  type="text"
                  value={info.dateOfBirth}
                  onChange={(e) => setField('dateOfBirth', e.target.value)}
                  placeholder="14 May 1998"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Nationality</label>
                <input
                  type="text"
                  value={info.nationality}
                  onChange={(e) => setField('nationality', e.target.value)}
                  placeholder="Bangladeshi"
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Permanent Address</label>
              <input
                type="text"
                value={info.permanentAddress}
                onChange={(e) => setField('permanentAddress', e.target.value)}
                placeholder="Optional if different from present address"
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>

      <ProfilePhotoCropModal
        isOpen={cropModalOpen}
        onClose={() => setCropModalOpen(false)}
        onSaveCroppedBlob={handleUploadCroppedBlob}
        existingPhotoUrl={draft.photoUrl}
        profileAvatarUrl={currentUser?.avatar?.url || null}
        defaultAspect={
          draft.templateId === 'traditional_bd' ? 'passport' : 'square'
        }
        isUploading={uploadPhoto.isPending}
      />
    </div>
  );
}

export function DesignCustomizerPanel() {
  const { draft, setTemplateId, updateThemeConfig } = useResumeEditorStore();
  if (!draft) return null;

  const theme = draft.themeConfig;
  const templateMeta =
    RESUME_TEMPLATE_LIST.find((t) => t.id === draft.templateId) ||
    RESUME_TEMPLATE_LIST[0];

  const isSerif = theme.fontFamily === 'georgia' || theme.fontFamily === 'times';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-ink">
          Template &amp; Style
        </h2>
        <p className="text-xs text-muted mt-0.5">
          Switch templates anytime without losing your information.
        </p>
      </div>

      {/* Template Picker */}
      <div className="space-y-2">
        <span className={labelCls}>Template</span>
        {RESUME_TEMPLATE_LIST.map((tpl) => {
          const active = draft.templateId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setTemplateId(tpl.id)}
              className={`w-full px-3.5 py-3 rounded-xl border text-left transition-colors ${
                active
                  ? 'border-zinc-900 dark:border-zinc-100 bg-surface-subtle'
                  : 'border-border hover:bg-surface-subtle/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">
                  {tpl.name}
                </span>
                <span className="text-[11px] text-muted">{tpl.badge}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Accent Color Swatches */}
      {draft.templateId !== 'ats_friendly' && (
        <div>
          <span className={labelCls}>Accent Color</span>
          <div className="flex items-center gap-2.5">
            {ACCENT_COLOR_PRESETS.map((preset) => {
              const selected =
                theme.accentColor.toLowerCase() === preset.hex.toLowerCase();
              return (
                <button
                  key={preset.hex}
                  type="button"
                  title={preset.name}
                  aria-label={preset.name}
                  onClick={() => updateThemeConfig({ accentColor: preset.hex })}
                  style={{ backgroundColor: preset.hex }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                    selected
                      ? 'ring-2 ring-offset-2 ring-zinc-900 dark:ring-zinc-100 ring-offset-surface scale-105'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {selected && <FiCheck className="w-3.5 h-3.5 text-white" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Simplified Typography: Stacked Full-Width Segmented Controls */}
      <div className="space-y-4 pt-2 border-t border-border">
        <div>
          <span className={labelCls}>Font Style</span>
          <div className="grid grid-cols-2 p-1 rounded-xl bg-surface-subtle border border-border gap-1">
            <button
              type="button"
              onClick={() => updateThemeConfig({ fontFamily: 'inter' })}
              className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                !isSerif
                  ? 'bg-surface text-ink shadow-sm font-semibold'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Modern Sans
            </button>
            <button
              type="button"
              onClick={() => updateThemeConfig({ fontFamily: 'georgia' })}
              style={{ fontFamily: 'Georgia, serif' }}
              className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                isSerif
                  ? 'bg-surface text-ink shadow-sm font-semibold'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Classic Serif
            </button>
          </div>
        </div>

        <div>
          <span className={labelCls}>Text Size</span>
          <div className="grid grid-cols-3 p-1 rounded-xl bg-surface-subtle border border-border gap-1">
            {(
              [
                { id: 'sm', label: 'Small' },
                { id: 'md', label: 'Medium' },
                { id: 'lg', label: 'Large' },
              ] as { id: ResumeFontSize; label: string }[]
            ).map((size) => (
              <button
                key={size.id}
                type="button"
                onClick={() => updateThemeConfig({ fontSize: size.id })}
                className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors ${
                  theme.fontSize === size.id
                    ? 'bg-surface text-ink shadow-sm font-semibold'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Photo Layout Options */}
      <div className="space-y-4 pt-4 border-t border-border">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-semibold text-ink">
            Display Profile Photo
          </span>
          <input
            type="checkbox"
            checked={theme.showPhoto}
            onChange={(e) => updateThemeConfig({ showPhoto: e.target.checked })}
            className="rounded border-border accent-zinc-900 dark:accent-zinc-100"
          />
        </label>

        {theme.showPhoto && (
          <>
            <div>
              <span className={labelCls}>Photo Position</span>
              <div
                className="grid p-1 rounded-xl bg-surface-subtle border border-border gap-1"
                style={{
                  gridTemplateColumns: `repeat(${templateMeta.supportedPhotoPositions.length}, minmax(0, 1fr))`,
                }}
              >
                {templateMeta.supportedPhotoPositions.map(
                  (pos: PhotoPosition) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => updateThemeConfig({ photoPosition: pos })}
                      className={`py-1.5 px-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                        theme.photoPosition === pos
                          ? 'bg-surface text-ink shadow-sm font-semibold'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {pos.replace('-', ' ')}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <span className={labelCls}>Photo Shape</span>
              <div className="grid grid-cols-3 p-1 rounded-xl bg-surface-subtle border border-border gap-1">
                {(['rectangle', 'rounded', 'circle'] as PhotoShape[]).map(
                  (shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => updateThemeConfig({ photoShape: shape })}
                      className={`py-1.5 px-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                        theme.photoShape === shape
                          ? 'bg-surface text-ink shadow-sm font-semibold'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {shape}
                    </button>
                  )
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
