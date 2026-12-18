'use client';

import { useState } from 'react';
import { FiAlertTriangle } from 'react-icons/fi';
import { User } from '@/lib/types';

type Props = {
  userData: User;
  moveToNextModal: () => void;
};

export default function ConfirmAccountDelete({
  userData,
  moveToNextModal,
}: Props) {
  const [typedAccount, setTypedAccount] = useState('');
  const expected = userData?.firstName || '';
  const canDelete = Boolean(expected) && typedAccount === expected;

  return (
    <div className="w-full p-6 bg-surface border border-border rounded-2xl shadow-2xl">
      <div className="flex items-start gap-3 pr-6 pb-4 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/60 border border-red-200 dark:border-red-900/50 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
          <FiAlertTriangle className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-base font-semibold text-ink">
            Delete Account
          </h4>
          <p className="text-xs text-muted mt-0.5">
            This permanently removes your account and cannot be undone.
          </p>
        </div>
      </div>

      <div className="pt-4 space-y-3">
        <p className="text-sm text-muted">
          To confirm, type{' '}
          <span className="font-semibold text-ink">{expected}</span> in the box
          below:
        </p>

        <input
          type="text"
          value={typedAccount}
          onChange={(e) => setTypedAccount(e.target.value)}
          placeholder={`Type "${expected}"`}
          autoFocus
          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-red-400"
        />

        <button
          type="button"
          disabled={!canDelete}
          onClick={moveToNextModal}
          className="w-full mt-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Continue to Password Verification
        </button>
      </div>
    </div>
  );
}
