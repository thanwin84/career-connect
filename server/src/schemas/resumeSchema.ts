import { z } from 'zod';

export const RESUME_TEMPLATES = [
  'traditional_bd',
  'modern_pro',
  'ats_friendly',
] as const;

export type ResumeTemplateId = (typeof RESUME_TEMPLATES)[number];

export const DEFAULT_SECTION_ORDER = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
  'references',
] as const;

export const LANGUAGE_PROFICIENCIES = [
  'Native',
  'Fluent',
  'Professional',
  'Intermediate',
  'Basic',
] as const;

export const themeConfigSchema = z.object({
  accentColor: z.string().trim().max(30).default('#1e293b'),
  fontFamily: z.enum(['inter', 'georgia', 'times', 'jakarta']).default('inter'),
  fontSize: z.enum(['sm', 'md', 'lg']).default('md'),
  photoPosition: z
    .enum(['top-right', 'top-left', 'sidebar'])
    .default('top-right'),
  photoShape: z.enum(['rectangle', 'rounded', 'circle']).default('rectangle'),
  showPhoto: z.boolean().default(true),
});

export type ThemeConfig = z.infer<typeof themeConfigSchema>;

export const personalInfoSchema = z.object({
  fullName: z.string().max(160).default(''),
  headline: z.string().max(180).default(''),
  email: z.string().max(160).default(''),
  phone: z.string().max(60).default(''),
  address: z.string().max(300).default(''),
  permanentAddress: z.string().max(300).default(''),
  linkedin: z.string().max(300).default(''),
  portfolio: z.string().max(300).default(''),
  github: z.string().max(300).default(''),
  dateOfBirth: z.string().max(60).default(''),
  nationality: z.string().max(80).default(''),
  showPersonalDetails: z.boolean().default(false),
});

export const summarySchema = z.object({
  heading: z.string().max(80).default('Career Objective'),
  text: z.string().max(3000).default(''),
});

export const experienceItemSchema = z.object({
  id: z.string().min(1).max(80),
  company: z.string().max(160).default(''),
  position: z.string().max(160).default(''),
  location: z.string().max(160).default(''),
  startDate: z.string().max(60).default(''),
  endDate: z.string().max(60).default(''),
  current: z.boolean().default(false),
  responsibilities: z.string().max(5000).default(''),
});

export const educationItemSchema = z.object({
  id: z.string().min(1).max(80),
  institution: z.string().max(200).default(''),
  degree: z.string().max(160).default(''),
  department: z.string().max(160).default(''),
  result: z.string().max(80).default(''),
  startYear: z.string().max(40).default(''),
  graduationYear: z.string().max(40).default(''),
  currentlyStudying: z.boolean().default(false),
});

export const skillsSchema = z.object({
  technical: z.array(z.string().max(80)).max(60).default([]),
  soft: z.array(z.string().max(80)).max(40).default([]),
});

export const projectItemSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().max(160).default(''),
  technologies: z.array(z.string().max(60)).max(25).default([]),
  link: z.string().max(300).default(''),
  startDate: z.string().max(60).default(''),
  endDate: z.string().max(60).default(''),
  description: z.string().max(3000).default(''),
});

export const certificationItemSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().max(200).default(''),
  issuer: z.string().max(160).default(''),
  date: z.string().max(60).default(''),
  credentialId: z.string().max(120).default(''),
  link: z.string().max(300).default(''),
});

export const languageItemSchema = z.object({
  id: z.string().min(1).max(80),
  language: z.string().max(80).default(''),
  proficiency: z.enum(LANGUAGE_PROFICIENCIES).default('Fluent'),
});

export const referenceItemSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().max(160).default(''),
  designation: z.string().max(160).default(''),
  organization: z.string().max(200).default(''),
  email: z.string().max(160).default(''),
  phone: z.string().max(60).default(''),
});

export const referencesSectionSchema = z.object({
  availableOnRequest: z.boolean().default(false),
  items: z.array(referenceItemSchema).max(10).default([]),
});

export const customSectionItemSchema = z.object({
  id: z.string().min(1).max(80),
  heading: z.string().max(180).default(''),
  subheading: z.string().max(180).default(''),
  date: z.string().max(80).default(''),
  description: z.string().max(3000).default(''),
});

export const customSectionSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().max(120).default('Custom Section'),
  items: z.array(customSectionItemSchema).max(30).default([]),
});

export const resumeContentSchema = z.object({
  personalInfo: personalInfoSchema.default({}),
  summary: summarySchema.default({}),
  experience: z.array(experienceItemSchema).max(30).default([]),
  education: z.array(educationItemSchema).max(20).default([]),
  skills: skillsSchema.default({}),
  projects: z.array(projectItemSchema).max(30).default([]),
  certifications: z.array(certificationItemSchema).max(30).default([]),
  languages: z.array(languageItemSchema).max(20).default([]),
  references: referencesSectionSchema.default({}),
  customSections: z.array(customSectionSchema).max(15).default([]),
});

export type ResumeContent = z.infer<typeof resumeContentSchema>;

export const createResumeSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  templateId: z.enum(RESUME_TEMPLATES).default('traditional_bd'),
  source: z.enum(['blank', 'profile']).default('blank'),
  themeConfig: themeConfigSchema.partial().optional(),
  sectionOrder: z.array(z.string().min(1).max(80)).max(30).optional(),
  hiddenSections: z.array(z.string().min(1).max(80)).max(30).optional(),
  content: resumeContentSchema.partial().optional(),
  isDefault: z.boolean().optional(),
});

export const updateResumeSchema = z.object({
  title: z.string().trim().min(1, 'Title cannot be empty').max(120).optional(),
  templateId: z.enum(RESUME_TEMPLATES).optional(),
  themeConfig: themeConfigSchema.partial().optional(),
  sectionOrder: z.array(z.string().min(1).max(80)).max(30).optional(),
  hiddenSections: z.array(z.string().min(1).max(80)).max(30).optional(),
  content: resumeContentSchema.optional(),
  photoUrl: z.string().url().nullable().optional(),
  isDefault: z.boolean().optional(),
});

export const getDefaultThemeConfig = (
  templateId: ResumeTemplateId
): ThemeConfig => {
  if (templateId === 'modern_pro') {
    return themeConfigSchema.parse({
      accentColor: '#0f766e',
      fontFamily: 'jakarta',
      fontSize: 'md',
      photoPosition: 'sidebar',
      photoShape: 'circle',
      showPhoto: true,
    });
  }
  if (templateId === 'ats_friendly') {
    return themeConfigSchema.parse({
      accentColor: '#111827',
      fontFamily: 'inter',
      fontSize: 'md',
      photoPosition: 'top-right',
      photoShape: 'rounded',
      showPhoto: false,
    });
  }
  return themeConfigSchema.parse({
    accentColor: '#1e293b',
    fontFamily: 'georgia',
    fontSize: 'md',
    photoPosition: 'top-right',
    photoShape: 'rectangle',
    showPhoto: true,
  });
};

export const getEmptyResumeContent = (
  templateId: ResumeTemplateId = 'traditional_bd'
): ResumeContent => {
  return resumeContentSchema.parse({
    personalInfo: {
      showPersonalDetails: templateId === 'traditional_bd',
    },
    summary: {
      heading:
        templateId === 'traditional_bd'
          ? 'Career Objective'
          : 'Professional Summary',
      text: '',
    },
  });
};
