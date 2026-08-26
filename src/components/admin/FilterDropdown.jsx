import React from 'react';
import { Filter } from 'lucide-react';
import { clsx } from 'clsx';

export const FilterDropdown = ({
  options = [],
  value,
  onChange,
  label = 'Filter',
  className
}) => {
  return (
    <div className={clsx('relative inline-flex items-center', className)}>
      <div className="relative flex items-center">
        <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pl-8 pr-8 py-2.5 bg-white border border-slate-200 rounded-2xl text-slate-700 text-xs font-semibold focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm cursor-pointer appearance-none"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]">
          ▼
        </span>
      </div>
    </div>
  );
};
