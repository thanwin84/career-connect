'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useSheetContext } from './Sheet';
import { useWindowScreenSize } from '@/hooks';
import { ReactNode } from 'react';

type Props = {
  className?: string;
  children: ReactNode;
};

export default function SidebarModal({ className, children }: Props) {
  const { showSmallSidebar, toggleOpen } = useSheetContext();
  const currentSize = useWindowScreenSize();
  const isMobileViewport =
    currentSize === 'xs' || currentSize === 'sm' || currentSize === 'md';

  if (!isMobileViewport) {
    return null;
  }

  return (
    <AnimatePresence>
      {showSmallSidebar && (
        <motion.div
          key='sidebar-backdrop'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={toggleOpen}
          className='fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex'
        >
          <motion.aside
            key='sidebar-drawer'
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className={`h-full w-72 max-w-[85vw] bg-surface border-r border-border shadow-2xl overflow-hidden ${className ?? ''}`}
          >
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
