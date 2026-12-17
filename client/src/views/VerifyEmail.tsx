'use client';

import { useEffect } from 'react';
import { Link, useSearchParams } from '@/lib/navigation';
import { useMutation } from '../hooks';
import { customFetch } from '../utils';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const {
    isError,
    isSuccess,
    isPending,
    mutate: verifyEmail,
  } = useMutation(
    async (verifyToken: string) =>
      await customFetch.patch('/verifications/verify-email', {
        token: verifyToken,
      })
  );

  useEffect(() => {
    if (token) {
      verifyEmail(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <section className="bg-black/85 h-screen flex justify-center items-center">
      <div>
        {isPending && (
          <p className="text-2xl font-semibold text-slate-200">
            Your email is being verified
          </p>
        )}
        {isSuccess && (
          <div className="flex gap-4 flex-col justify-center">
            <p className="font-semibold text-2xl text-green-400">
              Thank you, your email is verified
            </p>
            <Link
              className="py-2 px-6 bg-slate-100 hover:bg-slate-200 rounded-md self-center text-zinc-900 font-medium"
              to="/"
            >
              Go to HomePage
            </Link>
          </div>
        )}
        {isError && (
          <div className="flex gap-4 flex-col justify-center">
            <p className="text-2xl font-semibold text-center text-red-500">
              Invalid token or token is expired
            </p>
            <Link
              className="py-2 px-6 bg-slate-100 hover:bg-slate-200 rounded-md self-center text-zinc-900 font-medium"
              to="/"
            >
              Go to HomePage
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
