type LogoProps = {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
};

const sizeMap = {
  sm: { icon: 28, text: 'text-base' },
  md: { icon: 32, text: 'text-[17px]' },
  lg: { icon: 40, text: 'text-xl' },
} as const;

export default function Logo({
  className = '',
  size = 'md',
  showWordmark = true,
}: LogoProps) {
  const { icon, text } = sizeMap[size];

  return (
    <div
      className={`inline-flex items-center gap-2 shrink-0 select-none ${className}`}
      aria-label="CareerConnect"
    >
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="11" className="fill-primary" />
        {/* Left C arc */}
        <path
          d="M21.5 13.5C18.5 11.2 14 11.6 11.6 14.7C9.2 17.8 9.6 22.3 12.7 24.7C15.1 26.6 18.4 26.8 20.9 25.3"
          className="stroke-white dark:stroke-zinc-950"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Interlocking right C arc */}
        <path
          d="M18.5 26.5C21.5 28.8 26 28.4 28.4 25.3C30.8 22.2 30.4 17.7 27.3 15.3C24.9 13.4 21.6 13.2 19.1 14.7"
          className="stroke-zinc-400 dark:stroke-zinc-500"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Live match connection spark */}
        <circle cx="20" cy="20" r="2.7" fill="#4ADE80" />
      </svg>

      {showWordmark && (
        <span className={`font-display inline-flex items-baseline tracking-tight whitespace-nowrap leading-none ${text}`}>
          <span className="font-extrabold text-ink">Career</span>
          <span className="font-medium text-muted">Connect</span>
        </span>
      )}
    </div>
  );
}
