import React from 'react';

export const Badge = ({ children, variant = 'active', className = '' }) => {
  const variants = {
    active: 'bg-blue-50 text-blue-700 border-blue-200',
    ongoing: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    upcoming: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    submitted: 'bg-lime-50 text-lime-800 border-lime-300',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    draft: 'bg-slate-100 text-slate-700 border-slate-200',
    software: 'bg-blue-50 text-blue-700 border-blue-200',
    hardware: 'bg-amber-50 text-amber-700 border-amber-200',
    hybrid: 'bg-purple-50 text-purple-700 border-purple-200',
    ai: 'bg-lime-50 text-lime-800 border-lime-300 font-bold',
    high: 'bg-rose-50 text-rose-700 border-rose-200 font-bold',
    medium: 'bg-amber-50 text-amber-700 border-amber-200 font-bold',
    low: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold'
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
