'use client';

import { useMutation } from '@/hooks';
import { registerUserRequest } from '@/lib/api';
import { toast } from 'react-toastify';

export const useCreateUser = () => {
  const {
    mutate: createUser,
    isError,
    isSuccess,
    error,
    isPending,
  } = useMutation(registerUserRequest, {
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err?.response?.data?.message || 'Registration failed');
    },
  });
  return {
    isPending,
    createUser,
    isError,
    isSuccess,
    error,
  };
};
