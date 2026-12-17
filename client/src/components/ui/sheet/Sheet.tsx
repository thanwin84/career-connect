'use client';

import { createContext, ReactNode, useContext, useState } from 'react';

type Props = {
  className?: string;
  children: ReactNode;
};

type ContextType = {
  showBigSidebar: boolean;
  showSmallSidebar: boolean;
  isOpen: boolean;
  toggleOpen: () => void;
  toggleCollapse: () => void;
  isCollapsed: boolean;
};

const sidebarContext = createContext<ContextType | undefined>(undefined);

export default function Sheet({ className, children }: Props) {
  const [showBigSidebar, setShowBigSidebar] = useState(true);
  const [showSmallSidebar, setShowSmallSidebar] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  function toggleCollapse() {
    setIsCollapsed((prev) => !prev);
  }

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
    setShowBigSidebar((prev) => !prev);
    setShowSmallSidebar((prev) => !prev);
  };

  return (
    <sidebarContext.Provider
      value={{
        toggleOpen,
        showBigSidebar,
        showSmallSidebar,
        isOpen,
        toggleCollapse,
        isCollapsed,
      }}
    >
      <div
        className={`relative flex min-h-screen w-full max-w-full overflow-x-clip ${className ?? ''}`}
      >
        {children}
      </div>
    </sidebarContext.Provider>
  );
}

export const useSheetContext = () => {
  const context = useContext(sidebarContext);
  if (!context) {
    throw new Error('useSidebarContext must be used within a SidebarProvider');
  }
  return context;
};
