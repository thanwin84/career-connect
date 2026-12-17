'use client';

import { LoadingPage, Password, LoadingButton, Button } from '@/components/ui';
import AuroraGridBackdrop from '@/components/ui/AuroraGridBackdrop';
import TransitionPage from '@/components/ui/TransitionPage';
import { useLoginUser } from '@/hooks/api';
import { UserFormType, userFormSchema } from '@/lib/schemas';
import { useUserStore } from '@/lib/store/userStore';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider } from 'react-hook-form';
import { FiArrowRight, FiMail } from 'react-icons/fi';
import { Link } from '@/lib/navigation';
import { FormInput } from '@/components/forms';
import FormTitle from '../components/register/FormTitle';

export default function Login() {
  const methods = useForm<Pick<UserFormType, 'email' | 'password'>>({
    resolver: zodResolver(userFormSchema.pick({ email: true, password: true })),
  });

  const { isPending, loginUser } = useLoginUser();
  const { isLoading } = useUserStore();

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <main className='relative overflow-hidden min-h-[calc(100vh-4rem)] bg-canvas text-ink py-10 sm:py-16 px-4 transition-colors duration-200'>
      <AuroraGridBackdrop />
      <div className='relative z-10 max-w-md mx-auto'>
        <TransitionPage>
          <div className='w-full overflow-hidden bg-surface/90 backdrop-blur-md border border-border shadow-xl shadow-black/5 dark:shadow-black/50 rounded-2xl'>
            {/* Top Accent Bar */}
            <div
              aria-hidden='true'
              className='h-1 w-full bg-gradient-to-r from-zinc-900 via-zinc-600 to-zinc-900 dark:from-zinc-200 dark:via-zinc-500 dark:to-zinc-200'
            />

            <div className='p-6 sm:p-8'>
              <FormTitle
                title='Welcome'
                highlight='back'
                subtitle='Sign in to manage your applications and explore new roles.'
              />

              <FormProvider {...methods}>
                <form
                  onSubmit={methods.handleSubmit(loginUser)}
                  className='space-y-4'
                >
                  <FormInput
                    label='Email Address'
                    type='email'
                    placeholder='alex@example.com'
                    icon={<FiMail className='w-4 h-4' />}
                    name='email'
                  />
                  <Password />

                  <div className='pt-2'>
                    {isPending ? (
                      <LoadingButton />
                    ) : (
                      <Button
                        type='submit'
                        loadingText='loading..'
                        classname='w-full py-2.5 rounded-xl font-semibold inline-flex items-center justify-center gap-2'
                      >
                        <span>Sign in</span>
                        <FiArrowRight className='w-4 h-4' />
                      </Button>
                    )}
                  </div>
                </form>
              </FormProvider>
            </div>

            <div className='px-6 sm:px-8 py-4 bg-surface-subtle/50 border-t border-border text-center text-sm text-muted'>
              Not a member yet?{' '}
              <Link
                to='/register'
                className='font-semibold text-primary hover:text-primary-hover transition-colors'
              >
                Create an account
              </Link>
            </div>
          </div>
        </TransitionPage>
      </div>
    </main>
  );
}
