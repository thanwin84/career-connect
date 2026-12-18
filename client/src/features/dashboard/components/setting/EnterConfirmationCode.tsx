'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiMessageSquare } from 'react-icons/fi';
import { useSendCode } from '@/hooks/twillio/useSendCode';
import { useVerifyCode } from '@/hooks/twillio/useVerifyCode';
import { useUserStore } from '@/lib/store/userStore';

type Props = {
  moveToNextModal: () => void;
};

export default function EnterConfirmationCode({ moveToNextModal }: Props) {
  const userStore = useUserStore();
  const [codeSent, setCodeSent] = useState(false);

  const { handleSubmit, register, watch } = useForm<{
    phoneNumber: string;
    code: string;
  }>({
    defaultValues: {
      phoneNumber: userStore?.user?.phoneNumber || '',
      code: '',
    },
  });

  const codeValue = watch('code');
  const canProceed = Boolean(codeValue && codeValue.trim().length > 0);

  const { sendAuthCode, isPending: isSendPending } = useSendCode();
  const { verifyCode, isPending: isVerifyPending } = useVerifyCode();

  function handleSendVerificationCode() {
    const formObject = {
      channel: 'sms',
      phoneNumber: userStore?.user?.phoneNumber,
    };
    try {
      sendAuthCode(formObject);
      setCodeSent(true);
    } catch {
      setCodeSent(false);
    }
  }

  function handleVerify(formData: { phoneNumber: string; code: string }) {
    verifyCode(formData);
    moveToNextModal();
  }

  return (
    <div className="p-6 bg-surface border border-border rounded-2xl shadow-2xl">
      <div className="flex items-start gap-3 pr-6 pb-4 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-ink shrink-0">
          <FiMessageSquare className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-base font-semibold text-ink">
            Verify Your Phone
          </h4>
          <p className="text-xs text-muted mt-0.5">
            {codeSent
              ? `A 6-digit code has been sent to •••••••${
                  userStore?.user?.phoneNumber?.slice(-3) || ''
                }. It may take up to a minute.`
              : 'Send a verification code to your phone number to continue.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleVerify)} className="pt-4 space-y-3">
        <div>
          <label
            htmlFor="sms-code-input"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            Confirmation Code
          </label>
          <input
            id="sms-code-input"
            type="text"
            inputMode="numeric"
            placeholder="Enter 6-digit code"
            {...register('code', { required: true })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm text-center tracking-widest font-medium text-ink placeholder:text-subtle placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-zinc-400"
          />
          <input type="hidden" {...register('phoneNumber')} />
        </div>

        <button
          type="submit"
          disabled={!canProceed || isVerifyPending}
          className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
        >
          {isVerifyPending ? 'Verifying...' : 'Continue'}
        </button>
      </form>

      <button
        type="button"
        disabled={isSendPending}
        onClick={handleSendVerificationCode}
        className="w-full mt-2.5 py-2.5 px-4 rounded-xl text-sm font-medium border border-border bg-surface text-ink hover:bg-surface-subtle disabled:opacity-50 transition-colors"
      >
        {isSendPending
          ? 'Sending code...'
          : codeSent
            ? 'Resend Code'
            : 'Send Verification Code'}
      </button>
    </div>
  );
}
