type Props = {
  className?: string;
  title: string;
  highlight?: string;
  subtitle?: string;
};

export default function FormTitle({
  className = '',
  title,
  highlight,
  subtitle,
}: Props) {
  return (
    <div className={`mb-6 space-y-1 ${className}`}>
      <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
        {title}
        {highlight && (
          <>
            {' '}
            <span className="bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
              {highlight}
            </span>
          </>
        )}
      </h2>
      {subtitle && (
        <p className="text-sm text-muted leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}
