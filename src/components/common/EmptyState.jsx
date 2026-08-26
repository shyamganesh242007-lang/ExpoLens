import React from 'react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionIcon,
  actionLink,
  className = ''
}) => {
  return (
    <div className={`bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-12 text-center shadow-sm max-w-lg mx-auto ${className}`}>
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mx-auto mb-4 shadow-sm">
          <Icon className="w-8 h-8 stroke-[1.8]" />
        </div>
      )}
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && (
        <div>
          {actionLink ? (
            <a href={actionLink}>
              <Button variant="primary" icon={actionIcon}>
                {actionLabel}
              </Button>
            </a>
          ) : (
            <Button variant="primary" icon={actionIcon} onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
