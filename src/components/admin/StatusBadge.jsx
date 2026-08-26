import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const StatusBadge = ({ status = 'Ongoing', children, className, size = 'sm' }) => {
  const normalized = String(status).toLowerCase().trim();

  let styles = 'bg-slate-100 text-slate-700 border-slate-200';

  if (normalized === 'ongoing' || normalized === 'active' || normalized === 'live') {
    // Blue for Ongoing
    styles = 'bg-blue-50 text-blue-700 border-blue-200';
  } else if (normalized === 'upcoming' || normalized === 'draft') {
    // Cyan for Upcoming
    styles = 'bg-cyan-50 text-cyan-700 border-cyan-200';
  } else if (normalized === 'completed' || normalized === 'verified' || normalized === 'low') {
    // Green for Completed
    styles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (normalized === 'evaluating') {
    styles = 'bg-purple-50 text-purple-700 border-purple-200';
  } else if (normalized === 'suspended' || normalized === 'disabled' || normalized === 'high') {
    styles = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (normalized === 'moderate' || normalized === 'warning' || normalized === 'pending') {
    styles = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (normalized === 'super_admin' || normalized === 'admin') {
    styles = 'bg-indigo-50 text-indigo-700 border-indigo-200';
  }

  const sizeClasses = size === 'xs' 
    ? 'px-2 py-0.5 text-[10px]' 
    : size === 'md' 
    ? 'px-3 py-1 text-xs' 
    : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center font-bold rounded-full border tracking-wide uppercase',
          sizeClasses,
          styles,
          className
        )
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 shrink-0 opacity-80" />
      {children || status}
    </span>
  );
};
