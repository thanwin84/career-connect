import type { Metadata } from 'next';
import ResumeBuilderHome from '@/features/resumes/pages/ResumeBuilderHome';

export const metadata: Metadata = {
  title: 'Resume Builder',
  description:
    'Create Traditional Bangladeshi CVs, Modern Corporate resumes, and ATS-friendly layouts with live A4 preview and selectable-text PDF export.',
};

export default function ResumeBuilderPage() {
  return <ResumeBuilderHome />;
}
