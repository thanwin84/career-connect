'use client';

import { FormInput } from '@/components/forms';
import {
  LoadingPage,
  Button,
  LoadingButton,
  ProfilePhotoUploader,
} from '@/components/ui';
import { useFilePreview } from '@/hooks';
import { useUpdateUser } from '@/hooks/api';
import { userFormSchema } from '@/lib/schemas';
import { useProfileStore } from '@/lib/store/ProfileStore';
import { useUserStore } from '@/lib/store/userStore';
import { UpdateUserProfile } from '@/lib/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider } from 'react-hook-form';
import { z } from 'zod';

const formSchema = userFormSchema.pick({
  firstName: true,
  lastName: true,
  email: true,
  location: true,
  avatar: true,
  phoneNumber: true,
});
type FormType = z.infer<typeof formSchema>;

type Props = {
  className?: string;
  isModal?: boolean;
};

export default function EditProfile({
  className = '',
  isModal = false,
}: Props) {
  const userStore = useUserStore();
  const user = userStore.currentSelectedUser || userStore.user;
  const { toggleEditUserModal } = useProfileStore();
  const { isPending, updateUser } = useUpdateUser();
  const { fileUrl, handleFileChange, file } = useFilePreview(user?.avatar?.url);

  const methods = useForm<UpdateUserProfile>({
    defaultValues: {
      firstName: user?.firstName,
      lastName: user?.lastName,
      location: user?.location,
      phoneNumber: user?.phoneNumber,
      email: user?.email,
    },
    resolver: zodResolver(formSchema),
  });

  if (!user) {
    return <LoadingPage />;
  }

  function handleFormSubmit(data: FormType) {
    const formData = new FormData();

    if (file) {
      formData.append('avatar', file);
    }
    formData.append('firstName', data.firstName);
    formData.append('lastName', data.lastName);
    formData.append('location[city]', data.location?.city as string);
    formData.append('location[country]', data.location?.country as string);
    formData.append('phoneNumber', data?.phoneNumber || '');
    formData.append('email', data.email as string);

    updateUser(formData);

    userStore.updateUser(
      {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        location: {
          city: data.location.city,
          country: data.location.country,
        },
        phoneNumber: data.phoneNumber,
      },
      fileUrl as string
    );

    if (isModal) {
      toggleEditUserModal();
    }
  }

  return (
    <section
      className={`w-full ${isModal ? '' : 'max-w-3xl mx-auto'} ${className}`}
    >
      <div className='rounded-2xl border border-border bg-surface shadow-sm p-6 sm:p-7'>
        <div className='pb-4 mb-6 border-b border-border'>
          <h2
            id='formTitle'
            className='text-lg sm:text-xl font-semibold tracking-tight text-ink'
          >
            Edit Profile
          </h2>
          <p className='text-xs text-muted mt-0.5'>
            Keep your personal information, photo, and location up to date.
          </p>
        </div>

        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(handleFormSubmit)}
            aria-describedby='formTitle'
            method='post'
            encType='multipart/form-data'
          >
            <ProfilePhotoUploader
              imgPreviewUrl={fileUrl || ''}
              onFileChange={handleFileChange}
            />

            <div className='mt-5 w-full grid gap-4 sm:grid-cols-2'>
              <FormInput label='First Name' name='firstName' />
              <FormInput label='Last Name' name='lastName' />
              <FormInput name='email' type='email' label='Email Address' />
              <FormInput label='Phone Number' name='phoneNumber' />
              <FormInput label='City' name='location.city' />
              <FormInput label='Country' name='location.country' />
            </div>

            <div className='flex items-center justify-end gap-2.5 mt-6 pt-4 border-t border-border'>
              {isModal && (
                <Button
                  type='button'
                  category='outlined'
                  onClick={toggleEditUserModal}
                  classname='!rounded-xl text-sm font-medium'
                >
                  Cancel
                </Button>
              )}
              {isPending ? (
                <LoadingButton buttonText='Saving changes...' />
              ) : (
                <Button
                  type='submit'
                  category='primary'
                  classname='!rounded-xl text-sm font-medium text-nowrap'
                >
                  Save Changes
                </Button>
              )}
            </div>
          </form>
        </FormProvider>
      </div>
    </section>
  );
}
