import React from 'react';
import { motion } from 'motion/react';
import { springTap, theme } from '../data/constants';

export interface MotionButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}

export const MotionButton: React.FC<MotionButtonProps> = ({
  children,
  onClick,
  type = 'button',
  className = '',
  variant = 'primary',
  disabled = false,
}) => {
  const baseStyle =
    'flex items-center justify-center gap-2 font-medium rounded-xl transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]/70 whitespace-nowrap shrink-0';

  const variants = {
    primary: 'bg-[#0A84FF] text-white py-2.5 px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]',
    secondary: `${theme.surfaceElevated} text-white py-2.5 px-4`,
    danger: 'bg-[#FF453A] text-white py-2.5 px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]',
  };

  return (
    <motion.button
      type={type}
      onClick={disabled ? undefined : onClick}
      whileHover={
        disabled
          ? undefined
          : { filter: variant === 'secondary' ? 'brightness(1.08)' : 'brightness(1.12)' }
      }
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={springTap}
      className={`
        ${baseStyle} ${variants[variant]} ${className}
        ${disabled ? 'opacity-40 cursor-not-allowed grayscale-[25%]' : variant === 'secondary' ? 'hover:bg-[#2C2C2E] cursor-pointer' : 'cursor-pointer'}
      `}
      disabled={disabled}
    >
      {children}
    </motion.button>
  );
};
