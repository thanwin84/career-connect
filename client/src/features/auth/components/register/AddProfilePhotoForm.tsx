'use client';

import { useFilePreview } from '@/hooks';
import { userFormSchema, UserFormType } from '@/lib/schemas';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, LoadingButton, ProfilePhotoUploader } from '@/components/ui';
import TransitionPage from '@/components/ui/TransitionPage';
import { FiArrowLeft, FiCheck } from 'react-icons/fi';
import FormTitle from './FormTitle';
import { useRegisterContext } from '@/contexts';

type Props = {
  className?: string;
  goBack: () => void;
};

export default function AddProfilePhotoForm({ className = '', goBack }: Props) {
  const { submitRegistration, isFormPending } = useRegisterContext();
  const { file, fileUrl, handleFileChange } = useFilePreview();
  const methods = useForm<Pick<UserFormType, 'avatar'>>({
    resolver: zodResolver(userFormSchema.pick({ avatar: true })),
  });

  const {
    formState: {
      errors: { avatar },
    },
  } = methods;

  async function handleFinish() {
    if (avatar && avatar.message) {
      return;
    }
    submitRegistration(file);
  }

  return (
    <FormProvider {...methods}>
      <TransitionPage>
        <form
          onSubmit={methods.handleSubmit(handleFinish)}
          className={`w-full ${className}`}
        >
          <FormTitle
            title='Add a'
            highlight='profile photo'
            subtitle='Optional — helps hiring teams and candidates recognize you. You can skip and upload later.'
          />

          <div className='py-6 px-4 rounded-2xl border border-dashed border-border bg-canvas/50 dark:bg-surface-subtle/40 text-center'>
            <ProfilePhotoUploader
              imgPreviewUrl={fileUrl || ''}
              onFileChange={handleFileChange}
            />
            <p className='text-xs text-muted mt-2'>
              Click the camera icon to upload · JPG, PNG, or WebP (max 500KB)
            </p>
          </div>

          <div className='flex items-center justify-between gap-3 pt-6'>
            <Button
              type='button'
              classname='px-5 py-2.5 rounded-xl font-semibold inline-flex items-center gap-2'
              category='outlined'
              onClick={goBack}
            >
              <FiArrowLeft className='w-4 h-4' />
              <span>Back</span>
            </Button>
            {isFormPending ? (
              <LoadingButton buttonText='Creating account...' />
            ) : (
              <Button
                classname='flex-1 sm:flex-none sm:px-6 py-2.5 rounded-xl font-semibold inline-flex items-center justify-center gap-2'
                type='submit'
              >
                <FiCheck className='w-4 h-4' />
                <span>{file ? 'Complete Setup' : 'Skip & Complete'}</span>
              </Button>
            )}
          </div>
        </form>
      </TransitionPage>
    </FormProvider>
  );
}
