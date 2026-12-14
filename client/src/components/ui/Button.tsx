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
      'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:via-indigo-500 hover:to-sky-500 text-white shadow-md shadow-blue-600/20 hover:shadow-lg hover:shadow-blue-600/30 active:scale-[0.98] transition-all duration-200',
    danger: 'bg-danger hover:opacity-90 text-white transition-opacity',
    success: 'bg-success hover:opacity-90 text-white transition-opacity',
    link: 'bg-transparent text-primary-ink hover:underline',
    normal: 'bg-surface-subtle text-ink hover:bg-border transition-colors',
    lightDanger: 'bg-danger-soft text-danger-ink hover:opacity-90 transition-opacity',
    outlined:
      'border border-border bg-surface text-ink hover:bg-surface-subtle transition-colors',
  };
  const loadingStyle = 'bg-gray-400  cursor-not-allowed';
  return (
    <button
      {...props}
      disabled={loading || disabled}
      className={` ${classname} px-4 py-2 rounded-md ${
        loading ? loadingStyle : styles[category]
      } `}
    >
      {loading ? (
        <div className='flex gap-2 justify-center'>
          <Spinner
            size='w-4 h-4'
            borderThickness='border-2'
            color='border-slate-100'
          />
          {loading && <span className='text-slate-200'>{loadingText}</span>}
        </div>
      ) : (
        children
      )}
    </button>
  );
}
