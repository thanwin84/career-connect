'use client';

import { useNavigate, useSearchParams } from '@/lib/navigation';
import { useUserStore } from '@/lib/store/userStore';
import { toast } from 'react-toastify';
import { loginRequest } from '@/lib/api';
import { useMutation } from '@/hooks';

export const useLoginUser = () => {
  const navigate = useNavigate();
  const userStore = useUserStore();
  const [searchParams] = useSearchParams();
  const from = searchParams.get('from') || '/';

  const { mutate: loginUser, isPending } = useMutation(loginRequest, {
    onSuccess: (data) => {
      userStore.addUser(data.data);
      toast.success('Login is successfull');
      navigate(from || '/', { replace: true });
    },
    onError: (error: { response?: { data?: { message?: string } }; message?: string }) => {
      toast.error(
        error?.response?.data?.message || error?.message || 'Login failed'
      );
    },
  });
  return {
    loginUser,
    isPending,
  };
};
