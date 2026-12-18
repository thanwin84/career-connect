'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiEye, FiEyeOff, FiKey, FiLock, FiX } from 'react-icons/fi';
import { Modal } from '@/components/ui';
import { useChangePassword } from '@/hooks/api';
import { ChangePasswordFormType } from '@/lib/schemas';

type PasswordFields = ChangePasswordFormType & {
  confirmPassword: string;
};

export default function ChangePassword() {
  const { changePassword, isPending } = useChangePassword();
  const [isOpen, setIsOpen] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<PasswordFields>();

  const newPasswordValue = watch('newPassword');

  const closeModal = () => {
    if (isPending) return;
    setIsOpen(false);
    setShowOld(false);
    setShowNew(false);
    setShowConfirm(false);
    reset();
  };

  const onSubmit = async (data: PasswordFields) => {
    try {
      await changePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });
      setIsOpen(false);
      setShowOld(false);
      setShowNew(false);
      setShowConfirm(false);
      reset();
    } catch {
      // Error toast is handled by useChangePassword
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-border flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-ink shrink-0 mt-0.5">
          <FiLock className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-ink">Password</h2>
          <p className="text-xs text-muted mt-0.5">
            Update your password regularly to keep your account secure.
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <FiKey className="w-4 h-4 text-muted mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-ink">Account Password</p>
            <p className="text-xs text-muted mt-0.5">
              Use a strong password that you don&apos;t reuse on other sites.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity shrink-0"
        >
          <FiLock className="w-3.5 h-3.5" />
          Change Password
        </button>
      </div>

      <Modal titleId="change-password-modal" isOpen={isOpen}>
        <div className="relative w-[92%] max-w-md mx-auto">
          <div className="w-full p-6 bg-surface border border-border rounded-2xl shadow-2xl">
            <button
              type="button"
              onClick={closeModal}
              disabled={isPending}
              aria-label="Close modal"
              className="absolute right-4 top-4 p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle disabled:opacity-50 transition-colors"
            >
              <FiX className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3 pr-6 pb-4 border-b border-border">
              <div className="w-9 h-9 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-ink shrink-0">
                <FiLock className="w-4 h-4" />
              </div>
              <div>
                <h3
                  id="change-password-modal"
                  className="text-base font-semibold text-ink"
                >
                  Change Password
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  Enter your current password and choose a new one.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="pt-4 space-y-4">
              {/* Current Password */}
              <div>
                <label
                  htmlFor="oldPassword"
                  className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
                >
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="oldPassword"
                    type={showOld ? 'text' : 'password'}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                    autoFocus
                    {...register('oldPassword', {
                      required: 'Please enter your current password',
                    })}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOld((v) => !v)}
                    aria-label={showOld ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                  >
                    {showOld ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.oldPassword?.message && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.oldPassword.message}
                  </p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label
                  htmlFor="newPassword"
                  className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="newPassword"
                    type={showNew ? 'text' : 'password'}
                    placeholder="Enter a new password"
                    autoComplete="new-password"
                    {...register('newPassword', {
                      required: 'Please enter a new password',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    aria-label={showNew ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                  >
                    {showNew ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.newPassword?.message && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Re-enter your new password"
                    autoComplete="new-password"
                    {...register('confirmPassword', {
                      required: 'Please confirm your new password',
                      validate: (value) =>
                        value === newPasswordValue || 'Passwords do not match',
                    })}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                  >
                    {showConfirm ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword?.message && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-border">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isPending}
                  className="px-4 py-2 rounded-xl text-sm font-medium border border-border text-ink hover:bg-surface-subtle disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {isPending ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Modal>
    </div>
  );
}
