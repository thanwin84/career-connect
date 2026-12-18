'use client';

import { useEffect } from 'react';
import { FiShield, FiSmartphone, FiX } from 'react-icons/fi';
import { ReEnterPasswordForm, Modal } from '@/components/ui';
import { useMultiStep } from '@/hooks';
import { useToggleAuthStatus } from '@/hooks/api';
import { useSettingStore } from '@/lib/store/SettingStore';
import { useUserStore } from '@/lib/store/userStore';
import AddPhoneNumber from './AddPhoneNumber';
import EnterConfirmationCode from './EnterConfirmationCode';

export default function TwoStepAuthentication() {
  const userStore = useUserStore();
  const settingStore = useSettingStore();
  const { user } = userStore;

  const { isPending, isSuccess, updateTwoStepAuthStatus, resetState } =
    useToggleAuthStatus();

  const isEnabled = Boolean(user?.twoStepAuthentication);

  const {
    step,
    next,
    goTo,
    reset: resetStep,
  } = useMultiStep(
    !user?.phoneNumber
      ? [<AddPhoneNumber key="add-phone" moveToNextModal={() => goTo(0)} />]
      : [
          <EnterConfirmationCode
            key="confirm-code"
            moveToNextModal={() => next()}
          />,
          <ReEnterPasswordForm
            key="reenter-password"
            isPending={isPending}
            action={updateTwoStepAuthStatus}
            title="Re-enter your password"
            description={
              isEnabled
                ? 'Please confirm your password to turn off two-step authentication.'
                : 'Please confirm your password to turn on two-step authentication.'
            }
          />,
        ]
  );

  useEffect(() => {
    if (isSuccess) {
      settingStore.toggleOpenModal();
      resetState();
      resetStep();
    }
  }, [isSuccess, resetState, resetStep, settingStore]);

  const maskedPhone = user?.phoneNumber
    ? `•••••••${user.phoneNumber.slice(-3)}`
    : null;

  return (
    <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-border flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-ink shrink-0 mt-0.5">
            <FiShield className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">
              Two-Factor Authentication
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Add an extra layer of security using an SMS verification code when
              signing in.
            </p>
          </div>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
            isEnabled
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
              : 'bg-surface-subtle text-muted border-border'
          }`}
        >
          {isEnabled ? 'Enabled' : 'Off'}
        </span>
      </div>

      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <FiSmartphone className="w-4 h-4 text-muted mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-ink">
              SMS Text Message Verification
            </p>
            <p className="text-xs text-muted mt-0.5">
              {maskedPhone
                ? `Verification codes will be sent to ${maskedPhone}.`
                : 'You will be asked to add a phone number before enabling 2FA.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isEnabled}
          aria-label="Toggle two-factor authentication"
          onClick={settingStore.toggleOpenModal}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 ${
            isEnabled
              ? 'bg-emerald-600'
              : 'bg-zinc-300 dark:bg-zinc-700'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
              isEnabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      <Modal isOpen={settingStore.openModal}>
        <div className="relative w-[92%] max-w-md mx-auto">
          <button
            type="button"
            onClick={settingStore.toggleOpenModal}
            aria-label="Close modal"
            className="absolute right-4 top-4 z-10 p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle transition-colors"
          >
            <FiX className="w-4 h-4" />
          </button>
          {step}
        </div>
      </Modal>
    </div>
  );
}
