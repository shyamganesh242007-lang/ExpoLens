import React from 'react';

export const AppStatsCard = ({
  icon: Icon,
  title,
  value,
  subtitle,
  trend,
  trendPositive,
  iconColor = 'text-blue-600',
  iconBg = 'bg-blue-50 border-blue-100',
  className = ''
}) => {
  return (
    <div className={`bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-xl hover:border-blue-300 hover:shadow-blue-500/5 hover:-translate-y-0.5 transition-all duration-300 ${className}`}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</span>
        {Icon && (
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border shrink-0 ${iconBg} ${iconColor}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{value}</p>
        {trend && (
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
            trendPositive
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}>
            {trend}
          </span>
        )}
      </div>
      {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
    </div>
  );
};
