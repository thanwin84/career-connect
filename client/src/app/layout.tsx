import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import AppProviders from '@/components/providers/AppProviders';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Career Connect — Find Jobs, Hire Talent & Build Resumes',
    template: '%s | Career Connect',
  },
  description:
    'Discover verified job opportunities, track your applications, build Bangladeshi CVs and ATS-friendly resumes, and hire top talent on Career Connect.',
  icons: {
    icon: '/favicon.svg',
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('themeMode');
    var theme = saved === 'dark' || saved === 'light' ? saved : 'light';
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${outfit.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
