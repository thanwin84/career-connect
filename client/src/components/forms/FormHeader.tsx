import { CrossButton } from '../ui';

type Props = {
  className?: string;
  title: string;
  subtitle?: string;
  closeModal?: () => void;
  id?: string;
};

export default function FormHeader({
  className = '',
  title,
  subtitle,
  closeModal,
  id = '',
}: Props) {
  return (
    <div
      className={`flex items-start justify-between gap-4 pb-4 border-b border-border ${className}`}
    >
      <div>
        <h2
          id={id}
          className='text-lg sm:text-xl font-semibold tracking-tight text-ink'
        >
          {title}
        </h2>
        {subtitle && <p className='text-xs text-muted mt-0.5'>{subtitle}</p>}
      </div>
      {closeModal && <CrossButton action={closeModal} />}
    </div>
  );
}
