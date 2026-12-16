import Spinner from './Spinner';
type Props = {
  className?: string;
  buttonText?: string;
};
const LoadingButton = ({ buttonText = 'loading...', className }: Props) => {
  return (
    <button
      type='button'
      disabled={true}
      className={`inline-flex items-center justify-center gap-2 bg-zinc-900/80 dark:bg-zinc-50/80 w-full text-zinc-100 dark:text-zinc-900 px-4 py-2.5 rounded-xl font-semibold cursor-not-allowed opacity-80 ${className ?? ''}`}
    >
      <Spinner
        color='border-zinc-100 dark:border-zinc-900'
        size='h-4 w-4'
        borderThickness='border-2'
      />
      <span>{buttonText}</span>
    </button>
  );
};

export default LoadingButton;
