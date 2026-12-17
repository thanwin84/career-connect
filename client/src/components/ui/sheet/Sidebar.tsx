'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useSheetContext } from './Sheet';
import { ReactNode } from 'react';
import { useWindowScreenSize } from '@/hooks';

type Props = {
  className?: string;
  children: ReactNode;
};

export default function Sidebar({ className, children }: Props) {
  const { showBigSidebar, isCollapsed } = useSheetContext();
  const currentSize = useWindowScreenSize();

  if (currentSize === 'md' || currentSize === 'xs' || currentSize === 'sm') {
    return null;
  }

  const targetWidth = isCollapsed ? 72 : 256;

  return (
    <AnimatePresence initial={false}>
      {showBigSidebar && (
        <motion.aside
          key='big-sidebar'
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: targetWidth, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
          className={`sticky top-0 h-screen shrink-0 overflow-hidden border-r border-border bg-surface z-30 transition-colors duration-200 ${className ?? ''}`}
        >
          <div className='h-full w-full overflow-hidden'>{children}</div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
