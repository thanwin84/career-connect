import { ReactNode } from 'react';

type Props = {
  className?: string;
  children: ReactNode;
};

export default function SideContent({ className, children }: Props) {
  return (
    <div
      className={`flex-1 min-w-0 w-full flex flex-col overflow-x-hidden ${className ?? ''}`}
    >
      {children}
    </div>
  );
}
