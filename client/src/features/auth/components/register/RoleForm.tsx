'use client';

import { Button } from '@/components/ui';
import FormError from '@/components/ui/FormError';
import TransitionPage from '@/components/ui/TransitionPage';
import { userFormSchema } from '@/lib/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  FiArrowLeft,
  FiArrowRight,
  FiBriefcase,
  FiSearch,
} from 'react-icons/fi';
import { z } from 'zod';
import FormTitle from './FormTitle';
import { constants } from '@/config/appConfig';
import { useRegisterContext } from '@/contexts';

const RoleFormSchema = userFormSchema.pick({ role: true });
type RoleType = z.infer<typeof RoleFormSchema>;

type Props = {
  className?: string;
  next: () => void;
  goBack: () => void;
};

const options = [
  {
    title: "I'm a job seeker",
    description: 'Discover curated roles and track every application stage.',
    value: constants.UserRoles.USER,
    icon: FiSearch,
  },
  {
    title: "I'm a recruiter",
    description: 'Post open roles, manage applicants, and hire top talent faster.',
    value: constants.UserRoles.RECRUITER,
    icon: FiBriefcase,
  },
];

export default function RoleForm({ className = '', next, goBack }: Props) {
  const { user, handleAddUser } = useRegisterContext();
  const { handleSubmit, formState, register, watch } = useForm<RoleType>({
    resolver: zodResolver(RoleFormSchema),
    defaultValues: {
      role: user?.role,
    },
  });

  async function action(form: RoleType) {
    next();
    handleAddUser({ role: form.role });
  }
  const selected = watch('role');

  return (
    <TransitionPage>
      <form onSubmit={handleSubmit(action)} className={`w-full ${className}`}>
        <FormTitle
          title='What brings you to'
          highlight='CareerConnect?'
          subtitle="We'll tailor your workspace based on how you plan to use it."
        />

        <ul className='mb-4 flex flex-col gap-3'>
          {options.map(({ title, description, value, icon: Icon }) => {
            const isSelected = selected === value;
            return (
              <label
                key={value}
                className={`p-4 rounded-2xl cursor-pointer transition-all flex items-center justify-between gap-4 ${
                  isSelected
                    ? 'bg-primary-soft border-2 border-primary shadow-sm'
                    : 'bg-canvas/70 dark:bg-surface-subtle/60 border border-border hover:border-primary/50'
                }`}
              >
                <input
                  value={value}
                  type='radio'
                  {...register('role')}
                  className='hidden'
                />
                <div className='flex items-start gap-3.5 min-w-0'>
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-primary text-zinc-50 dark:text-zinc-900 shadow-sm'
                        : 'bg-surface border border-border text-muted'
                    }`}
                  >
                    <Icon className='w-4 h-4' />
                  </span>
                  <div className='min-w-0'>
                    <div
                      className={`font-display text-sm sm:text-base font-bold ${
                        isSelected ? 'text-primary-ink' : 'text-ink'
                      }`}
                    >
                      {title}
                    </div>
                    <p className='text-xs text-muted mt-0.5 leading-relaxed'>
                      {description}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'border-primary bg-primary'
                      : 'border-border bg-surface'
                  }`}
                >
                  {isSelected && (
                    <span className='w-2 h-2 rounded-full bg-zinc-50 dark:bg-zinc-900' />
                  )}
                </span>
              </label>
            );
          })}
        </ul>

        {formState.errors.role?.message && (
          <FormError
            className='mb-3 block'
            message={formState.errors.role?.message}
            id='user-type-error'
          />
        )}

        <div className='flex items-center justify-between gap-3 pt-2'>
          <Button
            type='button'
            classname='px-5 py-2.5 rounded-xl font-semibold inline-flex items-center gap-2'
            onClick={goBack}
            category='outlined'
          >
            <FiArrowLeft className='w-4 h-4' />
            <span>Back</span>
          </Button>
          <Button
            disabled={!selected}
            type='submit'
            classname='px-6 py-2.5 rounded-xl font-semibold inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <span>Continue</span>
            <FiArrowRight className='w-4 h-4' />
          </Button>
        </div>
      </form>
    </TransitionPage>
  );
}
