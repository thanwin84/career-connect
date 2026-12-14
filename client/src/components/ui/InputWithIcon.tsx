import { InputHTMLAttributes, ReactNode } from 'react';
import Input from './Input';

type Props = {
  icon: ReactNode;
  type?: string;
  name: string;
  className?: string;
  placeholder?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export default function InputWithIcon({
  icon,
  type = 'text',
  name,
  className,
  placeholder,
  ...props
}: Props) {
  return (
    <div
      className={`relative w-full flex items-center py-1 rounded-lg bg-canvas border border-border pl-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-colors ${className ?? ''}`}
    >
      <span
        aria-hidden={true}
        className='text-lg text-muted my-auto'
      >
        {icon}
      </span>
      <Input
        type={type}
        name={name}
        placeholder={placeholder}
        {...props}
        className='border-none focus:border-none focus:ring-0 bg-transparent text-ink placeholder:text-subtle'
      />
    </div>
  );
}
