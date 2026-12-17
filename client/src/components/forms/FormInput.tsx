'use client';

import { FieldErrors, useFormContext } from 'react-hook-form';
import { Input } from '../ui';
import { InputHTMLAttributes, ReactNode } from 'react';

type Props = {
  className?: string;
  name: string;
  placeholder?: string;
  label?: string;
  type?: string;
  serverErrorMessage?: string;
  icon?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>;

function getNestedError(errors: FieldErrors, name: string): string | undefined {
  const result = name.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, errors);

  if (result && typeof result === 'object' && 'message' in result) {
    const message = (result as { message?: unknown }).message;
    return typeof message === 'string' ? message : undefined;
  }
  return undefined;
}

export default function FormInput({
  className,
  name,
  placeholder,
  serverErrorMessage,
  label,
  type = 'text',
  icon,
  onChange,
  onBlur,
  ...props
}: Props) {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const registered = register(name);
  const fieldError = getNestedError(errors, name);

  return (
    <Input
      type={type}
      className={className ?? ''}
      label={label}
      placeholder={placeholder}
      icon={icon}
      {...props}
      {...registered}
      onChange={(e) => {
        registered.onChange(e);
        onChange?.(e);
      }}
      onBlur={(e) => {
        registered.onBlur(e);
        onBlur?.(e);
      }}
      errorMessage={serverErrorMessage || fieldError}
    />
  );
}
