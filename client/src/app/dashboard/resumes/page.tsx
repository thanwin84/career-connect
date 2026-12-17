import { redirect } from 'next/navigation';

export default function LegacyResumesRedirectPage() {
  redirect('/resume-builder');
}
