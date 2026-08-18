import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  icon: Icon,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-primaryEmerald/50 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-primaryEmerald hover:bg-accentEmerald text-bgDark shadow-lg shadow-primaryEmerald/15 active:scale-[0.99]',
    secondary: 'bg-cardDark border border-borderDark hover:border-primaryEmerald/40 text-textMain hover:bg-borderDark/30',
    outline: 'border border-primaryEmerald/40 text-primaryEmerald hover:bg-primaryEmerald/10',
    ghost: 'text-textSecondary hover:text-textMain hover:bg-borderDark/40',
    danger: 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3.5 text-base gap-2.5'
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : Icon ? (
        <Icon className="w-4 h-4 stroke-[2.2]" />
      ) : null}
      <span>{children}</span>
    </button>
  );
};
