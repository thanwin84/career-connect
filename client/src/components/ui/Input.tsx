'use client';

import { InputHTMLAttributes, ReactNode, useId } from 'react';
import FormError from './FormError';
import Label from './Label';

type Props = {
  label?: string;
  placeholder?: string;
  errorMessage?: string;
  className?: string;
  icon?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>;

const Input = function ({
  label,
  placeholder,
  errorMessage,
  className = '',
  icon,
  ...props
}: Props) {
  const id = useId();
  const hasError = Boolean(errorMessage);
  const baseStyle =
    'w-full py-2.5 text-sm rounded-xl bg-canvas/70 dark:bg-surface-subtle/60 text-ink placeholder:text-subtle border shadow-sm focus:outline-none focus:bg-surface focus:ring-4 transition-all duration-150';
  const paddingStyle = icon ? 'pl-10 pr-3.5' : 'px-3.5';
  const stateStyle = hasError
    ? 'border-danger focus:border-danger focus:ring-danger/15'
    : 'border-border hover:border-subtle/80 focus:border-primary focus:ring-primary/15';

  return (
    <div className="w-full">
      {label && <Label id={id} value={label} isError={hasError} />}
      <div className="relative">
        {icon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle flex items-center"
          >
            {icon}
          </span>
        )}
        <input
          id={id}
          placeholder={placeholder}
          className={`${baseStyle} ${paddingStyle} ${stateStyle} ${className}`}
          aria-label={label}
          aria-describedby={errorMessage ? `${id}Error` : undefined}
          {...props}
        />
      </div>
      {errorMessage && (
        <FormError
          className="mt-1.5 block"
          id={`${id}Error`}
          message={errorMessage}
        />
      )}
    </div>
  );
};
export default Input;
