'use client';

import { useForm } from 'react-hook-form';
import { FiLock } from 'react-icons/fi';

type Props = {
  className?: string;
  action: (formData: { password: string }) => void;
  title: string;
  description: string;
  isPending: boolean;
};

export default function ReEnterPasswordForm({
  className = '',
  action,
  title,
  description,
  isPending,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ password: string }>();

  return (
    <div
      className={`w-full p-6 bg-surface border border-border rounded-2xl shadow-2xl ${className}`}
    >
      <div className="flex items-start gap-3 pr-6 pb-4 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-ink shrink-0">
          <FiLock className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-base font-semibold text-ink">{title}</h4>
          <p className="text-xs text-muted mt-0.5">{description}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(action)} className="pt-4 space-y-4">
        <div>
          <label
            htmlFor="reenter-password-input"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            Password
          </label>
          <input
            id="reenter-password-input"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            autoFocus
            {...register('password', { required: 'Password is required' })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400"
          />
          {errors.password?.message && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {isPending ? 'Verifying...' : 'Confirm'}
        </button>
      </form>
    </div>
  );
}
