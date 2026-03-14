import type { ComponentPropsWithoutRef } from 'react';
import { motion } from 'motion/react';

interface ButtonProps extends ComponentPropsWithoutRef<typeof motion.button> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}: ButtonProps) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold transition-all duration-150 rounded-lg active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-brand text-white hover:bg-brand-hover',
    secondary: 'border-[1.5px] border-border bg-transparent text-text-primary hover:bg-surface',
    ghost: 'bg-transparent text-brand hover:underline p-0',
  };
  
  const sizes = {
    sm: 'px-4 py-2 text-[0.85rem]',
    md: 'px-6 py-3 text-[0.9rem]',
    lg: 'px-8 py-4 text-[1rem]',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`${baseStyles} ${variants[variant]} ${variant !== 'ghost' ? sizes[size] : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};
