import { ButtonHTMLAttributes, ReactNode } from 'react';
import Spinner from './Spinner';

type Props = {
  children: ReactNode;
  type?: 'button' | 'reset' | 'submit';
  classname?: string;
  category?:
    | 'primary'
    | 'danger'
    | 'success'
    | 'link'
    | 'normal'
    | 'lightDanger'
    | 'outlined';

  loading?: boolean;
  loadingText?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export default function Button({
  classname,
  category = 'primary',
  children,
  loading = false,
  loadingText = 'loading..',
  disabled,
  ...props
}: Props) {
  const styles = {
    primary:
      'bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 dark:focus-visible:ring-zinc-300/30 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] transition-all duration-150',
    danger: 'bg-danger hover:opacity-90 text-white transition-opacity',
    success: 'bg-success hover:opacity-90 text-white transition-opacity',
    link: 'bg-transparent text-zinc-900 dark:text-zinc-100 underline-offset-4 hover:underline',
    normal: 'bg-surface-subtle text-ink hover:bg-border transition-colors',
    lightDanger: 'bg-danger-soft text-danger-ink hover:opacity-90 transition-opacity',
    outlined:
      'border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors',
  };
  const loadingStyle =
    'bg-zinc-900/75 text-zinc-100 dark:bg-zinc-50/75 dark:text-zinc-900 cursor-not-allowed';
  return (
    <button
      {...props}
      disabled={loading || disabled}
      className={` ${classname} px-4 py-2 rounded-md ${
        loading ? loadingStyle : styles[category]
      } `}
    >
      {loading ? (
        <div className='flex gap-2 justify-center items-center'>
          <Spinner
            size='w-4 h-4'
            borderThickness='border-2'
            color='border-zinc-100 dark:border-zinc-900'
          />
          {loading && <span>{loadingText}</span>}
        </div>
      ) : (
        children
      )}
    </button>
  );
}
