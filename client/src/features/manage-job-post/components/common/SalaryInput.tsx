import { forwardRef, InputHTMLAttributes } from 'react';
type Props = {
  className?: string;
} & InputHTMLAttributes<HTMLInputElement>;
const SalaryInput = forwardRef<HTMLInputElement, Props>(
  ({ className, ...props }: Props, ref) => {
    return (
      <div className={`flex gap-3 px-4 ${className}`}>
        <span className="dark:text-slate-300 my-auto">Min</span>
        <input
          className="w-full text-ink focus:outline-none border-b-2 border-border px-2 focus:border-zinc-900 dark:focus:border-zinc-100 text-center font-semibold bg-transparent"
          autoComplete="off"
          type="number"
          ref={ref}
          {...props}
        />
      </div>
    );
  }
);

export default SalaryInput;
