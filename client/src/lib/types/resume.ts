import { BaseApiReponse, TimeStamps } from '.';

export type ResumeTemplateId = 'traditional_bd' | 'modern_pro' | 'ats_friendly';

export type LanguageProficiency =
  | 'Native'
  | 'Fluent'
  | 'Professional'
  | 'Intermediate'
  | 'Basic';

export type ResumeFontFamily = 'inter' | 'georgia' | 'times' | 'jakarta';
export type ResumeFontSize = 'sm' | 'md' | 'lg';
export type PhotoPosition = 'top-right' | 'top-left' | 'sidebar';
export type PhotoShape = 'rectangle' | 'rounded' | 'circle';

export type ResumeThemeConfig = {
  accentColor: string;
  fontFamily: ResumeFontFamily;
  fontSize: ResumeFontSize;
  photoPosition: PhotoPosition;
  photoShape: PhotoShape;
  showPhoto: boolean;
};

export type ResumePersonalInfo = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  address: string;
  permanentAddress: string;
  linkedin: string;
  portfolio: string;
  github: string;
  dateOfBirth: string;
  nationality: string;
  showPersonalDetails: boolean;
};

export type ResumeSummary = {
  heading: string;
  text: string;
};

export type ResumeExperienceItem = {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  responsibilities: string;
};

export type ResumeEducationItem = {
  id: string;
  institution: string;
  degree: string;
  department: string;
  result: string;
  startYear: string;
  graduationYear: string;
  currentlyStudying: boolean;
};

export type ResumeSkills = {
  technical: string[];
  soft: string[];
};

export type ResumeProjectItem = {
  id: string;
  name: string;
  technologies: string[];
  link: string;
  startDate: string;
  endDate: string;
  description: string;
};

export type ResumeCertificationItem = {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId: string;
  link: string;
};

export type ResumeLanguageItem = {
  id: string;
  language: string;
  proficiency: LanguageProficiency;
};

export type ResumeReferenceItem = {
  id: string;
  name: string;
  designation: string;
  organization: string;
  email: string;
  phone: string;
};

export type ResumeReferences = {
  availableOnRequest: boolean;
  items: ResumeReferenceItem[];
};

export type ResumeCustomSectionItem = {
  id: string;
  heading: string;
  subheading: string;
  date: string;
  description: string;
};

export type ResumeCustomSection = {
  id: string;
  title: string;
  items: ResumeCustomSectionItem[];
};

export type ResumeContent = {
  personalInfo: ResumePersonalInfo;
  summary: ResumeSummary;
  experience: ResumeExperienceItem[];
  education: ResumeEducationItem[];
  skills: ResumeSkills;
  projects: ResumeProjectItem[];
  certifications: ResumeCertificationItem[];
  languages: ResumeLanguageItem[];
  references: ResumeReferences;
  customSections: ResumeCustomSection[];
};

export type Resume = {
  id: string;
  _id: string;
  userId: string;
  title: string;
  templateId: ResumeTemplateId;
  themeConfig: ResumeThemeConfig;
  sectionOrder: string[];
  hiddenSections: string[];
  photoUrl: string | null;
  photoPublicId?: string | null;
  content: ResumeContent;
  isDefault: boolean;
} & TimeStamps;

export type ResumeSnapshot = {
  resumeId: string;
  title: string;
  templateId: ResumeTemplateId;
  themeConfig: ResumeThemeConfig;
  sectionOrder: string[];
  hiddenSections: string[];
  photoUrl: string | null;
  content: ResumeContent;
  capturedAt: string;
};

export type CreateResumePayload = {
  title?: string;
  templateId?: ResumeTemplateId;
  source?: 'blank' | 'profile';
  isDefault?: boolean;
};

export type UpdateResumePayload = {
  title?: string;
  templateId?: ResumeTemplateId;
  themeConfig?: Partial<ResumeThemeConfig>;
  sectionOrder?: string[];
  hiddenSections?: string[];
  content?: ResumeContent;
  photoUrl?: string | null;
  isDefault?: boolean;
};

export type ResumeParseSummary = {
  extractedSections: string[];
  warnings: string[];
};

export type ImportResumePayload = {
  file: File;
  title?: string;
  templateId?: ResumeTemplateId;
};

export type GetResumesResponse = BaseApiReponse<{ resumes: Resume[] }>;
export type GetResumeResponse = BaseApiReponse<{ resume: Resume }>;
export type ImportResumeResponse = BaseApiReponse<{
  resume: Resume;
  parseSummary: ResumeParseSummary;
}>;

export const BUILTIN_SECTION_META: Record<
  string,
  { label: string; description: string }
> = {
  summary: {
    label: 'Professional Summary',
    description: 'Career objective or executive summary',
  },
  experience: {
    label: 'Work Experience',
    description: 'Roles, companies, durations, and achievements',
  },
  education: {
    label: 'Education',
    description: 'Degrees, institutions, results/CGPA, and years',
  },
  skills: {
    label: 'Skills',
    description: 'Technical and soft skills',
  },
  projects: {
    label: 'Projects',
    description: 'Key projects, tech stack, and links',
  },
  certifications: {
    label: 'Certifications',
    description: 'Licenses, courses, and credentials',
  },
  languages: {
    label: 'Languages',
    description: 'Spoken and written language proficiencies',
  },
  references: {
    label: 'References',
    description: 'Professional or academic referees',
  },
};

export type TemplateMeta = {
  id: ResumeTemplateId;
  name: string;
  badge: string;
  description: string;
  supportedPhotoPositions: PhotoPosition[];
  defaultPhotoPosition: PhotoPosition;
  defaultPhotoShape: PhotoShape;
  defaultAccentColor: string;
  defaultShowPhoto: boolean;
};

export const RESUME_TEMPLATE_LIST: TemplateMeta[] = [
  {
    id: 'traditional_bd',
    name: 'Traditional Bangladeshi CV',
    badge: 'Local Standard',
    description:
      'Formal layout with passport-style profile photo, personal details, career objective, academic results table, and references.',
    supportedPhotoPositions: ['top-right', 'top-left'],
    defaultPhotoPosition: 'top-right',
    defaultPhotoShape: 'rectangle',
    defaultAccentColor: '#1e293b',
    defaultShowPhoto: true,
  },
  {
    id: 'modern_pro',
    name: 'Modern Professional CV',
    badge: 'Corporate',
    description:
      'Clean, contemporary layout with refined sidebar or header photo options, subtle accent styling, and crisp visual hierarchy.',
    supportedPhotoPositions: ['sidebar', 'top-left', 'top-right'],
    defaultPhotoPosition: 'sidebar',
    defaultPhotoShape: 'circle',
    defaultAccentColor: '#0f766e',
    defaultShowPhoto: true,
  },
  {
    id: 'ats_friendly',
    name: 'ATS-Friendly Resume',
    badge: 'ATS Optimized',
    description:
      'Single-column, high-contrast structured layout built for automated resume parsers, with optional photo support.',
    supportedPhotoPositions: ['top-right', 'top-left'],
    defaultPhotoPosition: 'top-right',
    defaultPhotoShape: 'rounded',
    defaultAccentColor: '#111827',
    defaultShowPhoto: false,
  },
];

export const ACCENT_COLOR_PRESETS = [
  { name: 'Slate Navy', hex: '#1e293b' },
  { name: 'Charcoal', hex: '#111827' },
  { name: 'Deep Teal', hex: '#0f766e' },
  { name: 'Royal Blue', hex: '#1d4ed8' },
  { name: 'Forest', hex: '#166534' },
  { name: 'Burgundy', hex: '#881337' },
];

export const LANGUAGE_PROFICIENCY_OPTIONS: LanguageProficiency[] = [
  'Native',
  'Fluent',
  'Professional',
  'Intermediate',
  'Basic',
];
