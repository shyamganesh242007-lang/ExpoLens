import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center p-8 space-y-3">
      <Loader2 className="w-8 h-8 text-primaryEmerald animate-spin" />
      {label && <p className="text-sm font-medium text-textSecondary">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-bgDark flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
};
