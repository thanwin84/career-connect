import type { Metadata } from 'next';
import Register from '@/features/auth/pages/Register';

export const metadata: Metadata = {
  title: 'Create Account',
};

export default function RegisterPage() {
  return <Register />;
}
