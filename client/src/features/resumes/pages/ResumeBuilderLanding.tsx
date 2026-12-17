'use client';

import { Link } from '@/lib/navigation';
import {
  FiArrowRight,
  FiCamera,
  FiCheckCircle,
  FiDownload,
  FiFileText,
  FiLayers,
  FiSliders,
} from 'react-icons/fi';
import { RESUME_TEMPLATE_LIST, ResumeTemplateId } from '@/lib/types';
import { RenderableResume } from '@/features/resumes/utils/resumeHelpers';
import ResumeTemplateRenderer from '@/features/resumes/components/templates/ResumeTemplateRenderer';

const createSampleResume = (templateId: ResumeTemplateId): RenderableResume => ({
  title: 'Sample Resume',
  templateId,
  photoUrl: null,
  themeConfig: {
    accentColor:
      templateId === 'modern_pro'
        ? '#0f766e'
        : templateId === 'ats_friendly'
          ? '#111827'
          : '#1e293b',
    fontFamily:
      templateId === 'traditional_bd'
        ? 'georgia'
        : templateId === 'modern_pro'
          ? 'jakarta'
          : 'inter',
    fontSize: 'md',
    photoPosition: templateId === 'modern_pro' ? 'sidebar' : 'top-right',
    photoShape: templateId === 'modern_pro' ? 'circle' : 'rectangle',
    showPhoto: false,
  },
  sectionOrder: [
    'summary',
    'experience',
    'education',
    'skills',
    'projects',
    'languages',
    'references',
  ],
  hiddenSections: [],
  content: {
    personalInfo: {
      fullName: 'Tanvir Ahmed',
      headline: 'Full Stack Software Engineer',
      email: 'tanvir.ahmed@example.com',
      phone: '+880 1711-000000',
      address: 'Dhanmondi, Dhaka, Bangladesh',
      permanentAddress: 'Chattogram, Bangladesh',
      linkedin: 'linkedin.com/in/tanvirahmed',
      github: 'github.com/tanvirahmed',
      portfolio: '',
      dateOfBirth: '14 May 1998',
      nationality: 'Bangladeshi',
      showPersonalDetails: templateId === 'traditional_bd',
    },
    summary: {
      heading:
        templateId === 'traditional_bd'
          ? 'Career Objective'
          : 'Professional Summary',
      text: 'Results-driven software engineer with 3+ years of experience building scalable web applications with React, TypeScript, Node.js, and PostgreSQL.',
    },
    experience: [
      {
        id: 'sample-exp-1',
        company: 'Dhaka Digital Systems',
        position: 'Software Engineer',
        location: 'Dhaka, Bangladesh',
        startDate: 'Jan 2023',
        endDate: '',
        current: true,
        responsibilities:
          'Architected customer portal serving 80,000+ monthly active users\nReduced API latency by 42% through PostgreSQL query optimization',
      },
    ],
    education: [
      {
        id: 'sample-edu-1',
        institution: 'BUET',
        degree: 'B.Sc. in CSE',
        department: 'Computer Science & Engineering',
        result: 'CGPA 3.81 / 4.00',
        startYear: '2018',
        graduationYear: '2022',
        currentlyStudying: false,
      },
    ],
    skills: {
      technical: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
      soft: ['Team Leadership', 'Communication', 'Problem Solving'],
    },
    projects: [
      {
        id: 'sample-proj-1',
        name: 'Career Connect Portal',
        technologies: ['React', 'Express', 'Prisma'],
        link: 'careerconnect.app',
        startDate: '2024',
        endDate: '2025',
        description: 'End-to-end hiring platform with live notifications and resume builder.',
      },
    ],
    certifications: [],
    languages: [
      { id: 'l1', language: 'Bengali', proficiency: 'Native' },
      { id: 'l2', language: 'English', proficiency: 'Fluent' },
    ],
    references: {
      availableOnRequest: false,
      items: [
        {
          id: 'r1',
          name: 'Dr. Mahmudul Hasan',
          designation: 'Professor',
          organization: 'BUET',
          email: 'mhasan@buet.ac.bd',
          phone: '+880 1700-000001',
        },
      ],
    },
    customSections: [],
  },
});

const HIGHLIGHTS = [
  {
    icon: FiCamera,
    title: 'Passport Photo Studio',
    description:
      'Upload, crop (35:45 passport or 1:1 square), reposition, and toggle visibility per template.',
  },
  {
    icon: FiSliders,
    title: 'Drag & Switch Templates',
    description:
      'Reorder any section and switch between Bangladeshi CV, Modern, and ATS layouts without losing data.',
  },
  {
    icon: FiDownload,
    title: 'Selectable-Text A4 PDFs',
    description:
      'Export crisp vector A4 PDFs with clean page breaks that ATS parsers and recruiters can read effortlessly.',
  },
  {
    icon: FiLayers,
    title: '1-Click Job Applications',
    description:
      'Prefill from your Career Connect profile and attach any saved resume directly when applying to jobs.',
  },
];

export default function ResumeBuilderLanding() {
  return (
    <div className="max-w-7xl mx-auto py-10 sm:py-14 space-y-16">
      {/* Hero */}
      <section className="text-center max-w-3xl mx-auto space-y-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-border bg-surface text-muted">
          <FiFileText className="w-3.5 h-3.5 text-ink" />
          Career Connect Resume Builder
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-tight">
          Build Bangladeshi CVs &amp; International Resumes in Minutes
        </h1>
        <p className="text-sm sm:text-base text-muted leading-relaxed">
          Create multiple tailored resumes from scratch or prefill directly from
          your Career Connect profile. Export selectable-text A4 PDFs and attach
          them to job applications in one click.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity shadow-sm"
          >
            Create Free Account
            <FiArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors"
          >
            Sign In to My Resumes
          </Link>
        </div>
      </section>

      {/* Template Gallery */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            Three Purpose-Built Templates
          </h2>
          <p className="text-sm text-muted mt-1">
            Switch between local Bangladeshi CV expectations and modern
            international standards anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESUME_TEMPLATE_LIST.map((tpl) => {
            const sample = createSampleResume(tpl.id);
            return (
              <div
                key={tpl.id}
                className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col"
              >
                <div className="h-72 bg-zinc-100 dark:bg-zinc-900 border-b border-border overflow-hidden flex justify-center pt-4 relative">
                  <div
                    style={{
                      width: 794,
                      transform: 'scale(0.35)',
                      transformOrigin: 'top center',
                    }}
                    className="pointer-events-none select-none shadow-lg bg-white shrink-0"
                  >
                    <ResumeTemplateRenderer resume={sample} />
                  </div>
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-surface/95 text-ink border border-border shadow-sm">
                    {tpl.badge}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-ink">
                      {tpl.name}
                    </h3>
                    <p className="text-xs text-muted mt-1 leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-1.5 w-full px-4 py-2 rounded-lg text-xs font-semibold border border-border text-ink hover:bg-surface-subtle transition-colors"
                  >
                    <FiCheckCircle className="w-3.5 h-3.5" />
                    Use This Template
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-surface p-5 space-y-2.5"
            >
              <div className="w-9 h-9 rounded-lg bg-surface-subtle border border-border flex items-center justify-center text-ink">
                <Icon className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
              <p className="text-xs text-muted leading-relaxed">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
