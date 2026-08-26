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
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8] hover:from-blue-700 hover:to-cyan-500 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/35 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]',
    secondary: 'bg-white border border-blue-500/30 text-blue-600 hover:bg-blue-50/70 hover:border-blue-500/50 shadow-sm active:scale-[0.99]',
    outline: 'border border-blue-600/40 text-blue-600 hover:bg-blue-50 shadow-sm active:scale-[0.99]',
    ghost: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
    danger: 'bg-red-50 border border-red-200 text-red-600 hover:bg-red-100',
    success: 'bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100'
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
