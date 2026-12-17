'use client';

import { motion } from 'motion/react';
import { IoMdArrowRoundBack } from 'react-icons/io';

type Props = {
  className?: string;
  onClick: () => void;
};

export default function BackButton({ className, onClick }: Props) {
  return (
    <motion.button
      whileHover={{ scale: 1.15 }}
      transition={{ stiffness: 200 }}
      onClick={onClick}
      className={`text-2xl ml-2 text-ink hover:text-muted transition-colors ${className}`}
    >
      <IoMdArrowRoundBack />
    </motion.button>
  );
}
