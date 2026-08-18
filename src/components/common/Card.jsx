import React from 'react';

export const Card = ({ children, className = '', hoverEffect = false, ...props }) => {
  return (
    <div
      className={`bg-cardDark border border-borderDark rounded-2xl p-6 shadow-xl ${
        hoverEffect ? 'hover:border-primaryEmerald/40 hover:shadow-primaryEmerald/5 transition-all duration-200' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`mb-4 pb-3 border-b border-borderDark/60 flex items-center justify-between ${className}`}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-lg font-bold text-textMain tracking-tight ${className}`}>
    {children}
  </h3>
);
