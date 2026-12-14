type Props = {
  className?: string;
  id?: string;
  isError: boolean;
  value: string;
};

export default function Label({ className = '', id, isError, value }: Props) {
  return (
    <label
      htmlFor={id}
      className={`block mb-1.5 text-[13px] font-medium tracking-normal transition-colors ${
        isError ? 'text-danger-ink' : 'text-ink/85'
      } ${className}`}
    >
      {value}
    </label>
  );
}
