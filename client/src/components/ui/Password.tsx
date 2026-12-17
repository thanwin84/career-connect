'use client';

import { useState } from 'react';
import { FiEye, FiEyeOff, FiLock } from 'react-icons/fi';
import FormInput from '../forms/FormInput';

type Props = {
  className?: string;
};

const Password = ({ className = '' }: Props) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={`relative w-full ${className}`}>
      <FormInput
        type={showPassword ? 'text' : 'password'}
        label="Password"
        placeholder="At least 8 characters"
        icon={<FiLock className="w-4 h-4" />}
        className="pr-10"
        name="password"
      />
      <button
        type="button"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        className="absolute right-3.5 top-[37px] text-subtle hover:text-ink transition-colors"
        onClick={() => setShowPassword((prev) => !prev)}
      >
        {showPassword ? (
          <FiEyeOff className="w-4 h-4" />
        ) : (
          <FiEye className="w-4 h-4" />
        )}
      </button>
    </div>
  );
};

export default Password;
