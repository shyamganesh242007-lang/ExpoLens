import React from 'react';

export const LoadingState = ({ rows = 5, columns = 4 }) => {
  return (
    <div className="p-6 space-y-4 animate-pulse">
      <div className="h-6 bg-slate-100 rounded-xl w-1/4 mb-6" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="grid gap-4 py-3 border-b border-slate-100" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((_, cIdx) => (
              <div
                key={cIdx}
                className="h-4 bg-slate-100 rounded-lg"
                style={{ width: `${Math.floor(60 + Math.random() * 35)}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
