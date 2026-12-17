'use client';

import TransitionPage from '@/components/ui/TransitionPage';
import AuroraGridBackdrop from '@/components/ui/AuroraGridBackdrop';
import useMultiStep from '@/hooks/useMultiStep';
import { Link } from '@/lib/navigation';

import {
  AddProfilePhotoForm,
  BasicInformationForm,
  ProgressSteps,
  RoleForm,
} from '../components/register';
import RegistrationSuccessView from '../components/register/RegistrationSuccessView';
import { RegisterProvider } from '@/provider';
import { useRegisterContext } from '@/contexts';

const titles = ['Create Account', 'Your Role', 'Profile Photo'];

function RegisterCardContent() {
  const { user, isRegistrationSuccess } = useRegisterContext();
  const { step, steps, currentStep, next, back } = useMultiStep([
    <BasicInformationForm next={() => next()} />,
    <RoleForm next={() => next()} goBack={() => back()} />,
    <AddProfilePhotoForm goBack={() => back()} />,
  ]);

  if (isRegistrationSuccess) {
    return (
      <div className='px-6 sm:px-8'>
        <RegistrationSuccessView email={user.email} />
      </div>
    );
  }

  return (
    <>
      <div className='px-6 sm:px-8'>
        <ProgressSteps
          className='mx-auto pt-6 pb-5 border-b border-border'
          totalSteps={steps.length}
          currentStep={currentStep}
          stepTitles={titles}
        />

        <div className='mx-auto pt-6 pb-6'>{step}</div>
      </div>

      {/* Footer Link Strip */}
      <div className='px-6 sm:px-8 py-4 bg-surface-subtle/50 border-t border-border text-center text-sm text-muted'>
        Already have an account?{' '}
        <Link
          className='font-semibold text-primary hover:text-primary-hover transition-colors'
          to={'/login'}
        >
          Sign in
        </Link>
      </div>
    </>
  );
}

export default function Register() {
  return (
    <RegisterProvider>
      <main className='relative overflow-hidden bg-canvas text-ink min-h-[calc(100vh-4rem)] py-8 sm:py-12 px-4 transition-colors duration-200'>
        <AuroraGridBackdrop />
        <div className='relative z-10 max-w-xl mx-auto'>
          <TransitionPage>
            <div className='w-full overflow-hidden bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/50'>
              {/* Top Accent Bar */}
              <div
                aria-hidden='true'
                className='h-1 w-full bg-gradient-to-r from-zinc-900 via-zinc-600 to-zinc-900 dark:from-zinc-200 dark:via-zinc-500 dark:to-zinc-200'
              />
              <RegisterCardContent />
            </div>
          </TransitionPage>
        </div>
      </main>
    </RegisterProvider>
  );
}
