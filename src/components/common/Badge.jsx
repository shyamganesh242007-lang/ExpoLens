import React from 'react';

export const Badge = ({ children, variant = 'active', className = '' }) => {
  const variants = {
    active: 'bg-primaryEmerald/15 text-primaryEmerald border-primaryEmerald/30',
    upcoming: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    completed: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    submitted: 'bg-accentEmerald/15 text-accentEmerald border-accentEmerald/30',
    pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    draft: 'bg-textSecondary/15 text-textSecondary border-textSecondary/30'
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
        variants[variant] || variants.active
      } ${className}`}
    >
      {children}
    </span>
  );
};
