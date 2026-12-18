'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FiChevronRight, FiSmartphone } from 'react-icons/fi';
import { useAddPhoneNumber } from '@/hooks/api';
import { useSettingStore } from '@/lib/store/SettingStore';
import { useUserStore } from '@/lib/store/userStore';
import SelectCountry from './SelectCountry';

type Props = {
  moveToNextModal: () => void;
};

export default function AddPhoneNumber({ moveToNextModal }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const settingStore = useSettingStore();
  const userStore = useUserStore();
  const { register, handleSubmit, formState, getValues } = useForm<{
    phoneNumber: string;
  }>();
  const { addPhoneNumber, isPending, isSuccess, resetState } =
    useAddPhoneNumber();

  function handleAddPhoneNumber(formData: { phoneNumber: string }) {
    const number = settingStore.selectedCountry.code + formData.phoneNumber;
    addPhoneNumber({ phoneNumber: number });
  }

  useEffect(() => {
    if (isSuccess) {
      userStore.addPhoneNumber(
        settingStore.selectedCountry.code + getValues().phoneNumber
      );
      resetState();
      moveToNextModal();
    }
  }, [
    isSuccess,
    resetState,
    getValues,
    moveToNextModal,
    userStore,
    settingStore.selectedCountry.code,
  ]);

  if (isOpen) {
    return (
      <SelectCountry
        onSelect={(country) => {
          settingStore.onSelectCountry(country);
          setIsOpen(false);
        }}
        selectedCountry={settingStore.selectedCountry}
        handleBackClick={() => setIsOpen(false)}
      />
    );
  }

  return (
    <div className="bg-surface border border-border p-6 rounded-2xl shadow-2xl">
      <div className="flex items-start gap-3 pr-6 pb-4 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-ink shrink-0">
          <FiSmartphone className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-base font-semibold text-ink">Add Phone Number</h4>
          <p className="text-xs text-muted mt-0.5">
            Add your phone number to enable SMS two-factor authentication.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(handleAddPhoneNumber)}
        className="pt-4 space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            Country / Region
          </label>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle/50 hover:bg-surface-subtle flex items-center justify-between text-sm text-ink transition-colors"
          >
            <span>
              {settingStore.selectedCountry?.name} (
              {settingStore.selectedCountry?.code})
            </span>
            <FiChevronRight className="w-4 h-4 text-muted" />
          </button>
        </div>

        <div>
          <label
            htmlFor="setting-phone-number"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            Phone Number
          </label>
          <div className="flex items-center gap-2">
            <span className="px-3 py-2.5 rounded-xl border border-border bg-surface-subtle text-sm font-medium text-muted shrink-0">
              {settingStore.selectedCountry?.code}
            </span>
            <input
              id="setting-phone-number"
              type="tel"
              placeholder="17XXXXXXXX"
              {...register('phoneNumber', {
                required: 'Please provide your phone number',
              })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400"
            />
          </div>
          {formState.errors?.phoneNumber?.message && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              {formState.errors.phoneNumber.message}
            </p>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isPending ? 'Saving...' : 'Add Number'}
          </button>
        </div>
      </form>
    </div>
  );
}
