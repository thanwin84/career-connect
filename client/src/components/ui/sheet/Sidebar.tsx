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
  const expandedWidth = ['2xl', 'xl'].includes(currentSize)
    ? '16%'
    : ['lg'].includes(currentSize)
    ? '25%'
    : 0;
  const collapsedWidth = '80px';
  const sideBarWidth = isCollapsed ? collapsedWidth : expandedWidth;
  if (currentSize === 'md' || currentSize === 'xs' || currentSize === 'sm') {
    return null;
  }

  return (
    <AnimatePresence>
      {showBigSidebar && (
        <motion.aside
          key='big-sidebar'
          initial={{ x: -200, opacity: 0, width: 0 }}
          animate={{ x: 0, opacity: 1, width: sideBarWidth }}
          exit={{ x: -200, opacity: 0, width: 0 }}
          transition={{ duration: 0.3 }}
          className={`fixed border-r border-border w-[30%] bg-surface h-screen transition-colors duration-200 ${className}`}
        >
          {children}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
