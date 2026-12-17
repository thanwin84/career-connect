'use client';

import { Button, ProfilePhotoUploader } from '@/components/ui';
import { useFilePreview } from '@/hooks';
import useFileUpload from '@/hooks/useFileUpload';
import { userFormSchema } from '@/lib/schemas';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { useUserStore } from '@/lib/store/userStore';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { z } from 'zod';

type Props = {
  className?: string;
};

const formSchema = userFormSchema.pick({ avatar: true });
type ProfileUploadType = z.infer<typeof formSchema>;

export default function ProfileUpload({ className = '' }: Props) {
  const methods = useForm<ProfileUploadType>({
    resolver: zodResolver(formSchema),
  });

  const userStore = useUserStore();
  const profileStore = useProfileStore();
  const { fileUrl, handleFileChange, file } = useFilePreview(
    userStore.currentSelectedUser?.avatar?.url || ''
  );
  const { uploadPhoto, isLoading, isSuccess } = useFileUpload();

  useEffect(() => {
    if (isSuccess) {
      profileStore.toggleProfileUploadModal();
      userStore.updateUserAvatar(fileUrl as string);
    }
  }, [isSuccess, fileUrl, userStore, profileStore]);

  async function action() {
    const data = new FormData();
    if (file) {
      data.append('avatar', file);
    }
    uploadPhoto(data);
  }

  return (
    <div
      className={`w-full rounded-2xl border border-border bg-surface shadow-xl p-6 sm:p-7 ${className}`}
    >
      <div className='text-center mb-5'>
        <h2 className='text-lg font-semibold tracking-tight text-ink'>
          Update profile photo
        </h2>
        <p className='text-xs text-muted mt-1'>
          Choose a clear JPG or PNG image to personalize your profile.
        </p>
      </div>

      <FormProvider {...methods}>
        <form
          className='w-full flex flex-col gap-4'
          onSubmit={methods.handleSubmit(action)}
        >
          <ProfilePhotoUploader
            imgPreviewUrl={fileUrl as string}
            onFileChange={handleFileChange}
          />
          <div className='flex items-center justify-end gap-2.5 pt-2 border-t border-border'>
            <Button
              type='button'
              category='outlined'
              onClick={profileStore.toggleProfileUploadModal}
              classname='!rounded-xl text-sm font-medium'
            >
              Cancel
            </Button>
            <Button
              type='submit'
              category='primary'
              classname='!rounded-xl text-sm font-medium'
              loading={isLoading}
              loadingText='Uploading...'
            >
              Save Photo
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
