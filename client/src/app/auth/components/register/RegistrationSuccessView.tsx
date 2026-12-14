import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiArrowRight } from 'react-icons/fi';

type Props = {
  email?: string;
  redirectDelayMs?: number;
};

export default function RegistrationSuccessView({
  email,
  redirectDelayMs = 2400,
}: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate('/email-confirmation', {
        replace: true,
        state: { email },
      });
    }, redirectDelayMs);

    return () => window.clearTimeout(timer);
  }, [navigate, email, redirectDelayMs]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="py-10 px-4 flex flex-col items-center text-center space-y-5"
      role="status"
      aria-live="polite"
    >
      {/* Drawn Emerald Ring + Checkmark Stroke */}
      <div className="relative w-24 h-24 flex items-center justify-center">
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.14, 0.35] }}
          transition={{
            delay: 0.45,
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute inset-0 rounded-full bg-success/25"
        />

        <svg
          width="88"
          height="88"
          viewBox="0 0 88 88"
          fill="none"
          className="relative z-10"
          aria-hidden="true"
        >
          {/* Soft emerald interior fill */}
          <motion.circle
            cx="44"
            cy="44"
            r="39"
            className="fill-success-soft"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />

          {/* 360° drawn emerald ring */}
          <motion.circle
            cx="44"
            cy="44"
            r="39"
            stroke="#22C55E"
            strokeWidth="3.8"
            strokeLinecap="round"
            transform="rotate(-90 44 44)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Checkmark stroke */}
          <motion.path
            d="M29 45.5L39.5 56L60 34"
            stroke="#22C55E"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              delay: 0.42,
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </svg>
      </div>

      {/* Headline & Email Confirmation Message */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.35 }}
        className="space-y-1.5"
      >
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
          Account{' '}
          <span className="bg-gradient-to-r from-emerald-500 to-blue-500 bg-clip-text text-transparent">
            created!
          </span>
        </h2>
        <p className="text-sm text-muted max-w-sm leading-relaxed">
          We sent a verification link to{' '}
          <strong className="font-semibold text-ink">
            {email || 'your email'}
          </strong>
          .
        </p>
      </motion.div>

      {/* Auto-Redirect Progress Bar */}
      <div className="w-full max-w-xs space-y-2.5 pt-2">
        <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{
              delay: 0.45,
              duration: (redirectDelayMs - 450) / 1000,
              ease: 'linear',
            }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-500"
          />
        </div>
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Redirecting to email verification…</span>
          <button
            type="button"
            onClick={() =>
              navigate('/email-confirmation', {
                replace: true,
                state: { email },
              })
            }
            className="inline-flex items-center gap-1 font-semibold text-primary hover:text-primary-hover transition-colors"
          >
            <span>Continue</span>
            <FiArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
