import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const colorThemes = {
  blue: {
    iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
    borderHover: 'hover:border-blue-300',
    accentText: 'text-blue-600',
    glow: 'hover:shadow-blue-500/10'
  },
  cyan: {
    iconBg: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    borderHover: 'hover:border-cyan-300',
    accentText: 'text-cyan-600',
    glow: 'hover:shadow-cyan-500/10'
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    borderHover: 'hover:border-emerald-300',
    accentText: 'text-emerald-600',
    glow: 'hover:shadow-emerald-500/10'
  },
  purple: {
    iconBg: 'bg-purple-50 text-purple-600 border-purple-100',
    borderHover: 'hover:border-purple-300',
    accentText: 'text-purple-600',
    glow: 'hover:shadow-purple-500/10'
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
    borderHover: 'hover:border-amber-300',
    accentText: 'text-amber-600',
    glow: 'hover:shadow-amber-500/10'
  },
  rose: {
    iconBg: 'bg-rose-50 text-rose-600 border-rose-100',
    borderHover: 'hover:border-rose-300',
    accentText: 'text-rose-600',
    glow: 'hover:shadow-rose-500/10'
  }
};

export const DashboardCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'blue',
  trend,
  className,
  onClick
}) => {
  const theme = colorThemes[color] || colorThemes.blue;

  return (
    <div
      onClick={onClick}
      className={twMerge(
        clsx(
          'group relative bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm transition-all duration-300',
          'hover:shadow-xl hover:-translate-y-1',
          theme.borderHover,
          theme.glow,
          onClick && 'cursor-pointer',
          className
        )
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {title}
          </p>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-mono">
            {value}
          </h3>
        </div>

        {Icon && (
          <div
            className={twMerge(
              clsx(
                'w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110 shadow-sm',
                theme.iconBg
              )
            )}
          >
            <Icon className="w-6 h-6 shrink-0" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          {subtitle && <span className="text-slate-500 font-medium">{subtitle}</span>}
          {trend && (
            <span
              className={clsx(
                'font-bold px-2 py-0.5 rounded-full text-[11px]',
                trend.startsWith('+') ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
              )}
            >
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
