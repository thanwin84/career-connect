'use client';

import FormInput from '@/components/forms/FormInput';
import { Password, Button } from '@/components/ui';
import { useEmailCheck } from '@/hooks/api';
import { UserFormType, userFormSchema } from '@/lib/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { FiArrowRight, FiGlobe, FiMail, FiMapPin, FiUser } from 'react-icons/fi';
import FormTitle from './FormTitle';
import { useRegisterContext } from '@/contexts';

type BasicInformation = Omit<UserFormType, 'educationRecords' | 'role'>;
type Props = {
  className?: string;
  next: () => void;
};

export default function BasicInformationForm({ next, className = '' }: Props) {
  const [email, setEmail] = useState('');
  const emailExists = useEmailCheck(email);
  const { user, handleAddUser } = useRegisterContext();

  const methods = useForm<BasicInformation>({
    resolver: zodResolver(
      userFormSchema.omit({
        educationRecords: true,
        role: true,
      })
    ),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      location: user.location,
      password: user.password,
    },
  });

  async function action(formData: BasicInformation) {
    if (emailExists) {
      methods.setError('email', { message: 'Email is already registered' });
      return;
    }
    handleAddUser(formData);
    next();
  }

  useEffect(() => {
    if (emailExists) {
      methods.setError('email', { message: 'Email is already registered' });
    } else {
      methods.clearErrors('email');
    }
  }, [emailExists, methods]);

  return (
    <div className={`w-full mx-auto ${className}`}>
      <FormTitle
        title='Create your'
        highlight='account'
        subtitle='Set up your profile to discover roles and track every application in one place.'
      />
      <FormProvider {...methods}>
        <form
          onSubmit={methods.handleSubmit(action)}
          aria-labelledby='formTitle'
          className='space-y-4'
        >
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <FormInput
              label='First Name'
              placeholder='Alex'
              name='firstName'
              icon={<FiUser className='w-4 h-4' />}
            />
            <FormInput
              label='Last Name'
              placeholder='Morgan'
              name='lastName'
              icon={<FiUser className='w-4 h-4' />}
            />
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <FormInput
              label='City'
              placeholder='San Francisco'
              name='location.city'
              icon={<FiMapPin className='w-4 h-4' />}
            />
            <FormInput
              label='Country'
              placeholder='United States'
              name='location.country'
              icon={<FiGlobe className='w-4 h-4' />}
            />
          </div>

          <FormInput
            type='email'
            label='Email Address'
            placeholder='alex@example.com'
            name='email'
            icon={<FiMail className='w-4 h-4' />}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Password />

          <div className='pt-2'>
            <Button
              type='submit'
              classname='w-full py-2.5 rounded-xl font-semibold inline-flex items-center justify-center gap-2'
            >
              <span>Continue</span>
              <FiArrowRight className='w-4 h-4' />
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
