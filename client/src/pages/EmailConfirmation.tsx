import { Link, useLocation } from 'react-router-dom';
import { FiMail, FiClock, FiArrowLeft } from 'react-icons/fi';
import { Button } from '../components/ui';
import AuroraGridBackdrop from '../components/ui/AuroraGridBackdrop';
import TransitionPage from '../components/ui/TransitionPage';
import { appConfig } from '../config/appConfig';
import { useTimer } from '../hooks/useTimer';
import { formatTimer } from '../utils';

type LocationState = {
  email?: string;
} | null;

export default function EmailConfirmation() {
  const { seconds, minutes } = useTimer(
    appConfig.EMAIL_VERIFICATION_EXPIRY_TIME
  );
  const location = useLocation();
  const email = (location.state as LocationState)?.email;
  const isExpired = minutes === 0 && seconds === 0;

  return (
    <main className="relative overflow-hidden min-h-[calc(100vh-4rem)] bg-canvas text-ink py-10 sm:py-16 px-4 transition-colors duration-200">
      <AuroraGridBackdrop />

      <div className="relative z-10 max-w-md mx-auto">
        <TransitionPage>
          <div className="overflow-hidden bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/50">
            <div
              aria-hidden="true"
              className="h-1 w-full bg-gradient-to-r from-zinc-900 via-zinc-600 to-zinc-900 dark:from-zinc-200 dark:via-zinc-500 dark:to-zinc-200"
            />

            <div className="p-6 sm:p-8 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-primary-soft text-primary-ink flex items-center justify-center mx-auto shadow-sm">
                <FiMail className="w-7 h-7" />
              </div>

              <div className="space-y-2">
                <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                  Check your{' '}
                  <span className="bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
                    inbox
                  </span>
                </h1>
                <p className="text-sm text-muted leading-relaxed">
                  We sent a verification link to{' '}
                  <strong className="font-semibold text-ink">
                    {email || 'your email address'}
                  </strong>
                  . Open the link to activate your CareerConnect account.
                </p>
              </div>

              <div className="space-y-3 pt-1">
                {isExpired ? (
                  <Button classname="w-full py-2.5 rounded-xl font-semibold">
                    Resend Verification Email
                  </Button>
                ) : (
                  <div className="w-full py-3 px-4 rounded-xl bg-surface-subtle border border-border text-sm font-medium text-muted flex items-center justify-center gap-2 tabular-nums">
                    <FiClock className="w-4 h-4 text-primary" />
                    <span>
                      Link expires in{' '}
                      <strong className="text-ink font-semibold">
                        {formatTimer(minutes)}:{formatTimer(seconds)}
                      </strong>
                    </span>
                  </div>
                )}

                <p className="text-xs text-muted">
                  Didn&apos;t receive the email? Check your spam or promotions
                  folder.
                </p>
              </div>
            </div>

            <div className="px-6 sm:px-8 py-4 bg-surface-subtle/50 border-t border-border text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span>Back to Sign in</span>
              </Link>
            </div>
          </div>
        </TransitionPage>
      </div>
    </main>
  );
}
