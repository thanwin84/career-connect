import {
  BUILTIN_SECTION_META,
  Resume,
  ResumeContent,
  ResumeSnapshot,
  ResumeTemplateId,
  ResumeThemeConfig,
} from '@/lib/types';

export type RenderableResume = Pick<
  Resume | ResumeSnapshot,
  | 'title'
  | 'templateId'
  | 'themeConfig'
  | 'sectionOrder'
  | 'hiddenSections'
  | 'photoUrl'
  | 'content'
>;

export const generateClientId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
};

export const splitBulletLines = (text: string): string[] => {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-•*]\s*/, '').trim())
    .filter(Boolean);
};

export const formatDateRange = (
  startDate?: string,
  endDate?: string,
  current?: boolean
): string => {
  const start = (startDate || '').trim();
  const end = current ? 'Present' : (endDate || '').trim();
  if (start && end) return `${start} – ${end}`;
  if (start) return start;
  if (end) return end;
  return '';
};

export const getSectionDisplayTitle = (
  sectionId: string,
  content: ResumeContent
): string => {
  if (sectionId === 'summary') {
    return content.summary.heading?.trim() || 'Professional Summary';
  }
  if (BUILTIN_SECTION_META[sectionId]) {
    return BUILTIN_SECTION_META[sectionId].label;
  }
  const custom = content.customSections.find((s) => s.id === sectionId);
  return custom?.title?.trim() || 'Custom Section';
};

export const hasSectionContent = (
  sectionId: string,
  content: ResumeContent
): boolean => {
  switch (sectionId) {
    case 'summary':
      return Boolean(content.summary.text?.trim());
    case 'experience':
      return content.experience.some(
        (e) => e.company.trim() || e.position.trim() || e.responsibilities.trim()
      );
    case 'education':
      return content.education.some(
        (e) => e.institution.trim() || e.degree.trim() || e.department.trim()
      );
    case 'skills':
      return (
        content.skills.technical.length > 0 || content.skills.soft.length > 0
      );
    case 'projects':
      return content.projects.some(
        (p) => p.name.trim() || p.description.trim()
      );
    case 'certifications':
      return content.certifications.some(
        (c) => c.name.trim() || c.issuer.trim()
      );
    case 'languages':
      return content.languages.some((l) => l.language.trim());
    case 'references':
      return (
        content.references.availableOnRequest ||
        content.references.items.some((r) => r.name.trim())
      );
    default: {
      const custom = content.customSections.find((s) => s.id === sectionId);
      return Boolean(
        custom &&
          custom.items.some(
            (item) => item.heading.trim() || item.description.trim()
          )
      );
    }
  }
};

export const getVisibleOrderedSections = (resume: RenderableResume): string[] => {
  const hidden = new Set(resume.hiddenSections || []);
  const customIds = resume.content.customSections.map((s) => s.id);
  const existing = new Set(resume.sectionOrder || []);
  const ordered = [
    ...(resume.sectionOrder || []),
    ...customIds.filter((id) => !existing.has(id)),
  ];

  return ordered.filter(
    (sectionId) =>
      !hidden.has(sectionId) && hasSectionContent(sectionId, resume.content)
  );
};

export const sanitizePdfFilename = (
  fullName?: string,
  title?: string
): string => {
  const base = (fullName?.trim() || title?.trim() || 'Career_Connect_Resume')
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 60);
  return `${base || 'Resume'}.pdf`;
};

export const getFontStackCss = (
  fontFamily: ResumeThemeConfig['fontFamily']
): string => {
  switch (fontFamily) {
    case 'georgia':
      return 'Georgia, Cambria, "Times New Roman", Times, serif';
    case 'times':
      return '"Times New Roman", Times, Georgia, serif';
    case 'jakarta':
      return '"Plus Jakarta Sans", Inter, ui-sans-serif, system-ui, sans-serif';
    case 'inter':
    default:
      return 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  }
};

export const getFontScaleMultiplier = (
  fontSize: ResumeThemeConfig['fontSize']
): number => {
  if (fontSize === 'sm') return 0.92;
  if (fontSize === 'lg') return 1.08;
  return 1;
};

export const getTemplateBadgeLabel = (templateId: ResumeTemplateId): string => {
  if (templateId === 'traditional_bd') return 'Traditional BD CV';
  if (templateId === 'modern_pro') return 'Modern Professional';
  return 'ATS-Friendly';
};

export const normalizeUrl = (url?: string): string => {
  if (!url?.trim()) return '';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export const displayCleanUrl = (url?: string): string => {
  if (!url?.trim()) return '';
  return url
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
};
