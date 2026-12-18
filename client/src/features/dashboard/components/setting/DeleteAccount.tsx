'use client';

import { useState } from 'react';
import { FiAlertTriangle, FiTrash2, FiX } from 'react-icons/fi';
import { Modal } from '@/components/ui';
import { useMultiStep } from '@/hooks';
import { useUserStore } from '@/lib/store/userStore';
import { User } from '@/lib/types';
import ConfirmAccountDelete from './ConfirmAccountDelete';
import ReEnterPasswordForDelete from './ReEnterPasswordForDelete';

type Props = {
  className?: string;
};

export default function DeleteAccount({ className = '' }: Props) {
  const userStore = useUserStore();
  const [openModal, setOpenModal] = useState(false);

  const { step, next, goTo } = useMultiStep([
    <ConfirmAccountDelete
      key="confirm-delete"
      userData={userStore.user as User}
      moveToNextModal={() => next()}
    />,
    <ReEnterPasswordForDelete key="reenter-delete" />,
  ]);

  function toggleOpenModal() {
    setOpenModal((prev) => !prev);
    goTo(0);
  }

  return (
    <div
      className={`rounded-2xl border border-red-200 dark:border-red-900/50 bg-surface shadow-sm overflow-hidden ${className}`}
    >
      <div className="px-5 sm:px-6 py-4 border-b border-red-200/70 dark:border-red-900/40 bg-red-50/50 dark:bg-red-950/20 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/60 border border-red-200 dark:border-red-900/50 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0 mt-0.5">
          <FiAlertTriangle className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-red-700 dark:text-red-400">
            Danger Zone
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Irreversible actions that permanently affect your account.
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="max-w-xl">
          <h3 className="text-sm font-semibold text-ink">Delete Account</h3>
          <p className="text-xs text-muted mt-1 leading-relaxed">
            Permanently delete your Career Connect account and associated
            profile data. This action cannot be undone.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleOpenModal}
          aria-label="Delete your account"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors shrink-0"
        >
          <FiTrash2 className="w-3.5 h-3.5" />
          Delete Account
        </button>
      </div>

      <Modal titleId="delete-account" isOpen={openModal}>
        <div className="relative w-[92%] max-w-md mx-auto">
          <button
            type="button"
            onClick={toggleOpenModal}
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
